const jsonHeaders = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

const productContext = [
  'The Cove lounge chair | Seating | $649 | Natural oak / Oat',
  'Arc dining table | Tables | $1,290 | Solid natural oak',
  'Form pendant light | Lighting | $385 | Linen / Brushed brass',
  'Sunday linen bedding | Bedroom | $240 | Washed European flax',
  'Rowan bedside table | Tables | $420 | Solid ash / Natural oil',
  'Haven two-seat sofa | Seating | $1,890 | Textured cotton / Moss',
  'Mira upholstered bed | Bedroom | $1,650 | Linen blend / Sand',
  'Everyday wool throw | Decor | $185 | Recycled wool / Natural',
  'Terra sculptural vase | Decor | $95 | Hand-finished stoneware',
  'Alder dining chair | Seating | $495 | European oak / Oat boucle',
  'Mora console table | Tables | $980 | Smoked oak / Brushed steel',
  'Dune coffee table | Tables | $780 | Solid oak / Natural finish',
  'Alba linen duvet set | Bedroom | $295 | European flax / Chalk',
  'Faye table lamp | Lighting | $265 | Ceramic / Natural linen',
  'Lark accent chair | Seating | $845 | Ash / Textured oat fabric',
  'Pippa stoneware bowl | Decor | $68 | Hand-glazed stoneware',
  'Elio wall mirror | Decor | $490 | Oak / Aged brass'
].join('\n');

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: jsonHeaders, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: jsonHeaders, body: JSON.stringify({ error: 'Method not allowed.' }) };
  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return { statusCode: 400, headers: jsonHeaders, body: JSON.stringify({ error: 'Invalid JSON input.' }) };
  }
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1200) : '';
  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
  if (!message) return { statusCode: 400, headers: jsonHeaders, body: JSON.stringify({ error: 'Please enter a question.' }) };
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) return { statusCode: 503, headers: jsonHeaders, body: JSON.stringify({ error: 'AI chat is not configured on this live site yet.' }) };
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
      console.error('Netlify Gemini chat failed:', data?.error?.message || response.status);
      return { statusCode: 502, headers: jsonHeaders, body: JSON.stringify({ error: 'The AI assistant is temporarily unavailable. Please try again.' }) };
    }
    const reply = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim();
    if (!reply) return { statusCode: 502, headers: jsonHeaders, body: JSON.stringify({ error: 'The AI assistant returned an empty response. Please try again.' }) };
    return { statusCode: 200, headers: jsonHeaders, body: JSON.stringify({ reply }) };
  } catch (error) {
    console.error('Netlify Gemini chat request failed:', error.message);
    return { statusCode: 502, headers: jsonHeaders, body: JSON.stringify({ error: 'The AI assistant is temporarily unavailable. Please try again.' }) };
  }
};
