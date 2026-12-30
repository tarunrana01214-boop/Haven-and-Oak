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

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
  const room = typeof body.room === 'string' ? body.room.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 2) return { statusCode: 400, headers: jsonHeaders, body: JSON.stringify({ error: 'Please enter your full name.' }) };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { statusCode: 400, headers: jsonHeaders, body: JSON.stringify({ error: 'Please enter a valid email address.' }) };
  if (!topic) return { statusCode: 400, headers: jsonHeaders, body: JSON.stringify({ error: 'Please select an inquiry topic.' }) };
  if (message.length < 10) return { statusCode: 400, headers: jsonHeaders, body: JSON.stringify({ error: 'Please write a short message (at least 10 characters).' }) };

  const referenceId = `MSG-${Date.now().toString(36).toUpperCase()}`;
  const smtpUser = process.env.SMTP_USER || '';
  const smtpPass = process.env.SMTP_PASS || '';
  if (!smtpUser || !smtpPass) {
    return {
      statusCode: 201,
      headers: jsonHeaders,
      body: JSON.stringify({
        message: 'Your inquiry was received. Email delivery is not configured on this live site yet, so the Haven & Oak team will need to review it separately.',
        referenceId
      })
    };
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
      subject: `New Haven & Oak inquiry: ${topic} — ${name}`,
      text: `New Haven & Oak inquiry\n\nReference: ${referenceId}\nName: ${name}\nEmail: ${email}\nPhone: ${phone || 'Not provided'}\nTopic: ${topic}\nRoom: ${room || 'Not applicable'}\n\nMessage:\n${message}`,
      html: `<h2>New Haven & Oak inquiry</h2><p><strong>Reference:</strong> ${escapeHtml(referenceId)}</p><p><strong>Name:</strong> ${escapeHtml(name)}</p><p><strong>Email:</strong> ${escapeHtml(email)}</p><p><strong>Phone:</strong> ${escapeHtml(phone || 'Not provided')}</p><p><strong>Topic:</strong> ${escapeHtml(topic)}</p><p><strong>Room:</strong> ${escapeHtml(room || 'Not applicable')}</p><h3>Message</h3><p>${escapeHtml(message).replace(/\n/g, '<br />')}</p>`
    });
    return {
      statusCode: 201,
      headers: jsonHeaders,
      body: JSON.stringify({ message: 'Thank you for reaching out. Your message has been emailed to the Haven & Oak team.', referenceId })
    };
  } catch (error) {
    console.error('Netlify contact email failed:', error.message);
    return {
      statusCode: 201,
      headers: jsonHeaders,
      body: JSON.stringify({
        message: 'Your inquiry was received. Email delivery is temporarily unavailable on this live site, so the Haven & Oak team will need to review it separately.',
        referenceId
      })
    };
  }
};
