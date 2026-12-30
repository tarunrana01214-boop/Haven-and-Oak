import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bookmark, Check, Minus, Plus, ShieldCheck, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react';
import { calculateCartPricing, EXPRESS_THRESHOLD, formatMoney, priceNumber } from '../utils/pricing';
import { photos } from '../data/siteData';

export default function CartPage({
  items,
  savedItems = [],
  onQuantity,
  onRemove,
  onClear,
  onMoveToSaved,
  onMoveToBag,
  promoCode,
  onApplyPromo,
  shippingMethod,
  onSelectShipping
}) {
  const [promoInput, setPromoInput] = useState(promoCode || '');
  const [promoFeedback, setPromoFeedback] = useState('');
  const [checkingPromo, setCheckingPromo] = useState(false);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const pricing = calculateCartPricing(items, promoCode, shippingMethod);
  const bagIds = new Set(items.map((item) => item.id));
  const savedNotInBag = savedItems.filter((item) => !bagIds.has(item.id));
  const progressPct = Math.min(100, Math.round((pricing.subtotal / EXPRESS_THRESHOLD) * 100));

  async function handlePromoSubmit(event) {
    event.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoFeedback('Enter a promo code to apply.');
      return;
    }
    setCheckingPromo(true);
    setPromoFeedback('');
    try {
      const response = await fetch('/api/promo/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal: pricing.subtotal })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not apply promo code.');
      onApplyPromo(data.code);
      setPromoInput(data.code);
    } catch (error) {
      const localCheck = calculateCartPricing(items, code, shippingMethod);
      if (localCheck.appliedPromo) {
        onApplyPromo(localCheck.appliedPromo.code);
        setPromoInput(localCheck.appliedPromo.code);
      } else {
        setPromoFeedback(error.message || localCheck.promoError || 'Promo code not recognized.');
      }
    } finally {
      setCheckingPromo(false);
    }
  }

  function clearPromo() {
    onApplyPromo('');
    setPromoInput('');
    setPromoFeedback('');
  }

  return (
    <section className="cart-page wrap">
      <div className="cart-page-header">
        <div>
          <span className="eyebrow">YOUR HAVEN & OAK BAG</span>
          <h1>Shopping bag {itemCount > 0 && <span>({itemCount})</span>}</h1>
        </div>
        <Link to="/shop" className="text-link"><ArrowLeft size={14} /> Continue shopping</Link>
      </div>

      {items.length ? (
        <div className="cart-page-layout">
          <div className="cart-items-panel">
            <div className="shipping-progress-banner">
              <div className="shipping-progress-copy">
                <Truck size={16} />
                <span>
                  {pricing.qualifiesFreeExpress
                    ? 'You unlocked complimentary Express White-Glove delivery.'
                    : `Standard delivery is complimentary. Add ${formatMoney(pricing.amountToFreeExpress)} more for free Express White-Glove delivery.`}
                </span>
              </div>
              <div className="shipping-progress-track" aria-hidden="true">
                <span style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            <div className="cart-page-list">
              {items.map((item) => {
                const unitPrice = priceNumber(item.price);
                return (
                  <article className="cart-page-item" key={item.id}>
                    <Link to={`/shop/${item.id}`} className="cart-page-thumb">
                      <img
                        src={item.image}
                        alt={`${item.name} - Haven & Oak ${item.type || item.category || 'piece'}`}
                        width="124"
                        height="146"
                        loading="lazy" decoding="async"
                        onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = photos.chair; }}
                      />
                    </Link>
                    <div className="cart-page-item-body">
                      <div className="cart-page-item-top">
                        <div>
                          <span className="eyebrow">{item.type || item.category}</span>
                          <h2><Link to={`/shop/${item.id}`}>{item.name}</Link></h2>
                          <p>{item.material}</p>
                        </div>
                        <div className="cart-page-item-price">
                          <strong>{formatMoney(unitPrice * item.quantity)}</strong>
                          {item.quantity > 1 && <small>{formatMoney(unitPrice)} each</small>}
                        </div>
                      </div>

                      <div className="cart-page-item-controls">
                        <div className="quantity-control">
                          <button type="button" aria-label={`Decrease ${item.name} quantity`} onClick={() => onQuantity(item.id, item.quantity - 1)}>
                            <Minus size={13} />
                          </button>
                          <span>{item.quantity}</span>
                          <button type="button" aria-label={`Increase ${item.name} quantity`} onClick={() => onQuantity(item.id, item.quantity + 1)}>
                            <Plus size={13} />
                          </button>
                        </div>

                        <div className="cart-page-item-links">
                          {onMoveToSaved && (
                            <button type="button" className="cart-secondary-action" onClick={() => onMoveToSaved(item)}>
                              <Bookmark size={13} /> Save for later
                            </button>
                          )}
                          <button type="button" className="remove-item" onClick={() => onRemove(item.id)}>
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="cart-page-footer-bar">
              <button type="button" className="clear-bag-button" onClick={onClear}>
                <Trash2 size={14} /> Clear bag
              </button>
              <Link to="/shop" className="text-link">Add more pieces <ArrowRight size={14} /></Link>
            </div>
          </div>

          <aside className="cart-summary-card" aria-label="Order summary">
            <h2>Order summary</h2>

            <fieldset className="shipping-selector">
              <legend>DELIVERY OPTION</legend>
              <label className={`shipping-option ${pricing.shippingMethod === 'standard' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="cartShipping"
                  value="standard"
                  checked={pricing.shippingMethod === 'standard'}
                  onChange={() => onSelectShipping('standard')}
                />
                <span>
                  <strong>Standard delivery</strong>
                  <small>5–7 business days</small>
                </span>
                <b>Free</b>
              </label>
              <label className={`shipping-option ${pricing.shippingMethod === 'express' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="cartShipping"
                  value="express"
                  checked={pricing.shippingMethod === 'express'}
                  onChange={() => onSelectShipping('express')}
                />
                <span>
                  <strong>Express White-Glove</strong>
                  <small>2–3 business days · Room placement</small>
                </span>
                <b>{pricing.qualifiesFreeExpress ? 'Free' : formatMoney(85)}</b>
              </label>
            </fieldset>

            <div className="promo-box">
              <label htmlFor="cart-promo-input">PROMO CODE</label>
              {pricing.appliedPromo ? (
                <div className="promo-applied-chip">
                  <div>
                    <Tag size={14} />
                    <span><strong>{pricing.appliedPromo.code}</strong> — {pricing.appliedPromo.label}</span>
                  </div>
                  <button type="button" aria-label="Remove promo code" onClick={clearPromo}>
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <form className="promo-form" onSubmit={handlePromoSubmit}>
                  <input
                    id="cart-promo-input"
                    value={promoInput}
                    onChange={(event) => setPromoInput(event.target.value)}
                    placeholder="Try HAVEN10 or HAVEN50"
                  />
                  <button type="submit" disabled={checkingPromo}>
                    {checkingPromo ? 'Checking...' : 'Apply'}
                  </button>
                </form>
              )}
              {(promoFeedback || (!pricing.appliedPromo && pricing.promoError)) && (
                <p className="promo-error" role="alert">{promoFeedback || pricing.promoError}</p>
              )}
            </div>

            <div className="summary-lines">
              <div><span>Subtotal</span><span>{formatMoney(pricing.subtotal)}</span></div>
              {pricing.discountAmount > 0 && (
                <div className="summary-discount">
                  <span>Discount ({pricing.appliedPromo.code})</span>
                  <span>-{formatMoney(pricing.discountAmount)}</span>
                </div>
              )}
              <div>
                <span>Delivery ({pricing.shippingMethod === 'express' ? 'Express' : 'Standard'})</span>
                <span>{pricing.shippingCost === 0 ? 'Complimentary' : formatMoney(pricing.shippingCost)}</span>
              </div>
              <div className="summary-total">
                <span>Estimated total</span>
                <strong>{formatMoney(pricing.total)}</strong>
              </div>
            </div>

            <Link to="/checkout" className="button dark-button cart-checkout-btn">
              Proceed to checkout <ArrowRight size={15} />
            </Link>

            <div className="cart-trust-notes">
              <span><Check size={14} /> 30-day home trial &amp; easy returns</span>
              <span><ShieldCheck size={14} /> Secure checkout · COD &amp; card options</span>
            </div>
          </aside>
        </div>
      ) : (
        <div className="cart-page-empty">
          <span className="cart-empty-icon"><ShoppingBag size={26} /></span>
          <span className="eyebrow">NOTHING IN YOUR BAG YET</span>
          <h2>Your shopping bag is empty.</h2>
          <p>Explore our collection of natural oak, stone, and linen pieces to find something that feels at home.</p>
          <div className="cart-empty-actions">
            <Link to="/shop" className="button dark-button">Explore the collection <ArrowRight size={15} /></Link>
            {savedItems.length > 0 && (
              <Link to="/saved" className="text-link">View {savedItems.length} saved {savedItems.length === 1 ? 'piece' : 'pieces'} <ArrowRight size={14} /></Link>
            )}
          </div>
        </div>
      )}

      {savedNotInBag.length > 0 && (
        <section className="cart-saved-shelf">
          <div className="cart-saved-header">
            <div>
              <span className="eyebrow">SAVED FOR LATER</span>
              <h2>Pieces you have set aside</h2>
            </div>
            <Link to="/saved" className="text-link">View all saved <ArrowRight size={14} /></Link>
          </div>
          <div className="cart-saved-grid">
            {savedNotInBag.slice(0, 4).map((product) => (
              <article className="cart-saved-card" key={product.id}>
                <Link to={`/shop/${product.id}`}>
                  <img
                    src={product.image}
                    alt={`${product.name} - Haven & Oak saved piece`}
                    width="300"
                    height="185"
                    loading="lazy" decoding="async"
                    onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = photos.chair; }}
                  />
                </Link>
                <div>
                  <span className="eyebrow">{product.type || product.category}</span>
                  <h3><Link to={`/shop/${product.id}`}>{product.name}</Link></h3>
                  <p>{formatMoney(priceNumber(product.price))}</p>
                  <button type="button" className="add-link" onClick={() => onMoveToBag(product)}>
                    Move to bag <ArrowRight size={13} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </section>
  );
}
