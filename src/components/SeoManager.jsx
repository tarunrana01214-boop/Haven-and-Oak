import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { journalPosts } from '../data/journalPosts';
import { photos, products } from '../data/siteData';

const defaultDescription = 'Discover considered furniture, natural materials, and timeless interiors for a home that feels like you.';
const pages = {
  '/': { title: 'Haven & Oak | Considered Furniture & Timeless Interiors', description: 'Explore considered furniture and timeless interiors by Haven & Oak. Find thoughtful pieces for living, dining, and restful spaces.' },
  '/shop': { title: 'Shop Furniture & Home Decor | Haven & Oak', description: 'Shop considered furniture, lighting, bedroom pieces, and home decor made for everyday living.' },
  '/collections': { title: 'Furniture Collections | Haven & Oak', description: 'Explore the Haven & Oak collection: natural materials, enduring shapes, and considered pieces for every room.' },
  '/rooms': { title: 'Room Ideas & Furniture | Haven & Oak', description: 'Find thoughtful furniture and inspiration for living rooms, bedrooms, and dining spaces.' },
  '/about': { title: 'About Haven & Oak | Thoughtful Interior Design', description: 'Learn about Haven & Oak’s approach to natural materials, considered furniture, and more personal interiors.' },
  '/journal': { title: 'The Haven & Oak Journal | Ideas for Living Well', description: 'Read thoughtful notes on interiors, natural materials, slow living, and making a home your own.' },
  '/contact': { title: 'Contact Haven & Oak | Book a Consultation', description: 'Get in touch with Haven & Oak for interior design consultations, material swatches, trade inquiries, or order support.' },
  '/saved': { title: 'Saved Pieces | Haven & Oak', description: 'Return to your saved Haven & Oak furniture and home decor pieces.', noIndex: true },
  '/track-order': { title: 'Track Your Order | Haven & Oak', description: 'Track your Haven & Oak order with your order reference and checkout email.', noIndex: true }
};

function upsertMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.setAttribute('content', content);
}

function makePage(location) {
  const path = location.pathname;
  if (path === '/cart') return { title: 'Shopping Bag | Haven & Oak', description: 'Review the pieces in your Haven & Oak bag before checkout.', noIndex: true, canonicalOnNoIndex: true };
  if (path === '/checkout' || path.startsWith('/checkout/')) return { title: 'Checkout | Haven & Oak', description: 'Haven & Oak order and payment status.', noIndex: true };
  if (path === '/admin/orders') return { title: 'Orders | Haven & Oak', description: 'Private Haven & Oak order dashboard.', noIndex: true };
  if (path.startsWith('/shop/')) {
    const product = products.find((item) => item.id === path.slice('/shop/'.length));
    if (product) return { title: `${product.name} | Haven & Oak`, description: `${product.name}: ${product.material}. Shop considered furniture and timeless interiors from Haven & Oak.`, image: product.image, type: 'product', product };
  }
  if (path.startsWith('/journal/')) {
    const post = journalPosts.find((item) => item.slug === path.slice('/journal/'.length));
    if (post) return { title: `${post.title} | The Haven & Oak Journal`, description: post.description, image: post.image, type: 'article', post };
    return { title: 'Story not found | The Haven & Oak Journal', description: 'Explore the latest notes on living well from Haven & Oak.', noIndex: true };
  }
  if (path === '/404') return { title: 'Page not found | Haven & Oak', description: 'The page you requested could not be found.', noIndex: true };
  return pages[path] || { title: 'Page not found | Haven & Oak', description: 'The page you requested could not be found.', noIndex: true };
}

export default function SeoManager() {
  const location = useLocation();
  useEffect(() => {
    const page = makePage(location);
    const origin = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '');
    const canonicalPath = location.pathname === '/shop' ? '/shop' : location.pathname;
    const canonicalUrl = `${origin}${canonicalPath}`;
    const imageUrl = page.image || photos.hero;
    const description = page.description || defaultDescription;
    document.title = page.title;
    document.documentElement.lang = 'en';
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', page.noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    upsertMeta('name', 'theme-color', '#f5f3ed');
    upsertMeta('property', 'og:type', page.type || 'website');
    upsertMeta('property', 'og:site_name', 'Haven & Oak');
    upsertMeta('property', 'og:locale', 'en_IN');
    upsertMeta('property', 'og:title', page.title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', imageUrl);
    upsertMeta('property', 'og:image:alt', page.product?.name || page.post?.title || 'Considered interiors by Haven & Oak');
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', page.title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', imageUrl);
    upsertMeta('name', 'twitter:image:alt', page.product?.name || page.post?.title || 'Considered interiors by Haven & Oak');

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!page.noIndex || page.canonicalOnNoIndex) {
      if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); }
      canonical.href = canonicalUrl;
    } else canonical?.remove();

    const schemas = [];
    if (location.pathname === '/') {
      schemas.push({ '@context': 'https://schema.org', '@type': 'Organization', name: 'Haven & Oak', url: origin, logo: `${origin}/forma-mark.svg`, description });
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
    if (page.product) {
      const numericPrice = Number(String(page.product.price).replace(/[^\d.]/g, ''));
      schemas.push({ '@context': 'https://schema.org', '@type': 'Product', name: page.product.name, description: page.description, image: page.product.image, sku: page.product.id, category: page.product.type, brand: { '@type': 'Brand', name: 'Haven & Oak' }, offers: { '@type': 'Offer', url: canonicalUrl, priceCurrency: 'USD', price: numericPrice, availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition' } });
    }
    if (page.post) schemas.push({ '@context': 'https://schema.org', '@type': 'Article', headline: page.post.title, description: page.post.description, image: page.post.image, author: { '@type': 'Organization', name: 'Haven & Oak' }, publisher: { '@type': 'Organization', name: 'Haven & Oak', logo: { '@type': 'ImageObject', url: `${origin}/forma-mark.svg` } }, mainEntityOfPage: canonicalUrl });
    if (page.product) schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
        { '@type': 'ListItem', position: 2, name: 'Shop', item: `${origin}/shop` },
        { '@type': 'ListItem', position: 3, name: page.product.name, item: canonicalUrl }
      ]
    });
    if (page.post) schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
        { '@type': 'ListItem', position: 2, name: 'Journal', item: `${origin}/journal` },
        { '@type': 'ListItem', position: 3, name: page.post.title, item: canonicalUrl }
      ]
    });
    let structuredData = document.head.querySelector('script[data-forma-seo]');
    if (!structuredData) { structuredData = document.createElement('script'); structuredData.type = 'application/ld+json'; structuredData.dataset.formaSeo = 'true'; document.head.append(structuredData); }
    structuredData.textContent = JSON.stringify(schemas.length === 1 ? schemas[0] : schemas);
  }, [location.pathname, location.search]);
  return null;
}
