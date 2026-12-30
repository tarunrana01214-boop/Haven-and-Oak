import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { photos } from '../data/siteData';

const rooms = [['Living room', photos.living], ['Bedroom', photos.bed], ['Dining room', photos.dining]];

export default function RoomCards() {
  return <section className="rooms-section wrap" aria-labelledby="rooms-heading"><h2 className="rooms-title" id="rooms-heading">Find your kind of space</h2><div className="room-grid">{rooms.map(([name, image]) => <Link className="room-card" to="/rooms" key={name}><div className="room-image"><img src={image} alt={`${name} interior`} loading="lazy" decoding="async"/></div><div className="room-caption">{name}<ArrowRight size={15}/></div></Link>)}</div></section>;
}
