exports.handler = async (event) => {
  const host = event.headers.host || 'localhost';
  const proto = event.headers['x-forwarded-proto'] || 'https';
  const origin = `${proto}://${host}`;
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
    body: `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /checkout\nDisallow: /cart\nDisallow: /saved\nDisallow: /track-order\nSitemap: ${origin}/sitemap.xml\n`
  };
};
