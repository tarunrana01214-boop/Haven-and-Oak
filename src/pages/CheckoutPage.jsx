import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Banknote, Check, CreditCard, Lock, Printer, ShoppingBag, Tag, Truck, X } from 'lucide-react';
import { calculateCartPricing, EXPRESS_FEE, formatDate, formatDateTime, formatMoney, priceNumber } from '../utils/pricing';
import { photos } from '../data/siteData';

export default function CheckoutPage({
  items,
  promoCode,
  onApplyPromo,
  shippingMethod,
  onSelectShipping,
  onClearBag
}) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    region: '',
    postalCode: '',
    country: '',
    notes: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [onlineCardEnabled, setOnlineCardEnabled] = useState(false);
  const [orderStatus, setOrderStatus] = useState('idle');
  const [orderError, setOrderError] = useState('');
  const [orderResult, setOrderResult] = useState(null);
  const [promoInput, setPromoInput] = useState(promoCode || '');
  const [promoFeedback, setPromoFeedback] = useState('');

  const pricing = calculateCartPricing(items, promoCode, shippingMethod);

  useEffect(() => {
    fetch('/api/payment-config')
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((config) => setOnlineCardEnabled(Boolean(config.onlineCard)))
      .catch(() => setOnlineCardEnabled(false));
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handlePromoSubmit(event) {
    event.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoFeedback('Enter a promo code.');
      return;
    }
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
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setOrderStatus('sending');
    setOrderError('');

    const payload = {
      ...formData,
      promoCode: pricing.appliedPromo?.code || '',
      shippingMethod: pricing.shippingMethod,
      items: items.map(({ id, quantity }) => ({ id, quantity }))
    };

    try {
      if (paymentMethod === 'card') {
        const response = await fetch('/api/checkout/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const checkout = await response.json();
        if (!response.ok) throw new Error(checkout.error || 'Could not start secure card checkout.');
        window.location.assign(checkout.url);
        return;
      }

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, paymentMethod: 'cod' })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not place your order.');

      setOrderResult(result);
      setOrderStatus('sent');
      onClearBag();
      onApplyPromo('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setOrderError(error.message || 'Could not submit your order. Please try again.');
      setOrderStatus('error');
    }
  }

  if (orderResult) {
    return (
      <section className="checkout-page wrap">
        <div className="checkout-steps" aria-label="Checkout progress">
          <span className="is-done"><Check size={13} /> Bag</span>
          <span className="is-done"><Check size={13} /> Delivery &amp; Payment</span>
          <span className="is-active">3. Confirmation</span>
        </div>

        <div className="order-confirmed-page">
          <div className="order-confirmed-hero">
            <span className="checkout-result-icon"><Check /></span>
            <span className="eyebrow">ORDER CONFIRMED</span>
            <h1>Thank you, {orderResult.name}.</h1>
            <p>{orderResult.message} We have recorded your order and prepared your delivery schedule.</p>
            <div className="order-ref-pill">
              <span>Order reference <strong>{orderResult.orderId}</strong></span>
              <span>Placed {formatDateTime(orderResult.createdAt)}</span>
            </div>
          </div>

          <div className="order-confirmed-grid">
            <div className="order-confirmed-card">
              <span className="eyebrow">DELIVERY &amp; PAYMENT</span>
              <div className="order-confirmed-details">
                <div>
                  <small>DELIVERING TO</small>
                  <address>
                    <strong>{orderResult.name}</strong><br />
                    {orderResult.address?.line1}{orderResult.address?.line2 && <>, {orderResult.address.line2}</>}<br />
                    {orderResult.address?.city}, {orderResult.address?.region} {orderResult.address?.postalCode}<br />
                    {orderResult.address?.country}
                  </address>
                </div>
                <div>
                  <small>CONTACT</small>
                  <p>{orderResult.email}<br />{orderResult.phone}</p>
                </div>
                <div>
                  <small>PAYMENT</small>
                  <p>{orderResult.paymentMethod === 'card' ? 'Paid by card' : 'Cash on delivery'}</p>
                </div>
                <div>
                  <small>DELIVERY METHOD</small>
                  <p>{orderResult.shippingMethod === 'express' ? 'Express White-Glove (2–3 business days)' : 'Standard Delivery (5–7 business days)'}</p>
                </div>
                {orderResult.notes && (
                  <div>
                    <small>DELIVERY NOTES</small>
                    <p>{orderResult.notes}</p>
                  </div>
                )}
              </div>

              {orderResult.estimatedDeliveryStart && (
                <div className="delivery-estimate">
                  <span>ESTIMATED ARRIVAL</span>
                  <strong>{formatDate(orderResult.estimatedDeliveryStart)} – {formatDate(orderResult.estimatedDeliveryEnd)}</strong>
                  <small>Our delivery team will confirm your arrival window before dispatch.</small>
                </div>
              )}
            </div>

            <div className="order-confirmed-card">
              <span className="eyebrow">ITEMS ORDERED</span>
              <div className="confirmed-items-list">
                {orderResult.items?.map((item) => (
                  <div className="confirmed-item-row" key={item.id}>
                    <div>
                      <strong>{item.name}</strong>
                      <small>Qty {item.quantity} × {formatMoney(item.price)}</small>
                    </div>
                    <span>{formatMoney(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="summary-lines">
                <div><span>Subtotal</span><span>{formatMoney(orderResult.subtotal)}</span></div>
                {Number(orderResult.discountAmount) > 0 && (
                  <div className="summary-discount">
                    <span>Discount {orderResult.discountCode ? `(${orderResult.discountCode})` : ''}</span>
                    <span>-{formatMoney(orderResult.discountAmount)}</span>
                  </div>
                )}
                <div>
                  <span>Delivery</span>
                  <span>{Number(orderResult.shippingCost) > 0 ? formatMoney(orderResult.shippingCost) : 'Complimentary'}</span>
                </div>
                <div className="summary-total">
                  <span>Total</span>
                  <strong>{formatMoney(orderResult.total ?? orderResult.subtotal)}</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="order-confirmed-actions">
            <Link to="/shop" className="button dark-button">Continue shopping <ArrowRight size={15} /></Link>
            <button type="button" className="admin-icon-button" onClick={() => window.print()}><Printer size={15} /> Print receipt</button>
            <Link to="/" className="text-link"><ArrowLeft size={14} /> Return home</Link>
          </div>
        </div>
      </section>
    );
  }

  if (!items.length) {
    return (
      <section className="checkout-page wrap">
        <div className="cart-page-empty">
          <span className="cart-empty-icon"><ShoppingBag size={26} /></span>
          <span className="eyebrow">HAVEN & OAK / CHECKOUT</span>
          <h2>Your bag is empty.</h2>
          <p>Add at least one piece to your bag before proceeding to checkout.</p>
          <div className="cart-empty-actions">
            <Link to="/shop" className="button dark-button">Explore the collection <ArrowRight size={15} /></Link>
            <Link to="/cart" className="text-link">Return to bag <ArrowRight size={14} /></Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-page wrap">
      <div className="checkout-steps" aria-label="Checkout progress">
        <Link to="/cart" className="is-done"><Check size={13} /> Bag</Link>
        <span className="is-active">2. Delivery &amp; Payment</span>
        <span>3. Confirmation</span>
      </div>

      <div className="checkout-header">
        <div>
          <span className="eyebrow">HAVEN & OAK / CHECKOUT</span>
          <h1>Complete your order</h1>
        </div>
        <Link to="/cart" className="text-link"><ArrowLeft size={14} /> Edit bag</Link>
      </div>

      <div className="checkout-layout">
        <form className="checkout-form-column" onSubmit={handleSubmit}>
          <section className="checkout-section-box">
            <div className="checkout-section-title">
              <span>01</span>
              <div>
                <h2>Contact information</h2>
                <p>We will use these details for your order confirmation and delivery updates.</p>
              </div>
            </div>
            <div className="checkout-fields">
              <label className="checkout-wide">
                Full name *
                <input name="name" value={formData.name} onChange={updateField} autoComplete="name" minLength="2" required placeholder="Your full name" />
              </label>
              <label>
                Email address *
                <input name="email" type="email" value={formData.email} onChange={updateField} autoComplete="email" required placeholder="you@example.com" />
              </label>
              <label>
                Phone number *
                <input name="phone" type="tel" value={formData.phone} onChange={updateField} autoComplete="tel" minLength="7" required placeholder="Phone number" />
              </label>
            </div>
          </section>

          <section className="checkout-section-box">
            <div className="checkout-section-title">
              <span>02</span>
              <div>
                <h2>Delivery address</h2>
                <p>Where should our carrier deliver your pieces?</p>
              </div>
            </div>
            <div className="checkout-fields">
              <label className="checkout-wide">
                Address line 1 *
                <input name="addressLine1" value={formData.addressLine1} onChange={updateField} autoComplete="address-line1" required placeholder="House number and street" />
              </label>
              <label className="checkout-wide">
                Address line 2 <span>(optional)</span>
                <input name="addressLine2" value={formData.addressLine2} onChange={updateField} autoComplete="address-line2" placeholder="Apartment, suite, floor, etc." />
              </label>
              <label>
                City *
                <input name="city" value={formData.city} onChange={updateField} autoComplete="address-level2" required placeholder="City" />
              </label>
              <label>
                State / Province *
                <input name="region" value={formData.region} onChange={updateField} autoComplete="address-level1" required placeholder="State or province" />
              </label>
              <label>
                Postal code *
                <input name="postalCode" value={formData.postalCode} onChange={updateField} autoComplete="postal-code" required placeholder="Postal code" />
              </label>
              <label>
                Country *
                <input name="country" value={formData.country} onChange={updateField} autoComplete="country-name" required placeholder="Country" />
              </label>
              <label className="checkout-wide">
                Delivery notes <span>(optional)</span>
                <textarea name="notes" value={formData.notes} onChange={updateField} rows="2" maxLength="500" placeholder="Gate code, lift access, or preferred delivery timing" />
              </label>
            </div>
          </section>

          <section className="checkout-section-box">
            <div className="checkout-section-title">
              <span>03</span>
              <div>
                <h2>Delivery speed</h2>
                <p>Select the service that suits your schedule.</p>
              </div>
            </div>
            <fieldset className="shipping-selector">
              <legend className="sr-only">Delivery method</legend>
              <label className={`shipping-option ${pricing.shippingMethod === 'standard' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="shippingMethod"
                  value="standard"
                  checked={pricing.shippingMethod === 'standard'}
                  onChange={() => onSelectShipping('standard')}
                />
                <span>
                  <strong>Standard delivery</strong>
                  <small>Estimated 5–7 business days · Curbside or threshold drop-off</small>
                </span>
                <b>Free</b>
              </label>
              <label className={`shipping-option ${pricing.shippingMethod === 'express' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="shippingMethod"
                  value="express"
                  checked={pricing.shippingMethod === 'express'}
                  onChange={() => onSelectShipping('express')}
                />
                <span>
                  <strong>Express White-Glove delivery</strong>
                  <small>Estimated 2–3 business days · Room-of-choice placement &amp; packaging removal</small>
                </span>
                <b>{pricing.qualifiesFreeExpress ? 'Free' : formatMoney(EXPRESS_FEE)}</b>
              </label>
            </fieldset>
          </section>

          <section className="checkout-section-box">
            <div className="checkout-section-title">
              <span>04</span>
              <div>
                <h2>Payment method</h2>
                <p>Choose how you would like to settle your order.</p>
              </div>
            </div>
            <fieldset className="payment-methods">
              <legend className="sr-only">Payment method</legend>
              <label className={`payment-option ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                <input type="radio" name="paymentMethod" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                <span className="payment-icon"><Banknote size={18} /></span>
                <span>
                  <strong>Cash on delivery</strong>
                  <small>Pay with cash or mobile terminal when your pieces arrive</small>
                </span>
              </label>
              <label className={`payment-option ${paymentMethod === 'card' ? 'selected' : ''} ${!onlineCardEnabled ? 'unavailable' : ''}`}>
                <input type="radio" name="paymentMethod" value="card" checked={paymentMethod === 'card'} disabled={!onlineCardEnabled} onChange={() => setPaymentMethod('card')} />
                <span className="payment-icon"><CreditCard size={18} /></span>
                <span>
                  <strong>Credit or debit card</strong>
                  <small>{onlineCardEnabled ? 'Encrypted checkout powered by Stripe' : 'Online card payment requires Stripe keys in .env'}</small>
                </span>
              </label>
            </fieldset>

            {orderError && <p className="order-error" role="alert">{orderError}</p>}

            <div className="checkout-submit-row">
              <button className="button dark-button" type="submit" disabled={orderStatus === 'sending' || (paymentMethod === 'card' && !onlineCardEnabled)}>
                <Lock size={14} />
                {orderStatus === 'sending'
                  ? (paymentMethod === 'card' ? 'Opening secure checkout...' : 'Confirming your order...')
                  : paymentMethod === 'card'
                    ? `Continue to secure payment · ${formatMoney(pricing.total)}`
                    : `Place order · ${formatMoney(pricing.total)}`}
              </button>
              <Link to="/cart" className="text-link"><ArrowLeft size={14} /> Return to bag</Link>
            </div>
          </section>
        </form>

        <aside className="checkout-summary-column" aria-label="Order summary">
          <div className="cart-summary-card checkout-sticky-summary">
            <div className="checkout-summary-top">
              <h2>Order summary</h2>
              <Link to="/cart">Edit bag</Link>
            </div>

            <div className="checkout-items-preview">
              {items.map((item) => (
                <div className="checkout-preview-item" key={item.id}>
                  <div className="checkout-preview-thumb">
                    <img src={item.image} alt={item.name} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = photos.chair; }} />
                    <span>{item.quantity}</span>
                  </div>
                  <div>
                    <strong>{item.name}</strong>
                    <small>{item.material}</small>
                  </div>
                  <b>{formatMoney(priceNumber(item.price) * item.quantity)}</b>
                </div>
              ))}
            </div>

            <div className="promo-box">
              <label htmlFor="checkout-promo-input">PROMO CODE</label>
              {pricing.appliedPromo ? (
                <div className="promo-applied-chip">
                  <div>
                    <Tag size={14} />
                    <span><strong>{pricing.appliedPromo.code}</strong> — {pricing.appliedPromo.label}</span>
                  </div>
                  <button type="button" aria-label="Remove promo code" onClick={() => { onApplyPromo(''); setPromoInput(''); setPromoFeedback(''); }}>
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <form className="promo-form" onSubmit={handlePromoSubmit}>
                  <input
                    id="checkout-promo-input"
                    value={promoInput}
                    onChange={(event) => setPromoInput(event.target.value)}
                    placeholder="Try HAVEN10 or HAVEN50"
                  />
                  <button type="submit">Apply</button>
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
                <span>Total</span>
                <strong>{formatMoney(pricing.total)}</strong>
              </div>
            </div>

            <div className="checkout-eta-box">
              <Truck size={16} />
              <div>
                <strong>{pricing.shippingMethod === 'express' ? '2–3 business days' : '5–7 business days'}</strong>
                <small>Estimated arrival once your order is confirmed.</small>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
