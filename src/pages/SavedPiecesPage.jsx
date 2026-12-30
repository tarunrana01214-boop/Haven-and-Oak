import { Link } from 'react-router-dom';
import { ArrowRight, Heart } from 'lucide-react';
import ProductCard from '../components/ProductCard';

export default function SavedPiecesPage({ items, onAdd, onToggleSave }) {
  return <>
    <section className="page-intro wrap saved-intro"><span className="eyebrow">YOUR HAVEN & OAK EDIT</span><h1>Pieces to come back to.</h1><p>Keep the things you love close while you shape your space.</p></section>
    <section className="saved-page wrap">
      {items.length ? <><div className="saved-page-heading"><span><Heart size={16}/> {items.length} saved {items.length === 1 ? 'piece' : 'pieces'}</span><Link to="/shop" className="text-link">Continue exploring <ArrowRight size={14}/></Link></div><div className="product-grid">{items.map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} saved onToggleSave={onToggleSave}/>)}</div></> : <div className="saved-empty"><span className="saved-empty-icon"><Heart size={23}/></span><span className="eyebrow">A LITTLE SPACE FOR IDEAS</span><h2>Your saved pieces will live here.</h2><p>Tap the heart on anything you would like to revisit.</p><Link className="button dark-button" to="/shop">Explore the collection <ArrowRight size={15}/></Link></div>}
    </section>
  </>;
}
