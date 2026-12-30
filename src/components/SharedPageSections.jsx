import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { photos } from '../data/siteData';
import ServiceHighlights from './ServiceHighlights';

function SectionLink({ to, children }) {
  return <Link className="text-link" to={to}>{children} <ArrowUpRight size={15}/></Link>;
}

export default function SharedPageSections() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const isShop = pathname === '/shop';
  const isProduct = pathname.startsWith('/shop/');
  const isRooms = pathname === '/rooms';
  const isCollections = pathname === '/collections';
  const isAbout = pathname === '/about';
  const isArticle = pathname.startsWith('/journal/');
  const isJournal = pathname === '/journal';
  const isSaved = pathname === '/saved';
  const kind = isHome ? 'home' : isShop ? 'shop' : isProduct ? 'product' : isRooms ? 'rooms' : isCollections ? 'collections' : isAbout ? 'about' : isArticle ? 'article' : isSaved ? 'saved' : 'journal';

  return <>
    {isHome ? <ServiceHighlights/> : null}

    {isShop && <section className="page-extra page-extra-shop"><div className="wrap"><div className="page-extra-heading"><span className="eyebrow">FIND YOUR STARTING POINT</span><h2>Shop by space, shape, or feeling.</h2></div><div className="extra-category-grid">{[[photos.living, 'A softer living room', '/rooms'], [photos.dining, 'Made for gathering', '/collections'], [photos.bed, 'A slower start', '/rooms']].map(([image, title, to]) => <Link to={to} key={title}><img src={image} alt="" loading="lazy" decoding="async"/><span>{title}<ArrowUpRight size={15}/></span></Link>)}</div></div></section>}

    {isRooms && <section className="page-extra page-extra-rooms"><div className="wrap extra-room-layout"><img src={photos.detail} alt="Layered materials in a calm living space" loading="lazy" decoding="async"/><div><span className="eyebrow">A ROOM TAKES SHAPE</span><h2>Begin with how you want it to feel.</h2><p>Choose one anchor piece, then build around the routines that make the room yours. A comfortable seat, a useful surface, and warm light are a good place to start.</p><SectionLink to="/shop">Find your anchor piece</SectionLink></div></div></section>}

    {isCollections && <section className="page-extra page-extra-materials"><div className="wrap"><div className="page-extra-heading"><span className="eyebrow">MATERIAL NOTES</span><h2>Natural character, close up.</h2></div><div className="extra-material-grid"><article><span className="material-swatch swatch-oak"/><h3>Oak</h3><p>Open grain and an easy warmth.</p></article><article><span className="material-swatch swatch-linen"/><h3>Linen</h3><p>Soft texture that relaxes with time.</p></article><article><span className="material-swatch swatch-stone"/><h3>Stone</h3><p>Quiet variation in every surface.</p></article></div></div></section>}

    {isAbout && <section className="page-extra page-extra-about"><div className="wrap"><div className="about-process-heading"><span className="eyebrow">FROM FIRST THOUGHT TO YOUR HOME</span><h2>Good decisions happen in the details.</h2></div><div className="about-process-grid"><article><span>01</span><h3>Listen first</h3><p>We learn how you use a space before suggesting what belongs in it.</p></article><article><span>02</span><h3>Edit with care</h3><p>We look for useful forms, lasting materials, and a balance that feels natural.</p></article><article><span>03</span><h3>Make it yours</h3><p>The finished room should feel personal, comfortable, and ready for real life.</p></article></div></div></section>}

    {isJournal && <section className="page-extra page-extra-journal"><div className="wrap journal-themes"><div><span className="eyebrow">A FEW THREADS THROUGH THE JOURNAL</span><h2>Ideas to return to.</h2></div><div className="journal-theme-list"><p><span>01</span> Slower rituals at home</p><p><span>02</span> Materials that age beautifully</p><p><span>03</span> Rooms made for gathering</p></div></div></section>}

    {isArticle && <section className="page-extra page-extra-article"><div className="wrap article-pause"><span className="eyebrow">A NOTE TO TAKE WITH YOU</span><p>Let a room grow around the moments you want more of.</p><SectionLink to="/journal">Explore more journal notes</SectionLink></div></section>}

    {isProduct && <section className="page-extra page-extra-product"><div className="wrap"><div className="page-extra-heading"><span className="eyebrow">LIVING WITH YOUR PIECE</span><h2>A little care goes a long way.</h2></div><div className="product-care-grid"><article><span>01 / DAILY</span><h3>Keep it simple</h3><p>Wipe gently with a clean, soft cloth.</p></article><article><span>02 / MATERIALS</span><h3>Protect the finish</h3><p>Use coasters and avoid harsh cleaners.</p></article><article><span>03 / LONG TERM</span><h3>Follow the grain</h3><p>Use the care notes supplied with your piece.</p></article></div></div></section>}

    {isSaved && <section className="page-extra page-extra-saved"><div className="wrap saved-note"><span className="eyebrow">YOUR PERSONAL SHORTLIST</span><p>Good choices take time. Keep your favourites together while you decide what belongs at home.</p></div></section>}

    <section className={`page-extra-cta page-extra-cta-${kind}`}>
      {isHome && <div className="wrap extra-cta-home"><div><span className="eyebrow">A LETTER FROM HAVEN & OAK</span><h2>Good things, thoughtfully delivered.</h2><p>New pieces, Haven & Oak notes, and ideas for making home your own.</p></div><Link className="extra-cta-link" to="/#newsletter">Get the occasional note <ArrowRight size={16}/></Link></div>}
      {isShop && <div className="wrap extra-cta-shop"><span className="eyebrow">A ROOM IS MORE THAN ITS PIECES</span><h2>See how it all comes together.</h2><p>Explore considered starting points for the spaces you spend the most time in.</p><SectionLink to="/rooms">Explore rooms</SectionLink></div>}
      {isRooms && <div className="wrap extra-cta-rooms"><div><span className="eyebrow">A SECOND PAIR OF EYES</span><h2>Bring us the room you are thinking about.</h2></div><Link className="extra-cta-link" to="/#consultation">Talk with our design team <ArrowRight size={16}/></Link></div>}
      {isCollections && <div className="wrap extra-cta-collections"><img src={photos.chair} alt="A sculptural lounge chair in a softly lit room" loading="lazy" decoding="async"/><div><span className="eyebrow">CHOOSE ONE GOOD THING</span><h2>Let the rest of the room follow.</h2><p>A considered home can begin with the piece you will reach for every day.</p><SectionLink to="/shop">Browse all pieces</SectionLink></div></div>}
      {isAbout && <div className="wrap extra-cta-about"><span className="eyebrow">YOUR SPACE, YOUR STORY</span><h2>We would love to hear what you are making room for.</h2><Link className="extra-cta-link" to="/#consultation">Start a conversation <ArrowRight size={16}/></Link></div>}
      {isJournal && <div className="wrap extra-cta-journal"><div><span className="eyebrow">KEEP A LITTLE INSPIRATION CLOSE</span><h2>Fresh notes, now and then.</h2></div><Link className="extra-cta-link" to="/#newsletter">Join the Haven & Oak letter <ArrowRight size={16}/></Link></div>}
      {isArticle && <div className="wrap extra-cta-article"><span className="eyebrow">KEEP READING</span><h2>More stories for a slower kind of living.</h2><Link className="extra-cta-link" to="/journal">Back to the journal <ArrowRight size={16}/></Link></div>}
      {isProduct && <div className="wrap extra-cta-product"><div><span className="eyebrow">MAKE THE SPACE YOURS</span><h2>Find a few pieces that feel at home together.</h2></div><Link className="extra-cta-link" to="/collections">Explore the collection <ArrowRight size={16}/></Link></div>}
      {isSaved && <div className="wrap extra-cta-saved"><div><span className="eyebrow">WHEN YOU ARE READY</span><h2>Bring a favourite home.</h2></div><Link className="extra-cta-link" to="/shop">Continue shopping <ArrowRight size={16}/></Link></div>}
    </section>
  </>;
}
