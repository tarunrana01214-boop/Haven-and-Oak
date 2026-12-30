import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

export default function PageEditorialSections({ title, eyebrow, promises, feature, cta }) {
  return <>
    <section className="editorial-promises"><div className="wrap"><div className="editorial-section-heading"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div><div className="editorial-promise-grid">{promises.map(([name, description], index) => <article key={name}><span className="editorial-number">0{index + 1}</span><h3>{name}</h3><p>{description}</p></article>)}</div></div></section>
    <section className="editorial-feature wrap"><img src={feature.image} alt={feature.alt || feature.title} loading="lazy" decoding="async"/><div><span className="eyebrow">{feature.eyebrow}</span><h2>{feature.title}</h2><p>{feature.text}</p><Link className="text-link" to={feature.to}>{feature.link} <ArrowUpRight size={15}/></Link></div></section>
    <section className="editorial-cta"><div className="wrap"><div><span className="eyebrow">{cta.eyebrow}</span><h2>{cta.title}</h2><p>{cta.text}</p></div>{cta.to.startsWith('/#') ? <a className="editorial-cta-link" href={cta.to}>{cta.link}<ArrowRight size={16}/></a> : <Link className="editorial-cta-link" to={cta.to}>{cta.link}<ArrowRight size={16}/></Link>}</div></section>
  </>;
}
