import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Heart } from 'lucide-react';
import { photos } from '../data/siteData';

export default function ProductCard({ product, onAdd, saved = false, onToggleSave }) {
  return <article className="product-card"><div className="product-image-wrap"><Link to={`/shop/${product.id}`} className="product-image"><img src={product.image} alt={product.name} loading="lazy" decoding="async" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = photos.chair; }}/><span className="product-quick">View piece <ArrowUpRight size={15}/></span></Link>{onToggleSave && <button type="button" className={`save-product ${saved ? 'is-saved' : ''}`} aria-label={saved ? `Remove ${product.name} from saved pieces` : `Save ${product.name}`} aria-pressed={saved} onClick={() => onToggleSave(product)}><Heart size={17} fill={saved ? 'currentColor' : 'none'}/><span>{saved ? 'Saved' : 'Save'}</span></button>}</div><div className="product-details"><div><span className="eyebrow">{product.type}</span><h2>{product.name}</h2><p>{product.material}</p></div><span className="product-price">{product.price}</span></div><button className="add-link" onClick={() => onAdd(product)}>Add to bag <ArrowRight size={14}/></button></article>;
}
