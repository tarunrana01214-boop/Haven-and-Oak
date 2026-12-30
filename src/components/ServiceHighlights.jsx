import { Heart, Leaf, Sparkles } from 'lucide-react';

const highlights = [
  { icon: Leaf, title: 'Materials with meaning', text: 'Natural textures, chosen with care.' },
  { icon: Sparkles, title: 'Made to feel at home', text: 'Quiet forms for the everyday.' },
  { icon: Heart, title: 'Thoughtfully considered', text: 'Small details, made to last.' }
];

export default function ServiceHighlights() {
  return <section className="service-highlights wrap" aria-label="The Haven & Oak difference">{highlights.map(({ icon: Icon, title, text }, index) => <article key={title}><span className="highlight-icon"><Icon size={18} strokeWidth={1.5}/></span><div><span className="highlight-number">0{index + 1} / HAVEN & OAK</span><h2>{title}</h2><p>{text}</p></div></article>)}</section>;
}
