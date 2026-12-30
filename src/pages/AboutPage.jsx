import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { photos } from '../data/siteData';

const values = [['01', 'Made to stay', 'Thoughtful construction and honest materials, chosen for a longer life.'], ['02', 'Room to breathe', 'Quiet shapes and natural tones that make space for your own story.'], ['03', 'People first', 'A small, close-knit team putting care into every detail.']];

export default function AboutPage() {
  return <>
    <section className="about-new-hero">
      <img src={photos.detail} alt="A quiet, natural living space" fetchPriority="high"/>
      <div>
        <span className="eyebrow">A NOTE FROM HAVEN & OAK</span>
        <h1>Less, but<br/><em>more meaningful.</em></h1>
        <p>We make room for the pieces, rituals, and quiet details that turn a house into your home.</p>
      </div>
      <span className="about-new-hero-note">HAVEN & OAK / THE ART OF LIVING</span>
    </section>

    <section className="about-new-intro wrap">
      <div>
        <span className="eyebrow">WHY HAVEN & OAK</span>
        <h2>We believe a home should tell your story, not ours.</h2>
      </div>
      <div>
        <p>Haven & Oak began with a simple thought: the things we live with should make everyday life feel a little more considered.</p>
        <p>We work with natural materials, thoughtful makers, and forms that have a place in your home for years to come.</p>
        <Link to="/collections" className="text-link">Meet the collection <ArrowRight size={15}/></Link>
      </div>
    </section>

    <section className="about-new-values">
      <div className="wrap">
        <div className="about-new-section-heading">
          <span className="eyebrow">OUR PROMISE</span>
          <h2>Made with care.<br/>Made to stay.</h2>
        </div>
        <div className="about-new-value-grid">
          {values.map(([number, title, description]) => (
            <article key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section className="about-new-process">
      <div className="wrap">
        <div className="about-new-process-heading">
          <span className="eyebrow">HOW WE WORK</span>
          <h2>The thoughtful choices<br/>are the ones you live with.</h2>
        </div>
        <div className="about-new-process-grid">
          {[
            ['01', 'We begin by listening', 'Your routines, your space, and what home means to you shape every decision.'],
            ['02', 'We edit with care', 'Useful forms and natural materials work together without feeling overly matched.'],
            ['03', 'We leave room for you', 'A considered home still feels personal, open to change, and entirely your own.']
          ].map(([number, title, description]) => (
            <article key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section className="about-new-feature wrap">
      <div className="about-new-feature-image">
        <img src={photos.dining} alt="Natural oak dining space" loading="lazy" decoding="async"/>
        <span>THE MATERIALS FIRST APPROACH</span>
      </div>
      <div>
        <span className="eyebrow">NATURAL TEXTURE / HONEST CHARACTER</span>
        <h2>Oak, linen, and grounded finishes that age with grace.</h2>
        <p>We gravitate toward materials that feel good in the hand, grow richer with use, and bring warmth without asking for attention.</p>
        <Link to="/collections" className="button dark-button">Browse the collection <ArrowUpRight size={15}/></Link>
      </div>
    </section>

    <section className="about-new-cta">
      <div className="wrap">
        <span className="eyebrow">START A CONVERSATION</span>
        <h2>Tell us what home<br/>could feel like.</h2>
        <p>Our design team can help you find a thoughtful direction for your next project.</p>
        <Link to="/#consultation" className="about-new-cta-link">Book a consultation <ArrowRight size={16}/></Link>
      </div>
    </section>
  </>;
}
