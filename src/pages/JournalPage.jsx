import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { journalPosts } from '../data/journalPosts';
import PageEditorialSections from '../components/PageEditorialSections';
import { photos } from '../data/siteData';

export default function JournalPage() {
  return <><section className="page-intro wrap"><span className="eyebrow">THE HAVEN & OAK JOURNAL</span><h1>Notes on living well.</h1><p>Ideas, rituals, and little reminders to make home feel more like you.</p></section><section className="journal-grid wrap">{journalPosts.map((story) => <article key={story.slug}><Link to={`/journal/${story.slug}`} className="journal-image" aria-label={`Read ${story.title}`}><img src={story.image} alt={story.title} loading="lazy" decoding="async"/><span><ArrowUpRight size={18}/></span></Link><small className="eyebrow">{story.readTime} / {story.category}</small><h2>{story.title}</h2><p>{story.description}</p><Link to={`/journal/${story.slug}`} className="text-link">Read more <ArrowRight size={15}/></Link></article>)}</section><section className="journal-note"><span className="eyebrow">A LITTLE SPACE TO PAUSE</span><p>Collect moments,<br/>not just things.</p></section><PageEditorialSections eyebrow="READ BY FEELING" title="A few ideas for a home that feels like you." promises={[
    ['Slow living', 'Small rituals and softer starts to make the everyday feel more spacious.'],
    ['Material notes', 'A closer look at the textures, finishes, and details we return to.'],
    ['At home', 'Practical inspiration for rooms that grow with the people in them.']
  ]} feature={{ image: photos.bed, eyebrow: 'A GOOD PLACE TO BEGIN', title: journalPosts[0].title, text: journalPosts[0].description, link: 'Read the story', to: `/journal/${journalPosts[0].slug}` }} cta={{ eyebrow: 'A LETTER FROM HAVEN & OAK', title: 'A little inspiration, now and then.', text: 'Get new journal stories, thoughtful ideas, and collection notes in your inbox.', link: 'Join the newsletter', to: '/#newsletter' }}/></>;
}
