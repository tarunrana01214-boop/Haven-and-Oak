import ProductListing from '../components/ProductListing';
import PageEditorialSections from '../components/PageEditorialSections';
import { photos } from '../data/siteData';

const closingSections = <PageEditorialSections eyebrow="THE HAVEN & OAK STANDARD" title="Good design, considered all the way through." promises={[
  ['Made to stay', 'Timeless proportions and honest materials chosen for years of everyday use.'],
  ['Easy to live with', 'Comfortable, useful pieces that settle naturally into your routines.'],
  ['Thoughtfully finished', 'Quiet details and tactile surfaces that reward a closer look.']
]} feature={{ image: photos.chair, eyebrow: 'A CLOSER LOOK', title: 'Comfort, with a little character.', text: 'The pieces we choose bring together useful forms, gentle textures, and the warmth of natural materials.', link: 'Explore our approach', to: '/about' }} cta={{ eyebrow: 'NEED A PLACE TO START?', title: 'Find the piece that feels like home.', text: 'Explore considered ideas for each room, then make them your own.', link: 'Explore rooms', to: '/rooms' }}/>;

export default function ShopPage({ onAdd, onToggleSave, savedItems }) {
  return <ProductListing title="The things we live with." eyebrow="SHOP HAVEN & OAK" description="Considered pieces for slow mornings, long dinners, and everything in between." onAdd={onAdd} onToggleSave={onToggleSave} savedItems={savedItems} ending={closingSections}/>;
}
