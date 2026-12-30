import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { photos, products } from '../data/siteData';
import { journalPosts } from '../data/journalPosts';
import RoomCards from '../components/RoomCards';

const heroSlides = [
  { image: photos.hero, label: '01 / THE SLOW HOME EDIT', side: [photos.bed, photos.dining] },
  { image: photos.detail, label: '02 / MADE FOR THE EVERYDAY', side: [photos.dining, photos.living] },
  { image: photos.living, label: '03 / ROOM TO GATHER', side: [photos.chair, photos.bed] }
];

export default function HomePage({ onAdd }) {
  const [slide, setSlide] = useState(0);
  const [faqOpen, setFaqOpen] = useState(0);
  const activeSlide = heroSlides[slide];
  const faqs = [
    ['How do I book a design consultation?', 'Start a conversation from our contact page. Tell us about your space and our team will get back to you within two working days.'],
    ['Can I request material samples?', 'Of course. Get in touch with the materials you are considering and we will help you find the right finish.'],
    ['Where can I find delivery information?', 'We offer complimentary delivery on furniture orders. Our team will share timing and tracking details once your order is on its way.']
  ];
  return <>
    <section className="hero"><div className="wrap hero-layout"><div className="hero-copy"><span className="eyebrow">HAVEN & OAK / THE ART OF LIVING</span><h1>Spaces with<br/>soul<span>.</span></h1><p>Considered furniture and timeless interiors for a home that feels like you.</p><Link className="button dark-button" to="/collections">Explore collection <ArrowRight size={14}/></Link><div className="hero-pager"><span>0{slide + 1} / 03</span><div aria-label="Choose a hero slide">{heroSlides.map((item, index) => <button key={item.label} className={slide === index ? 'active' : ''} aria-label={`Show slide ${index + 1}`} aria-current={slide === index ? 'true' : undefined} onClick={() => setSlide(index)}/>)}</div></div></div><div className="hero-images"><div className="hero-main-image" key={activeSlide.label}><img src={activeSlide.image} alt="Sunlit Haven & Oak interior with warm natural textures" fetchPriority="high" decoding="async"/><span>{activeSlide.label}</span></div><div className="hero-side-images"><img src={activeSlide.side[0]} alt="Haven & Oak interior detail" decoding="async"/><img src={activeSlide.side[1]} alt="Natural materials in a considered home" decoding="async"/></div><div className="hero-arrows"><button aria-label="Previous slide" onClick={() => setSlide((slide + heroSlides.length - 1) % heroSlides.length)}><ArrowLeft size={17}/></button><button aria-label="Next slide" onClick={() => setSlide((slide + 1) % heroSlides.length)}><ArrowRight size={17}/></button></div></div></div></section>
    <RoomCards/>
    <section className="featured"><div className="wrap feature-layout"><div className="feature-photo"><img src={photos.chair} alt="Sculptural oak and oat upholstered lounge chair" loading="lazy" decoding="async"/></div><div className="feature-copy"><span className="eyebrow">THE HAVEN & OAK EDIT</span><h2>The Cove lounge chair</h2><p className="feature-meta">$649&nbsp; · &nbsp;Natural oak / Oat</p><p>Soft curves, tactile upholstery and a silhouette made for slow mornings.</p><Link className="button dark-button" to="/shop/cove-chair">View product <ArrowRight size={14}/></Link></div></div></section>
    <section className="intent-section">
      <div className="wrap intent-editorial">
        <div className="intent-editorial-heading">
          <div><span className="eyebrow">SELECTED FOR SLOW LIVING</span><h2>Objects with intention.</h2></div>
          <p>Considered forms and natural materials, chosen to make the everyday feel special.</p>
        </div>
        <div className="intent-editorial-grid">
          <Link to="/collections" className="intent-main-card">
            <img src={photos.dining} alt="A considered dining space in natural oak" loading="lazy" decoding="async"/>
            <span className="intent-main-label"><small>THE QUIET LIVING COLLECTION</small><strong>Room to gather,<br/>space to exhale.</strong></span>
            <span className="intent-main-link">Explore the edit <ArrowUpRight size={16}/></span>
          </Link>
          <div className="intent-side-grid">
            <Link to="/shop" className="intent-mini-card">
              <img src={photos.chair} alt="Sculptural oak lounge chair" loading="lazy" decoding="async"/>
              <span><small>WARM NATURAL OAK</small><strong>Shapes that settle in.</strong><em>Explore oak pieces <ArrowRight size={13}/></em></span>
            </Link>
            <Link to="/rooms" className="intent-mini-card">
              <img src={photos.bed} alt="Soft linen bedroom in natural tones" loading="lazy" decoding="async"/>
              <span><small>WASHED EUROPEAN LINEN</small><strong>Softness for slow mornings.</strong><em>Explore linen pieces <ArrowRight size={13}/></em></span>
            </Link>
          </div>
        </div>
      </div>
    </section>
    <section className="consult-banner"><div className="wrap consult-banner-inner"><div><span className="eyebrow">DESIGN, WITH YOU IN MIND</span><h2>A home, uniquely yours.</h2></div><div className="consult-banner-action"><p>Work with our interior design team to create a thoughtful, cohesive space.</p><a href="#consultation" className="banner-button">Book a consultation <ArrowRight size={15}/></a></div></div><span className="banner-orbit" aria-hidden="true"/></section>
    <section className="philosophy-section">
      <div className="wrap philosophy-inner">
        <div className="philosophy-visual">
          <img src={photos.bed} alt="A calm bedroom with soft linen and natural materials" loading="lazy" decoding="async"/>
          <span className="philosophy-image-note">NATURAL MATERIALS · QUIET DETAILS</span>
        </div>
        <div className="philosophy-copy">
          <span className="philosophy-number">01 / OUR PHILOSOPHY</span>
          <span className="eyebrow">THE HAVEN & OAK PHILOSOPHY</span>
          <h2>Less, but more meaningful.</h2>
          <p className="philosophy-lead">A considered home is not filled with more. It is shaped by the pieces you reach for, live with, and keep close.</p>
          <div className="philosophy-rule"/>
          <div className="philosophy-points">
            <span>Natural materials</span>
            <span>Considered details</span>
            <span>Made for years</span>
          </div>
          <Link to="/about" className="philosophy-link">Discover our approach <ArrowRight size={16}/></Link>
        </div>
      </div>
    </section>
    <section className="home-journal wrap"><div className="section-heading"><h2>Notes on living well</h2><Link to="/journal" className="text-link">All stories <ArrowRight size={14}/></Link></div><div className="home-journal-grid">{[journalPosts[0], journalPosts[2]].map((post) => <Link to={`/journal/${post.slug}`} key={post.slug}><img src={post.image} alt="" loading="lazy" decoding="async"/><h3>{post.title}</h3><span>Read the story <ArrowRight size={12}/></span></Link>)}</div></section>
    <section className="faq-section"><div className="wrap faq-layout"><div className="faq-intro"><span className="eyebrow">HERE TO HELP</span><h2>A few helpful answers</h2><p>Everything you need to know to make your Haven & Oak experience feel easy.</p><Link to="/about" className="text-link">Still curious? Get in touch <ArrowRight size={14}/></Link></div><div className="faq-list">{faqs.map(([question, answer], index) => <div className={`faq-item ${faqOpen === index ? 'is-open' : ''}`} key={question}><button onClick={() => setFaqOpen(faqOpen === index ? -1 : index)} aria-expanded={faqOpen === index}><span className="faq-index">0{index + 1}</span><span className="faq-question">{question}</span><span className="faq-symbol">{faqOpen === index ? '−' : '+'}</span></button>{faqOpen === index && <p>{answer}</p>}</div>)}</div></div></section>
    <section className="project-section">
      <div className="wrap project-story">
        <div className="project-story-copy">
          <span className="eyebrow">SPACES WE LOVE / 2025</span>
          <h2>Spaces with<br/>a point of view.</h2>
          <p>Not a showroom. A home with a rhythm — walnut, warm stone, soft light, and pieces that let the room breathe.</p>
          <div className="project-story-facts">
            <span><strong>01</strong>Private residence</span>
            <span><strong>02</strong>Natural walnut</span>
            <span><strong>03</strong>Quiet architecture</span>
          </div>
          <Link to="/rooms" className="project-story-link">Explore the concept project <ArrowUpRight size={15}/></Link>
        </div>
        <Link to="/rooms" className="project-story-image">
          <img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=90" alt="A thoughtfully layered Walnut Residence interior" loading="lazy" decoding="async"/>
          <span className="project-story-image-note"><small>THE WALNUT RESIDENCE</small><strong>A warm study in<br/>texture and light.</strong></span>
          <span className="project-story-view">View project <ArrowUpRight size={16}/></span>
        </Link>
      </div>
    </section>
    <section className="materials-section">
      <div className="wrap material-editorial">
        <div className="material-editorial-heading">
          <div>
            <span className="eyebrow">THE HAVEN & OAK MATERIAL EDIT</span>
            <h2>Made to be<br/>lived with.</h2>
          </div>
          <p>Honest textures, useful character, and natural finishes that grow more beautiful with everyday life.</p>
        </div>
        <div className="material-grid">
          {[
            ['01', 'Natural stone', 'Quiet character', 'Cool, grounded surfaces with subtle variation and a calm sense of permanence.', photos.detail],
            ['02', 'Solid walnut', 'Warmth and grain', 'Rich timber grain, rounded edges, and the kind of warmth that makes a room feel settled.', photos.dining],
            ['03', 'Textured linen', 'Soft everyday texture', 'Relaxed weave, breathable softness, and a lived-in finish that only gets better.', photos.bed]
          ].map(([num, name, caption, note, image]) => (
            <article className="material-card" key={name}>
              <div className="material-card-image">
                <img src={image} alt={`${name} material story`} loading="lazy" decoding="async"/>
                <span>{num}</span>
              </div>
              <div className="material-card-copy">
                <small>{caption}</small>
                <h3>{name}</h3>
                <p>{note}</p>
                <span className="material-card-line"/>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
    <section className="client-homes"><div className="wrap manifesto-layout"><div className="manifesto-visual"><img src={photos.detail} alt="A warm, thoughtfully arranged living space" loading="lazy" decoding="async"/><span>HAVEN & OAK / THE ART OF LIVING</span></div><div className="manifesto-copy"><span className="eyebrow">A HAVEN & OAK NOTE</span><h2>Home is made in the moments you return to.</h2><p>Slow mornings. Long dinners. A favourite chair at the end of the day. We make space for all of it.</p><Link to="/about" className="text-link">A little more about us <ArrowRight size={14}/></Link></div></div></section>
    <section className="consultation-section" id="consultation">
      <div className="wrap studio-consult">
        <div className="studio-consult-visual">
          <img src={photos.bed} alt="A calm bedroom with natural textures" loading="lazy" decoding="async"/>
          <div className="studio-consult-overlay">
            <span>HAVEN & OAK / 1:1 GUIDANCE</span>
            <strong>Considered guidance.<br/>Personal to you.</strong>
          </div>
        </div>
        <div className="studio-consult-copy">
          <span className="eyebrow">A SECOND PAIR OF EYES</span>
          <h2>Not sure where to begin? We do.</h2>
          <p>Bring us your room, your floor plan, or simply the feeling you want to create. Our design team will help you find a clear, thoughtful direction.</p>
          <div className="studio-consult-steps">
            <div><span>01</span><div><strong>Tell us your room</strong><p>A living room, bedroom, full home, or a space that needs a fresh eye.</p></div></div>
            <div><span>02</span><div><strong>Share your inspiration</strong><p>Send references, measurements, colours, or the feeling you want to keep.</p></div></div>
            <div><span>03</span><div><strong>Shape your direction</strong><p>We will reply with a considered next step for your project.</p></div></div>
          </div>
          <Link className="button dark-button" to="/contact">Start a conversation <ArrowRight size={15}/></Link>
          <small>Our team replies within two working days.</small>
        </div>
      </div>
    </section>
  </>;
}
