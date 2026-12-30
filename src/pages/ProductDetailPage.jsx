import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, Minus, Plus, ShoppingBag } from 'lucide-react';
import { photos, products } from '../data/siteData';
import PageEditorialSections from '../components/PageEditorialSections';

export default function ProductDetailPage({ onAdd, onToggleSave, savedItems = [] }) {
  const { id } = useParams();
  const [product, setProduct] = useState(() => products.find((item) => item.id === id) || null);
  const [quantity, setQuantity] = useState(1);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setNotFound(false);
    const localMatch = products.find((item) => item.id === id);
    if (localMatch) setProduct(localMatch);
    else setProduct(null);
    const controller = new AbortController();
    fetch(`/api/products/${id}`, { signal: controller.signal })
      .then((response) => {
        if (response.ok) return response.json();
        if (response.status === 404) {
          setNotFound(!localMatch);
          return null;
        }
        return Promise.reject(new Error('Could not load this piece.'));
      })
      .then((item) => setProduct({ ...item, type: item.category, price: `$${item.price.toLocaleString()}` }))
      .catch(() => {
        if (!localMatch) setNotFound(true);
      });
    return () => controller.abort();
  }, [id]);

  if (notFound || !product) {
    return (
      <section className="not-found-page wrap">
        <span className="eyebrow">HAVEN & OAK / PRODUCT</span>
        <h1>This piece could not be found.</h1>
        <p>The link may be outdated, or the piece may no longer be in the collection.</p>
        <Link to="/shop" className="button dark-button">Browse the collection <ArrowRight size={14} /></Link>
      </section>
    );
  }

  const price = typeof product.price === 'number' ? `$${product.price.toLocaleString()}` : product.price;
  const saved = savedItems.some((item) => item.id === product.id);

  function handleAdd() {
    onAdd(product, quantity);
    setQuantity(1);
  }

  return (
    <>
      <section className="detail-page wrap">
        <Link to="/shop" className="text-link"><ArrowLeft size={15} /> Back to shop</Link>
        <div className="detail-layout">
          <img src={product.image} alt={product.name} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = photos.chair; }} />
          <div>
            <span className="eyebrow">HAVEN & OAK / {(product.type || product.category || 'THE COLLECTION').toUpperCase()}</span>
            <h1>{product.name}</h1>
            <p className="feature-meta">{price} · {product.material}</p>
            <p>{product.description || 'Soft curves, tactile materials and a silhouette made for everyday living.'}</p>
            <div className="detail-divider" />
            <p>Designed with care. Made to be lived with. Natural materials and timeless proportions bring quiet character to your home.</p>
            <div className="detail-actions">
              <div className="detail-qty-row">
                <div className="quantity-control detail-qty-control" aria-label="Choose quantity">
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
                    <Minus size={14} />
                  </button>
                  <span>{quantity}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((q) => Math.min(99, q + 1))}>
                    <Plus size={14} />
                  </button>
                </div>
                <button type="button" className="button dark-button" onClick={handleAdd}>
                  Add to bag <ShoppingBag size={15} />
                </button>
              </div>
              <button type="button" className={`detail-save ${saved ? 'is-saved' : ''}`} aria-pressed={saved} onClick={() => onToggleSave(product)}>
                <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
                {saved ? 'Saved for later' : 'Save for later'}
              </button>
            </div>
            <p className="detail-note">Complimentary standard delivery · 30 day returns</p>
          </div>
        </div>
      </section>
      <PageEditorialSections
        eyebrow="A CLOSER LOOK"
        title="Considered details, made for everyday life."
        promises={[
          ['Materials with character', `${product.material} brings a tactile, natural note to your space.`],
          ['Made to be lived with', 'Comfortable proportions make this piece feel at home in daily routines.'],
          ['Easy to make your own', 'Pair it with warm wood, soft linen, and the objects you already love.']
        ]}
        feature={{
          image: product.image,
          eyebrow: 'CARE, MADE SIMPLE',
          title: 'Let the materials do the talking.',
          text: 'Dust gently with a soft cloth and follow the care guidance supplied with your piece to keep its finish looking its best.',
          link: 'Explore more pieces',
          to: '/shop'
        }}
        cta={{
          eyebrow: 'COMPLETE YOUR SPACE',
          title: 'Find the pieces that belong together.',
          text: 'Explore the rest of the collection for complementary forms and natural textures.',
          link: 'Continue shopping',
          to: '/shop'
        }}
      />
    </>
  );
}
