import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Minus, Plus, ShoppingBag, Truck, X } from 'lucide-react';
import { calculateCartPricing, formatMoney, priceNumber } from '../utils/pricing';
import { photos } from '../data/siteData';

export default function CartDrawer({
  items,
  onClose,
  onQuantity,
  onRemove,
  onMoveToSaved,
  promoCode = '',
  shippingMethod = 'standard'
}) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const pricing = calculateCartPricing(items, promoCode, shippingMethod);

  useEffect(() => {
    const handleKey = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="cart-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <div className="cart-head">
          <div>
            <span className="eyebrow">YOUR HAVEN & OAK EDIT</span>
            <h2 id="cart-title">Your bag <span>({itemCount})</span></h2>
          </div>
          <button className="icon cart-close" aria-label="Close bag" onClick={onClose}><X /></button>
        </div>

        {items.length ? (
          <>
            <div className="drawer-shipping-note">
              <Truck size={15} />
              <span>
                {pricing.qualifiesFreeExpress
                  ? 'Complimentary Express White-Glove delivery unlocked'
                  : `Free standard delivery · ${formatMoney(pricing.amountToFreeExpress)} away from free Express`}
              </span>
            </div>

            <div className="cart-items">
              {items.map((item) => (
                <article className="cart-item" key={item.id}>
                  <Link to={`/shop/${item.id}`} onClick={onClose} className="cart-item-thumb">
                    <img src={item.image} alt={item.name} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = photos.chair; }} />
                  </Link>
                  <div className="cart-item-info">
                    <span className="eyebrow">{item.type || item.category}</span>
                    <h3><Link to={`/shop/${item.id}`} onClick={onClose}>{item.name}</Link></h3>
                    <p>{item.material}</p>
                    <div className="cart-item-actions">
                      <div className="quantity-control">
                        <button type="button" aria-label={`Decrease ${item.name} quantity`} onClick={() => onQuantity(item.id, item.quantity - 1)}>
                          <Minus size={13} />
                        </button>
                        <span>{item.quantity}</span>
                        <button type="button" aria-label={`Increase ${item.name} quantity`} onClick={() => onQuantity(item.id, item.quantity + 1)}>
                          <Plus size={13} />
                        </button>
                      </div>
                      {onMoveToSaved && (
                        <button type="button" className="cart-secondary-action" onClick={() => onMoveToSaved(item)}>
                          <Bookmark size={12} /> Save
                        </button>
                      )}
                      <button type="button" className="remove-item" onClick={() => onRemove(item.id)}>Remove</button>
                    </div>
                  </div>
                  <strong>{formatMoney(priceNumber(item.price) * item.quantity)}</strong>
                </article>
              ))}
            </div>

            <div className="cart-summary">
              <div className="cart-subtotal">
                <span>Subtotal</span>
                <strong>{formatMoney(pricing.subtotal)}</strong>
              </div>
              {pricing.discountAmount > 0 && (
                <div className="cart-subtotal cart-discount-row">
                  <span>Promo ({pricing.appliedPromo.code})</span>
                  <strong>-{formatMoney(pricing.discountAmount)}</strong>
                </div>
              )}
              <p>Delivery and promo options are finalized at checkout.</p>
              <div className="cart-drawer-actions">
                <Link to="/checkout" className="button dark-button" onClick={onClose}>
                  Proceed to checkout <ArrowRight size={15} />
                </Link>
                <Link to="/cart" className="button drawer-outline-button" onClick={onClose}>
                  View full bag
                </Link>
              </div>
              <button className="cart-continue" type="button" onClick={onClose}>Continue browsing</button>
            </div>
          </>
        ) : (
          <div className="cart-empty">
            <span className="cart-empty-icon"><ShoppingBag size={24} /></span>
            <h3>Your bag is taking a quiet moment.</h3>
            <p>Find a considered piece to make home feel a little more you.</p>
            <Link to="/shop" className="button dark-button" onClick={onClose}>
              Explore the collection <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
