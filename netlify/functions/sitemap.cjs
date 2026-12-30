const productIds = [
  'cove-chair', 'arc-table', 'form-lamp', 'linen-bed', 'rowan-side-table',
  'haven-sofa', 'mira-bed', 'woven-throw', 'terra-vase', 'alder-chair',
  'mora-console', 'dune-coffee-table', 'alba-duvet', 'faye-table-lamp',
  'lark-accent-chair', 'pippa-stone-bowl', 'elio-wall-mirror'
];
const journalSlugs = [
  'a-slower-kind-of-morning',
  'the-quiet-beauty-of-oak',
  'a-home-that-grows-with-you'
];

exports.handler = async (event) => {
  const host = event.headers.host || 'localhost';
  const proto = event.headers['x-forwarded-proto'] || 'https';
  const origin = `${proto}://${host}`;
  const routes = [
    ['/', 'weekly', '1.0'],
    ['/shop', 'weekly', '0.9'],
    ['/rooms', 'monthly', '0.8'],
    ['/collections', 'monthly', '0.8'],
    ['/about', 'monthly', '0.7'],
    ['/journal', 'weekly', '0.8'],
    ['/contact', 'monthly', '0.7'],
    ...productIds.map((id) => [`/shop/${id}`, 'monthly', '0.8']),
    ...journalSlugs.map((slug) => [`/journal/${slug}`, 'monthly', '0.7'])
  ];
  const urls = routes.map(([path, changefreq, priority]) =>
    `<url><loc>${origin}${path}</loc><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`
  ).join('');
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
    body: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`
  };
};
