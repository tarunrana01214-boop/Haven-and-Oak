import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { photos } from '../data/siteData';
import PageEditorialSections from '../components/PageEditorialSections';

const roomStories = [['Living, slowly', photos.living, 'Spaces made for the long way round.'], ['Rest comes easy', photos.bed, 'A softer place to land at the end of the day.'], ['Gather around', photos.dining, 'Room for one more at the table.']];

export default function RoomsPage() {
  return <><section className="page-intro wrap"><span className="eyebrow">ROOM BY ROOM</span><h1>Make room for living.</h1><p>Spaces with a little more calm, a little more comfort, and plenty of room to be yourself.</p></section><section className="rooms-list wrap">{roomStories.map(([title, image, text], index) => <article className={`room-feature ${index % 2 ? 'reverse' : ''}`} key={title}><img src={image} alt={title} loading="lazy" decoding="async"/><div><span className="eyebrow">0{index + 1} / THE ROOM EDIT</span><h2>{title}</h2><p>{text}</p><Link className="text-link" to="/shop">Shop the room <ArrowRight size={15}/></Link></div></article>)}</section><PageEditorialSections eyebrow="THE ROOM EDIT" title="A home is made one thoughtful room at a time." promises={[
    ['Gather', 'Make a welcoming place for meals, conversation, and the extra chair.'],
    ['Restore', 'Create a softer bedroom with calm colours and tactile layers.'],
    ['Unwind', 'Give daily rituals a little more comfort in the rooms you use most.']
  ]} feature={{ image: photos.dining, eyebrow: 'A PLACE TO COME TOGETHER', title: 'Let the table set the rhythm.', text: 'A considered dining space makes room for weekday suppers, celebrations, and everything in between.', link: 'Shop dining pieces', to: '/shop' }} cta={{ eyebrow: 'YOUR HOME, YOUR WAY', title: 'Want a hand bringing it together?', text: 'Tell our design team about your room and the way you want it to feel.', link: 'Book a consultation', to: '/#consultation' }}/></>;
}
