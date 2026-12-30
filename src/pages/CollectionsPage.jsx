import { photos } from '../data/siteData';
import ProductListing from '../components/ProductListing';
import PageEditorialSections from '../components/PageEditorialSections';

const closingSections = <PageEditorialSections eyebrow="A COLLECTION IN THOUGHTFUL LAYERS" title="Familiar comforts, with a point of view." promises={[
  ['Natural foundations', 'Oak, stone, linen, and warm neutrals bring an easy sense of balance.'],
  ['Pieces that belong', 'Each silhouette is selected to work beautifully on its own or together.'],
  ['Made for real life', 'Comfort and considered construction come first, every day.']
]} feature={{ image: photos.bed, eyebrow: 'ROOM TO REST', title: 'A softer place to land.', text: 'Layer calm tones and natural textures to make a bedroom feel restful, personal, and ready for slow mornings.', link: 'Explore rooms', to: '/rooms' }} cta={{ eyebrow: 'MAKE IT YOURS', title: 'A considered home starts with one good choice.', text: 'Browse the collection and find a piece that suits the way you live.', link: 'Shop all pieces', to: '/shop' }}/>;

export default function CollectionsPage({ onAdd, onToggleSave, savedItems }) {
  return <><section className="collections-hero"><img src={photos.hero} alt="A warm and timeless living room"/><div><span className="eyebrow">A MORE CONSIDERED HOME</span><h1>The Haven & Oak<br/>collection.</h1><p>Familiar comforts, with a point of view.</p></div></section><ProductListing title="Pieces to live with" eyebrow="THE COLLECTION / 01" description="Thoughtful forms, natural materials, and room for the everyday." onAdd={onAdd} onToggleSave={onToggleSave} savedItems={savedItems} ending={closingSections} titleLevel="h2"/></>;
}
