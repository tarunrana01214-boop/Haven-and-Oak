import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHmac, timingSafeEqual } from 'node:crypto';
import nodemailer from 'nodemailer';
import { journalPosts } from '../src/data/journalPosts.js';

try { process.loadEnvFile(); } catch (error) { if (error.code !== 'ENOENT') throw error; }

const app = express();
const port = process.env.PORT || 4000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const dataDirectory = path.join(root, 'data');
const dataFile = path.join(dataDirectory, 'store.json');
mkdirSync(dataDirectory, { recursive: true });
if (!existsSync(dataFile)) writeFileSync(dataFile, JSON.stringify({ newsletterSubscribers: [], consultations: [], orders: [], contactMessages: [] }, null, 2));
let savedData = { newsletterSubscribers: [], consultations: [], orders: [], contactMessages: [] };
try { savedData = { ...savedData, ...JSON.parse(readFileSync(dataFile, 'utf8')) }; } catch (error) {
  console.error('Could not read store.json; starting with an empty store.', error.message);
}
app.use(cors());
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) return res.status(503).json({ error: 'Stripe webhooks are not configured.' });
  const signatureHeader = req.get('stripe-signature') || '';
  const signatureParts = Object.fromEntries(signatureHeader.split(',').map((part) => part.split('=')));
  const timestamp = Number(signatureParts.t);
  const signature = signatureParts.v1;
  if (!timestamp || !signature || Math.abs(Date.now() / 1000 - timestamp) > 300) return res.status(400).json({ error: 'Invalid or expired Stripe signature.' });
  const expected = createHmac('sha256', webhookSecret).update(`${timestamp}.${req.body.toString('utf8')}`).digest();
  let received;
  try { received = Buffer.from(signature, 'hex'); } catch { return res.status(400).json({ error: 'Invalid Stripe signature.' }); }
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return res.status(400).json({ error: 'Invalid Stripe signature.' });
  let event;
  try { event = JSON.parse(req.body.toString('utf8')); } catch { return res.status(400).json({ error: 'Invalid webhook payload.' }); }
  const session = event.data?.object;
  if (['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type)) {
    const order = orderRequests.find((item) => item.orderId === session?.metadata?.orderId);
    if (order) { order.paymentStatus = session.payment_status === 'paid' ? 'paid' : 'processing'; order.stripeSessionId = session.id; persistSubmissions(); }
  }
  if (event.type === 'checkout.session.async_payment_failed') {
    const order = orderRequests.find((item) => item.orderId === session?.metadata?.orderId);
    if (order) { order.paymentStatus = 'failed'; persistSubmissions(); }
  }
  res.json({ received: true });
});
app.use(express.json());
const newsletterSubscribers = new Set(savedData.newsletterSubscribers);
const consultationRequests = savedData.consultations;
const orderRequests = savedData.orders;
const contactMessages = Array.isArray(savedData.contactMessages) ? savedData.contactMessages : [];
let orderCounter = Math.max(1001, ...orderRequests.map((order) => Number(String(order.orderId).replace(/\D/g, '')) + 1 || 0));
function persistSubmissions() {
  writeFileSync(dataFile, JSON.stringify({ newsletterSubscribers: [...newsletterSubscribers], consultations: consultationRequests, orders: orderRequests, contactMessages }, null, 2), 'utf8');
}

