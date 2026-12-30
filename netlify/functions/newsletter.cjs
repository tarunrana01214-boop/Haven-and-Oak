const nodemailer = require('nodemailer');

const jsonHeaders = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: jsonHeaders, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: jsonHeaders, body: JSON.stringify({ error: 'Method not allowed.' }) };

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return { statusCode: 400, headers: jsonHeaders, body: JSON.stringify({ error: 'Invalid JSON input.' }) };
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { statusCode: 400, headers: jsonHeaders, body: JSON.stringify({ error: 'Please enter a valid email address.' }) };
  }

  const smtpUser = process.env.SMTP_USER || '';
  const smtpPass = process.env.SMTP_PASS || '';
  if (!smtpUser || !smtpPass) {
    return { statusCode: 503, headers: jsonHeaders, body: JSON.stringify({ error: 'Email delivery is not configured on Netlify.' }) };
  }

  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: { user: smtpUser, pass: smtpPass }
  });
  const targetEmail = process.env.CONTACT_TO_EMAIL || 'tarunrana01214@gmail.com';

  try {
    await transport.sendMail({
      from: `"Haven & Oak" <${smtpUser}>`,
      to: targetEmail,
      replyTo: email,
      subject: 'New Haven & Oak newsletter subscription',
      text: `A new email address joined the Haven & Oak newsletter.\n\nEmail: ${email}\nSubscribed: ${new Date().toISOString()}`,
      html: `<h2>New Haven & Oak newsletter subscription</h2><p><strong>Email:</strong> ${escapeHtml(email)}</p><p><strong>Subscribed:</strong> ${new Date().toISOString()}</p>`
    });
    return { statusCode: 201, headers: jsonHeaders, body: JSON.stringify({ message: 'You’re on the list. A note from us will be on its way.' }) };
  } catch (error) {
    console.error('Netlify newsletter email failed:', error.message);
    return { statusCode: 502, headers: jsonHeaders, body: JSON.stringify({ error: 'The notification email could not be delivered.' }) };
  }
};