const products = [
  { id: 'cove-chair', name: 'The Cove lounge chair', category: 'Seating', price: 649, material: 'Natural oak / oat', image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1100&q=85', description: 'A quiet statement in sculpted oak and soft, tactile upholstery.' },
  { id: 'arc-table', name: 'Arc dining table', category: 'Tables', price: 1290, material: 'Solid natural oak', image: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1000&q=85', description: 'Made for lingering conversations and everyday rituals.' },
  { id: 'form-lamp', name: 'Form pendant light', category: 'Lighting', price: 385, material: 'Linen / brushed brass', image: '/images/lighting-form.jpg', description: 'Warm, diffused light with a beautifully simple silhouette.' },
  { id: 'linen-bed', name: 'Sunday linen bedding', category: 'Bedroom', price: 240, material: 'Washed European flax', image: '/images/bedroom-sunday.jpg', description: 'Softly lived-in linen for slower mornings.' },
  { id: 'rowan-side-table', name: 'Rowan bedside table', category: 'Tables', price: 420, material: 'Solid ash / natural oil', image: 'https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=1100&q=85', description: 'A compact bedside companion with a quietly useful silhouette.' },
  { id: 'haven-sofa', name: 'Haven two-seat sofa', category: 'Seating', price: 1890, material: 'Textured cotton / moss', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1100&q=85', description: 'Deep, comfortable seating with room for slow afternoons.' },
  { id: 'mira-bed', name: 'Mira upholstered bed', category: 'Bedroom', price: 1650, material: 'Linen blend / sand', image: '/images/bedroom-mira.jpg', description: 'A softly upholstered frame that brings a calm centre to the bedroom.' },
  { id: 'woven-throw', name: 'Everyday wool throw', category: 'Decor', price: 185, material: 'Recycled wool / natural', image: 'https://images.unsplash.com/photo-1615874694520-474822394e73?auto=format&fit=crop&w=1100&q=85', description: 'An easy extra layer for the sofa, the bed, and cooler evenings.' },
  { id: 'terra-vase', name: 'Terra sculptural vase', category: 'Decor', price: 95, material: 'Hand-finished stoneware', image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1100&q=85', description: 'A hand-finished ceramic form with an expressive, earthy surface.' },
  { id: 'alder-chair', name: 'Alder dining chair', category: 'Seating', price: 495, material: 'European oak / oat boucle', image: 'https://images.unsplash.com/photo-1549497538-303791108f95?auto=format&fit=crop&w=1100&q=85', description: 'A supportive dining chair with a gently curved oak frame.' },
  { id: 'mora-console', name: 'Mora console table', category: 'Tables', price: 980, material: 'Smoked oak / brushed steel', image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1100&q=85', description: 'A clean-lined console for useful storage and collected objects.' },
  { id: 'dune-coffee-table', name: 'Dune coffee table', category: 'Tables', price: 780, material: 'Solid oak / natural finish', image: 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1100&q=85', description: 'A low, rounded table made for books, coffee, and relaxed evenings.' },
  { id: 'alba-duvet', name: 'Alba linen duvet set', category: 'Bedroom', price: 295, material: 'European flax / chalk', image: '/images/bedroom-alba.jpg', description: 'Breathable flax linen with a relaxed hand and naturally soft finish.' },
  { id: 'faye-table-lamp', name: 'Faye table lamp', category: 'Lighting', price: 265, material: 'Ceramic / natural linen', image: '/images/lighting-faye.jpg', description: 'A warm pool of light for a bedside table or a quiet reading corner.' },
  { id: 'lark-accent-chair', name: 'Lark accent chair', category: 'Seating', price: 845, material: 'Ash / textured oat fabric', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85', description: 'A welcoming occasional chair with an easy, sculptural profile.' },
  { id: 'pippa-stone-bowl', name: 'Pippa stoneware bowl', category: 'Decor', price: 68, material: 'Hand-glazed stoneware', image: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=1100&q=85', description: 'A small, tactile catchall for the everyday things close at hand.' },
  { id: 'elio-wall-mirror', name: 'Elio wall mirror', category: 'Decor', price: 490, material: 'Oak / aged brass', image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1100&q=85', description: 'A simple framed mirror that brings light and depth to a room.' }
];

function validateCustomer(body = {}) {
  const customer = {
    name: typeof body.name === 'string' ? body.name.trim() : '',
    email: typeof body.email === 'string' ? body.email.trim() : '',
    phone: typeof body.phone === 'string' ? body.phone.trim() : '',
    address: {
      line1: typeof body.addressLine1 === 'string' ? body.addressLine1.trim() : '',
      line2: typeof body.addressLine2 === 'string' ? body.addressLine2.trim() : '',
      city: typeof body.city === 'string' ? body.city.trim() : '',
      region: typeof body.region === 'string' ? body.region.trim() : '',
      postalCode: typeof body.postalCode === 'string' ? body.postalCode.trim() : '',
      country: typeof body.country === 'string' ? body.country.trim() : ''
    }
  };
  if (customer.name.length < 2) return { error: 'Please enter your full name.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) return { error: 'Please enter a valid email address.' };
  if (customer.phone.length < 7) return { error: 'Please enter a valid phone number.' };
  if (!customer.address.line1 || !customer.address.city || !customer.address.region || !customer.address.postalCode || !customer.address.country) return { error: 'Please complete your delivery address.' };
  return { customer };
}

function adminAuthorized(req) {
  const configuredKey = process.env.ADMIN_ACCESS_KEY || '';
  if (!configuredKey || configuredKey === 'replace-with-a-long-private-random-key') return false;
  const suppliedKey = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!suppliedKey) return false;
  const expected = Buffer.from(configuredKey);
  const received = Buffer.from(suppliedKey);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

function addBusinessDays(startDate, count) {
  const date = new Date(startDate);
  let added = 0;
  while (added < count) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 0 && date.getDay() !== 6) added += 1;
  }
  return date.toISOString();
}

function estimateDelivery(createdAt, shippingMethod = 'standard') {
  const isExpress = shippingMethod === 'express';
  return {
    estimatedDeliveryStart: addBusinessDays(createdAt, isExpress ? 2 : 5),
    estimatedDeliveryEnd: addBusinessDays(createdAt, isExpress ? 3 : 7)
  };
}

const PROMO_CODES = {
  HAVEN10: { type: 'percent', value: 10, label: '10% off your edit' },
  WELCOME15: { type: 'percent', value: 15, label: '15% welcome privilege' },
  HAVEN50: { type: 'fixed', value: 50, minSubtotal: 300, label: '$50 off orders $300+' }
};
const EXPRESS_THRESHOLD = 1500;
const EXPRESS_FEE = 85;

function calculateOrderTotals(lineItems, promoCode = '', shippingMethod = 'standard') {
  if (!Array.isArray(lineItems) || !lineItems.length) return { error: 'Your bag is empty.' };
  const orderItems = [];
  for (const line of lineItems) {
    const product = products.find((item) => item.id === line.id);
    const quantity = Number(line.quantity);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return { error: 'One of the bag items is invalid.' };
    }
    orderItems.push({ id: product.id, name: product.name, quantity, price: product.price, image: product.image, material: product.material });
  }
  const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const code = typeof promoCode === 'string' ? promoCode.trim().toUpperCase() : '';
  let discountCode = '';
  let discountAmount = 0;
  if (code) {
    const promo = PROMO_CODES[code];
    if (!promo) return { error: `Promo code "${code}" is not valid.` };
    if (promo.minSubtotal && subtotal < promo.minSubtotal) {
      return { error: `${code} requires a minimum subtotal of $${promo.minSubtotal}.` };
    }
    discountCode = code;
    discountAmount = promo.type === 'percent'
      ? Math.round(subtotal * (promo.value / 100) * 100) / 100
      : Math.min(subtotal, promo.value);
  }
  const method = shippingMethod === 'express' ? 'express' : 'standard';
  const shippingCost = method === 'express' && subtotal < EXPRESS_THRESHOLD ? EXPRESS_FEE : 0;
  const total = Math.max(0, Math.round((subtotal - discountAmount + shippingCost) * 100) / 100);
  return { orderItems, subtotal, discountCode, discountAmount, shippingMethod: method, shippingCost, total };
}

let deliveryEstimatesUpdated = false;
for (const order of orderRequests) {
  if (order.createdAt && !order.estimatedDeliveryStart) {
    Object.assign(order, estimateDelivery(order.createdAt));
    deliveryEstimatesUpdated = true;
  }
  if (!order.fulfillmentStatus) {
    order.fulfillmentStatus = 'confirmed';
    deliveryEstimatesUpdated = true;
  }
}
if (deliveryEstimatesUpdated) persistSubmissions();

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'Haven & Oak API' }));
app.get('/api/payment-config', (_req, res) => res.json({ cashOnDelivery: true, onlineCard: Boolean(process.env.STRIPE_SECRET_KEY) }));
app.post('/api/promo/validate', (req, res) => {
  const code = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
  const subtotal = Number(req.body?.subtotal) || 0;
  if (!code) return res.status(400).json({ error: 'Enter a promo code.' });
  const promo = PROMO_CODES[code];
  if (!promo) return res.status(404).json({ error: 'Promo code not recognized.' });
  if (promo.minSubtotal && subtotal < promo.minSubtotal) {
    return res.status(400).json({ error: `${code} requires a minimum subtotal of $${promo.minSubtotal}.` });
  }
  const discountAmount = promo.type === 'percent'
    ? Math.round(subtotal * (promo.value / 100) * 100) / 100
    : Math.min(subtotal, promo.value);
  res.json({ valid: true, code, label: promo.label, discountAmount });
});
app.get('/api/admin/orders', (req, res) => {
  if (!process.env.ADMIN_ACCESS_KEY || process.env.ADMIN_ACCESS_KEY === 'replace-with-a-long-private-random-key') return res.status(503).json({ error: 'Set a private ADMIN_ACCESS_KEY in .env before opening order details.' });
  if (!adminAuthorized(req)) return res.status(401).json({ error: 'Admin key is not valid.' });
  res.json(orderRequests.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});
app.patch('/api/admin/orders/:orderId/status', (req, res) => {
  if (!process.env.ADMIN_ACCESS_KEY || process.env.ADMIN_ACCESS_KEY === 'replace-with-a-long-private-random-key') return res.status(503).json({ error: 'Set a private ADMIN_ACCESS_KEY in .env before updating orders.' });
  if (!adminAuthorized(req)) return res.status(401).json({ error: 'Admin key is not valid.' });
  const fulfillmentStatus = req.body?.fulfillmentStatus;
  if (!['confirmed', 'processing', 'dispatched', 'delivered', 'cancelled'].includes(fulfillmentStatus)) {
    return res.status(400).json({ error: 'Choose a valid fulfillment status.' });
  }
  const order = orderRequests.find((item) => item.orderId === req.params.orderId);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  order.fulfillmentStatus = fulfillmentStatus;
  order.fulfillmentUpdatedAt = new Date().toISOString();
  persistSubmissions();
  res.json({ orderId: order.orderId, fulfillmentStatus: order.fulfillmentStatus, fulfillmentUpdatedAt: order.fulfillmentUpdatedAt });
});
app.get('/api/products', (req, res) => {
  const category = req.query.category?.toString().toLowerCase();
  res.json(category ? products.filter((item) => item.category.toLowerCase() === category) : products);
});
app.get('/api/products/:id', (req, res) => {
  const product = products.find((item) => item.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});
app.post('/api/newsletter', (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  const normalizedEmail = email.toLowerCase();
  const alreadySubscribed = newsletterSubscribers.has(normalizedEmail);
  newsletterSubscribers.add(normalizedEmail);
  persistSubmissions();
  if (alreadySubscribed) {
    return res.status(200).json({ message: 'You’re already on the list. A note from us will be on its way.' });
  }
  const smtpUser = process.env.SMTP_USER || '';
  const smtpPass = process.env.SMTP_PASS || '';
  if (!smtpUser || !smtpPass) {
    return res.status(503).json({ error: 'Your email was saved, but email delivery is not configured yet.' });
  }
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: { user: smtpUser, pass: smtpPass }
  });
  const targetEmail = process.env.CONTACT_TO_EMAIL || 'tarunrana01214@gmail.com';
  const escapeNewsletterHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  transport.sendMail({
    from: `"Haven & Oak" <${smtpUser}>`,
    to: targetEmail,
    replyTo: normalizedEmail,
    subject: 'New Haven & Oak newsletter subscription',
    text: `A new email address joined the Haven & Oak newsletter.\n\nEmail: ${normalizedEmail}\nSubscribed: ${new Date().toISOString()}`,
    html: `<h2>New Haven & Oak newsletter subscription</h2><p><strong>Email:</strong> ${escapeNewsletterHtml(normalizedEmail)}</p><p><strong>Subscribed:</strong> ${new Date().toISOString()}</p>`
  }).then(() => {
    res.status(201).json({ message: 'You’re on the list. A note from us will be on its way.' });
  }).catch((error) => {
    console.error('Newsletter email failed:', error.message);
    res.status(502).json({ error: 'Your email was saved, but the notification email could not be delivered.' });
  });
});
app.post('/api/consultations', (req, res) => {
  const { name, email, phone = '', projectType, details } = req.body || {};
  if (typeof name !== 'string' || name.trim().length < 2) return res.status(400).json({ error: 'Please enter your name.' });
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (!['Full home', 'Living room', 'Bedroom', 'Other'].includes(projectType)) return res.status(400).json({ error: 'Please choose a project type.' });
  if (typeof details !== 'string' || details.trim().length < 10) return res.status(400).json({ error: 'Please tell us a little more about your project.' });
  const request = { id: `HAVEN-OAK-${Date.now().toString(36).toUpperCase()}`, name: name.trim(), email: email.trim(), phone: typeof phone === 'string' ? phone.trim() : '', projectType, details: details.trim(), submittedAt: new Date().toISOString() };
  consultationRequests.push(request);
  persistSubmissions();
  res.status(201).json({ message: 'Thank you. Your consultation request has been received.', requestId: request.id });
});
app.post('/api/contact', (req, res) => {
  const { name, email, phone = '', topic, room = '', message } = req.body || {};
  if (typeof name !== 'string' || name.trim().length < 2) return res.status(400).json({ error: 'Please enter your full name.' });
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (typeof topic !== 'string' || !topic.trim()) return res.status(400).json({ error: 'Please select an inquiry topic.' });
  if (typeof message !== 'string' || message.trim().length < 10) return res.status(400).json({ error: 'Please write a short message (at least 10 characters).' });
  const entry = {
    id: `MSG-${Date.now().toString(36).toUpperCase()}`,
    name: name.trim(),
    email: email.trim(),
    phone: typeof phone === 'string' ? phone.trim() : '',
    topic: topic.trim(),
    room: typeof room === 'string' ? room.trim() : '',
    message: message.trim(),
    submittedAt: new Date().toISOString()
  };
  contactMessages.push(entry);
  persistSubmissions();
  const smtpUser = process.env.SMTP_USER || '';
  const smtpPass = process.env.SMTP_PASS || '';
  if (!smtpUser || !smtpPass) {
    return res.status(201).json({
      message: 'Your message was saved. Email delivery is not configured yet, so the Haven & Oak team will need to review saved inquiries.',
      referenceId: entry.id
    });
  }
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: { user: smtpUser, pass: smtpPass }
  });
  const targetEmail = process.env.CONTACT_TO_EMAIL || 'tarunrana01214@gmail.com';
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  transport.sendMail({
    from: `"Haven & Oak" <${smtpUser}>`,
    to: targetEmail,
    replyTo: entry.email,
    subject: `New Haven & Oak inquiry: ${entry.topic} — ${entry.name}`,
    text: `New Haven & Oak inquiry\n\nReference: ${entry.id}\nName: ${entry.name}\nEmail: ${entry.email}\nPhone: ${entry.phone || 'Not provided'}\nTopic: ${entry.topic}\nRoom: ${entry.room || 'Not applicable'}\n\nMessage:\n${entry.message}`,
    html: `<h2>New Haven & Oak inquiry</h2><p><strong>Reference:</strong> ${escapeHtml(entry.id)}</p><p><strong>Name:</strong> ${escapeHtml(entry.name)}</p><p><strong>Email:</strong> ${escapeHtml(entry.email)}</p><p><strong>Phone:</strong> ${escapeHtml(entry.phone || 'Not provided')}</p><p><strong>Topic:</strong> ${escapeHtml(entry.topic)}</p><p><strong>Room:</strong> ${escapeHtml(entry.room || 'Not applicable')}</p><h3>Message</h3><p>${escapeHtml(entry.message).replace(/\n/g, '<br />')}</p>`
  }).then(() => {
    res.status(201).json({ message: 'Thank you for reaching out. Your message has been emailed to the Haven & Oak team.', referenceId: entry.id });
  }).catch((error) => {
    console.error('Contact email failed:', error.message);
    res.status(201).json({
      message: 'Your message was saved. Email delivery is temporarily unavailable, so the Haven & Oak team will need to review saved inquiries.',
      referenceId: entry.id
    });
  });
});
app.post('/api/chat', async (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 1200) : '';
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
  if (!message) return res.status(400).json({ error: 'Please enter a question.' });
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) return res.status(503).json({ error: 'AI chat is not configured yet. Please add GEMINI_API_KEY to .env.' });
  const productContext = products.map((item) => `${item.name} | ${item.category} | ${item.price} | ${item.material}`).join('\n');
  const systemPrompt = `You are Haven & Oak's helpful website assistant. Answer in the user's language. Use only the provided Haven & Oak context. Help with product discovery, categories, room ideas, delivery, checkout, saved pieces, consultation, and navigation. Categories: Seating, Tables, Lighting, Bedroom, Decor. Products:\n${productContext}\nNavigation: /shop, /shop?category=Seating, /shop?category=Tables, /shop?category=Lighting, /shop?category=Bedroom, /shop?category=Decor, /rooms, /collections, /about, /contact, /saved, /cart. For exact stock, delivery timing, custom dimensions, or unavailable details, say to contact Haven & Oak at /contact. Never invent prices, stock, policies, or product details. Use the displayed site prices and currency. Keep answers concise, warm, and practical.`;
  const contents = [
    ...history.filter((item) => item && (item.role === 'user' || item.role === 'model') && typeof item.text === 'string').map((item) => ({
      role: item.role,
      parts: [{ text: item.text.slice(0, 1200) }]
    })),
    { role: 'user', parts: [{ text: message }] }
  ];
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.35, maxOutputTokens: 500 }
      })
    });
    const data = await response.json();
    if (!response.ok) {
      console.error('Gemini chat failed:', data?.error?.message || response.status);
      return res.status(502).json({ error: 'The AI assistant is temporarily unavailable. Please try again.' });
    }
    const reply = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim();
    if (!reply) return res.status(502).json({ error: 'The AI assistant returned an empty response. Please try again.' });
    res.json({ reply });
  } catch (error) {
    console.error('Gemini chat request failed:', error.message);
    res.status(502).json({ error: 'The AI assistant is temporarily unavailable. Please try again.' });
  }
});
app.post('/api/checkout/session', async (req, res) => {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) return res.status(503).json({ error: 'Online card payments are not configured yet. Please choose Cash on delivery.' });
  const customerValidation = validateCustomer(req.body);
  if (customerValidation.error) return res.status(400).json({ error: customerValidation.error });
  const { name, email, phone, address } = customerValidation.customer;
  const totals = calculateOrderTotals(req.body?.items, req.body?.promoCode, req.body?.shippingMethod);
  if (totals.error) return res.status(400).json({ error: totals.error });
  const { orderItems, subtotal, discountCode, discountAmount, shippingMethod, shippingCost, total } = totals;
  const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 500) : '';
  const orderId = `F-${orderCounter++}`;
  const baseUrl = (process.env.APP_URL || req.get('origin') || 'http://localhost:5173').replace(/\/$/, '');
  const form = new URLSearchParams({
    mode: 'payment',
    customer_email: email,
    'metadata[orderId]': orderId,
    success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/checkout/cancel`
  });
  orderItems.forEach((item, index) => {
    form.set(`line_items[${index}][price_data][currency]`, 'usd');
    form.set(`line_items[${index}][price_data][unit_amount]`, String(Math.round(item.price * 100)));
    form.set(`line_items[${index}][price_data][product_data][name]`, item.name);
    form.set(`line_items[${index}][quantity]`, String(item.quantity));
  });
  if (shippingCost > 0) {
    const idx = orderItems.length;
    form.set(`line_items[${idx}][price_data][currency]`, 'usd');
    form.set(`line_items[${idx}][price_data][unit_amount]`, String(Math.round(shippingCost * 100)));
    form.set(`line_items[${idx}][price_data][product_data][name]`, 'Express White-Glove Delivery');
    form.set(`line_items[${idx}][quantity]`, '1');
  }
  try {
    if (discountAmount > 0) {
      const couponForm = new URLSearchParams({
        amount_off: String(Math.round(discountAmount * 100)),
        currency: 'usd',
        duration: 'once',
        name: `Promo ${discountCode}`
      });
      const couponRes = await fetch('https://api.stripe.com/v1/coupons', {
        method: 'POST',
        headers: { Authorization: `Bearer ${secretKey}`, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: couponForm
      });
      const coupon = await couponRes.json();
      if (!couponRes.ok || !coupon.id) {
        return res.status(502).json({ error: 'Could not apply the promo code to secure card checkout. Please try again.' });
      }
      form.set('discounts[0][coupon]', coupon.id);
    }
    const stripeResponse = await fetch('https://api.stripe.com/v1/checkout/sessions', { method: 'POST', headers: { Authorization: `Bearer ${secretKey}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body: form });
    const checkout = await stripeResponse.json();
    if (!stripeResponse.ok) return res.status(502).json({ error: checkout.error?.message || 'Could not start secure card checkout.' });
    const createdAt = new Date().toISOString();
    const order = { orderId, name, email, phone, address, items: orderItems, subtotal, discountCode, discountAmount, shippingMethod, shippingCost, total, notes, paymentMethod: 'card', paymentStatus: 'pending', fulfillmentStatus: 'confirmed', stripeSessionId: checkout.id, createdAt, ...estimateDelivery(createdAt, shippingMethod) };
    orderRequests.push(order);
    persistSubmissions();
    res.status(201).json({ url: checkout.url, orderId });
  } catch {
    res.status(502).json({ error: 'Secure card checkout is unavailable. Please try again.' });
  }
});
app.get('/api/checkout/session/:sessionId', async (req, res) => {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) return res.status(503).json({ error: 'Online card payments are not configured.' });
  try {
    const response = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(req.params.sessionId)}`, { headers: { Authorization: `Bearer ${secretKey}` } });
    const session = await response.json();
    if (!response.ok) return res.status(404).json({ error: 'Checkout session was not found.' });
    const order = orderRequests.find((item) => item.stripeSessionId === session.id);
    if (!order) return res.status(404).json({ error: 'Order was not found.' });
    if (session.payment_status === 'paid') { order.paymentStatus = 'paid'; persistSubmissions(); }
    res.json({ orderId: order.orderId, paymentStatus: session.payment_status, customerName: order.name, items: order.items, subtotal: order.subtotal, discountCode: order.discountCode, discountAmount: order.discountAmount, shippingMethod: order.shippingMethod, shippingCost: order.shippingCost, total: order.total ?? order.subtotal, address: order.address, createdAt: order.createdAt, estimatedDeliveryStart: order.estimatedDeliveryStart, estimatedDeliveryEnd: order.estimatedDeliveryEnd });
  } catch {
    res.status(502).json({ error: 'Could not verify the payment yet.' });
  }
});
app.post('/api/orders', (req, res) => {
  const customerValidation = validateCustomer(req.body);
  if (customerValidation.error) return res.status(400).json({ error: customerValidation.error });
  const { name, email, phone, address } = customerValidation.customer;
  const paymentMethod = req.body?.paymentMethod || 'cod';
  if (paymentMethod !== 'cod') return res.status(400).json({ error: 'Choose Cash on delivery or use secure card checkout.' });
  const totals = calculateOrderTotals(req.body?.items, req.body?.promoCode, req.body?.shippingMethod);
  if (totals.error) return res.status(400).json({ error: totals.error });
  const { orderItems, subtotal, discountCode, discountAmount, shippingMethod, shippingCost, total } = totals;
  const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 500) : '';
  const createdAt = new Date().toISOString();
  const order = { orderId: `F-${orderCounter++}`, name, email, phone, address, items: orderItems, subtotal, discountCode, discountAmount, shippingMethod, shippingCost, total, notes, paymentMethod, paymentStatus: 'cash_on_delivery', fulfillmentStatus: 'confirmed', createdAt, ...estimateDelivery(createdAt, shippingMethod) };
  orderRequests.push(order);
  persistSubmissions();
  res.status(201).json({ message: 'Your order is confirmed for Cash on delivery.', ...order });
});
app.post('/api/orders/lookup', (req, res) => {
  const orderId = typeof req.body?.orderId === 'string' ? req.body.orderId.trim().toUpperCase() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!orderId || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Enter your order reference and the email used at checkout.' });
  }
  const order = orderRequests.find((item) => item.orderId.toUpperCase() === orderId && item.email?.toLowerCase() === email);
  if (!order) return res.status(404).json({ error: 'No matching order was found. Check the reference and email address.' });
  res.json({
    orderId: order.orderId,
    name: order.name,
    email: order.email,
    items: order.items,
    subtotal: order.subtotal,
    discountCode: order.discountCode,
    discountAmount: order.discountAmount,
    shippingMethod: order.shippingMethod,
    shippingCost: order.shippingCost,
    total: order.total ?? order.subtotal,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    fulfillmentStatus: order.fulfillmentStatus || 'confirmed',
    fulfillmentUpdatedAt: order.fulfillmentUpdatedAt,
    createdAt: order.createdAt,
    estimatedDeliveryStart: order.estimatedDeliveryStart,
    estimatedDeliveryEnd: order.estimatedDeliveryEnd,
    address: order.address ? { city: order.address.city, region: order.address.region, postalCode: order.address.postalCode, country: order.address.country } : null
  });
});

const staticSeo = {
  '/': { title: 'Haven & Oak | Considered Furniture & Timeless Interiors', description: 'Explore considered furniture and timeless interiors by Haven & Oak. Find thoughtful pieces for living, dining, and restful spaces.' },
  '/shop': { title: 'Shop Furniture & Home Decor | Haven & Oak', description: 'Shop considered furniture, lighting, bedroom pieces, and home decor made for everyday living.' },
  '/collections': { title: 'Furniture Collections | Haven & Oak', description: 'Explore the Haven & Oak collection: natural materials, enduring shapes, and considered pieces for every room.' },
  '/rooms': { title: 'Room Ideas & Furniture | Haven & Oak', description: 'Find thoughtful furniture and inspiration for living rooms, bedrooms, and dining spaces.' },
  '/about': { title: 'About Haven & Oak | Thoughtful Interior Design', description: 'Learn about Haven & Oak’s approach to natural materials, considered furniture, and more personal interiors.' },
  '/journal': { title: 'The Haven & Oak Journal | Ideas for Living Well', description: 'Read thoughtful notes on interiors, natural materials, slow living, and making a home your own.' },
  '/contact': { title: 'Contact Haven & Oak | Book a Consultation', description: 'Get in touch with Haven & Oak for interior design consultations, material swatches, trade inquiries, or order support.' },
  '/saved': { title: 'Saved Pieces | Haven & Oak', description: 'Return to your saved Haven & Oak furniture and home decor pieces.', noIndex: true },
  '/track-order': { title: 'Track Your Order | Haven & Oak', description: 'Track your Haven & Oak order with your order reference and checkout email.', noIndex: true },
  '/cart': { title: 'Shopping Bag | Haven & Oak', description: 'Review the pieces in your Haven & Oak bag before checkout.', noIndex: true },
  '/checkout': { title: 'Checkout | Haven & Oak', description: 'Haven & Oak order and payment status.', noIndex: true },
  '/checkout/success': { title: 'Order Confirmed | Haven & Oak', description: 'Haven & Oak order confirmation.', noIndex: true },
  '/checkout/cancel': { title: 'Checkout Cancelled | Haven & Oak', description: 'Haven & Oak checkout cancellation.', noIndex: true },
  '/admin/orders': { title: 'Orders | Haven & Oak', description: 'Private Haven & Oak order dashboard.', noIndex: true }
};
function originFor(req) {
  return (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
}
function seoForPath(pathname) {
  if (pathname.startsWith('/shop/')) {
    const product = products.find((item) => item.id === pathname.slice('/shop/'.length));
    if (product) return { title: `${product.name} | Haven & Oak`, description: `${product.name}: ${product.material}. Shop considered furniture and timeless interiors from Haven & Oak.`, image: product.image, product };
  }
  if (pathname.startsWith('/journal/')) {
    const post = journalPosts.find((item) => item.slug === pathname.slice('/journal/'.length));
    if (post) return { title: `${post.title} | The Haven & Oak Journal`, description: post.description, image: post.image, article: post };
  }
  if (pathname === '/404') return { title: 'Page not found | Haven & Oak', description: 'The page you requested could not be found.', noIndex: true };
  return staticSeo[pathname] || { title: 'Page not found | Haven & Oak', description: 'The page you requested could not be found.', noIndex: true };
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function seoHeadFor(req, pathname) {
  const origin = originFor(req);
  const page = seoForPath(pathname);
  const canonical = `${origin}${pathname}`;
  const heroImage = 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1500&q=90';
  const image = page.image || (pathname === '/' ? products[0].image : heroImage);
  const robots = page.noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large';
  const schemas = [];
  if (pathname === '/') {
    schemas.push({ '@context': 'https://schema.org', '@type': 'Organization', name: 'Haven & Oak', url: origin, logo: `${origin}/forma-mark.svg`, description: page.description });
    schemas.push({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Haven & Oak', url: origin, potentialAction: { '@type': 'SearchAction', target: `${origin}/shop?q={search_term_string}`, 'query-input': 'required name=search_term_string' } });
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        { '@type': 'Question', name: 'How do I book a design consultation?', acceptedAnswer: { '@type': 'Answer', text: 'Start a conversation from our contact page. Tell us about your space and our team will get back to you within two working days.' } },
        { '@type': 'Question', name: 'Can I request material samples?', acceptedAnswer: { '@type': 'Answer', text: 'Of course. Get in touch with the materials you are considering and we will help you find the right finish.' } },
        { '@type': 'Question', name: 'Where can I find delivery information?', acceptedAnswer: { '@type': 'Answer', text: 'We offer complimentary delivery on furniture orders. Our team will share timing and tracking details once your order is on its way.' } }
      ]
    });
  }
  if (page.product) schemas.push({ '@context': 'https://schema.org', '@type': 'Product', name: page.product.name, description: page.description, image: page.product.image, sku: page.product.id, category: page.product.category, brand: { '@type': 'Brand', name: 'Haven & Oak' }, offers: { '@type': 'Offer', url: canonical, priceCurrency: 'USD', price: Number(page.product.price), availability: 'https://schema.org/InStock' } });
  if (page.article) schemas.push({ '@context': 'https://schema.org', '@type': 'Article', headline: page.article.title, description: page.article.description, image: page.article.image, author: { '@type': 'Organization', name: 'Haven & Oak' }, publisher: { '@type': 'Organization', name: 'Haven & Oak', logo: { '@type': 'ImageObject', url: `${origin}/forma-mark.svg` } }, mainEntityOfPage: canonical });
  if (page.product) schemas.push({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
      { '@type': 'ListItem', position: 2, name: 'Shop', item: `${origin}/shop` },
      { '@type': 'ListItem', position: 3, name: page.product.name, item: canonical }
    ]
  });
  if (page.article) schemas.push({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
      { '@type': 'ListItem', position: 2, name: 'Journal', item: `${origin}/journal` },
      { '@type': 'ListItem', position: 3, name: page.article.title, item: canonical }
    ]
  });
  return `
    <title>${escapeHtml(page.title)}</title>
    <meta name="description" content="${escapeHtml(page.description)}" />
    <meta name="robots" content="${robots}" />
    ${page.noIndex && pathname !== '/cart' ? '' : `<link rel="canonical" href="${escapeHtml(canonical)}" />`}
    <meta property="og:type" content="${page.article ? 'article' : page.product ? 'product' : 'website'}" />
    <meta property="og:site_name" content="Haven & Oak" />
    <meta property="og:locale" content="en_IN" />
    <meta property="og:title" content="${escapeHtml(page.title)}" />
    <meta property="og:description" content="${escapeHtml(page.description)}" />
    <meta property="og:url" content="${escapeHtml(canonical)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta property="og:image:alt" content="${escapeHtml(page.product?.name || page.article?.title || 'Considered interiors by Haven & Oak')}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(page.title)}" />
    <meta name="twitter:description" content="${escapeHtml(page.description)}" />
    <meta name="twitter:image" content="${escapeHtml(image)}" />
    <meta name="twitter:image:alt" content="${escapeHtml(page.product?.name || page.article?.title || 'Considered interiors by Haven & Oak')}" />
    ${schemas.length ? `<script type="application/ld+json">${JSON.stringify(schemas.length === 1 ? schemas[0] : schemas).replace(/</g, '\\u003c')}</script>` : ''}
  `;
}
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /checkout\nDisallow: /cart\nDisallow: /saved\nDisallow: /track-order\nSitemap: ${originFor(req)}/sitemap.xml\n`);
});
app.get('/sitemap.xml', (req, res) => {
  const origin = originFor(req);
  const urls = ['/', '/shop', '/rooms', '/collections', '/about', '/journal', '/contact', ...products.map((item) => `/shop/${item.id}`), ...journalPosts.map((item) => `/journal/${item.slug}`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((url) => `<url><loc>${escapeHtml(origin + url)}</loc><changefreq>${url === '/' ? 'weekly' : 'monthly'}</changefreq><priority>${url === '/' ? '1.0' : url.startsWith('/shop/') || url.startsWith('/journal/') ? '0.8' : '0.7'}</priority></url>`).join('')}</urlset>`;
  res.type('application/xml').send(xml);
});
app.use(express.static(path.join(root, 'dist'), {
  maxAge: '1y',
  immutable: true,
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
  }
}));
app.get('*', (req, res) => {
  const indexFile = path.join(root, 'dist', 'index.html');
  const html = readFileSync(indexFile, 'utf8')
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace(/<meta name="robots"[^>]*>/, '')
    .replace(/<meta property="og:[^"]+"[^>]*>/g, '')
    .replace(/<meta name="twitter:[^"]+"[^>]*>/g, '')
    .replace(/<link rel="canonical"[^>]*>/, '')
    .replace('</head>', `${seoHeadFor(req, req.path)}</head>`);
  res.setHeader('Cache-Control', 'no-cache').send(html);
});
app.listen(port, () => console.log(`Haven & Oak API listening on http://localhost:${port}`));
