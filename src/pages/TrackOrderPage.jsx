import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, PackageCheck, Search, Truck } from 'lucide-react';
import { formatDate, formatDateTime, formatMoney } from '../utils/pricing';

const statuses = ['confirmed', 'processing', 'dispatched', 'delivered'];
const labels = { confirmed: 'Order confirmed', processing: 'Preparing your pieces', dispatched: 'Out for delivery', delivered: 'Delivered' };

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);

  async function lookup(event) {
    event.preventDefault();
    setStatus('loading');
    setError('');
    setOrder(null);
    try {
      const response = await fetch('/api/orders/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, email })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not find your order.');
      setOrder(data);
      setStatus('loaded');
    } catch (requestError) {
      setError(requestError.message || 'Could not find your order.');
      setStatus('error');
    }
  }

  const activeStatus = order?.fulfillmentStatus === 'cancelled' ? 'cancelled' : order?.fulfillmentStatus || 'confirmed';
  const activeIndex = statuses.indexOf(activeStatus);

  return (
    <section className="track-order-page wrap">
      <div className="track-order-heading">
        <span className="eyebrow">HAVEN & OAK / CUSTOMER CARE</span>
        <h1>Track your order</h1>
        <p>Enter the order reference from your confirmation and the email address used at checkout.</p>
      </div>

      <form className="track-order-form" onSubmit={lookup}>
        <label>Order reference<input value={orderId} onChange={(event) => setOrderId(event.target.value)} placeholder="F-1004" required /></label>
        <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></label>
        <button className="button dark-button" type="submit" disabled={status === 'loading'}><Search size={15} /> {status === 'loading' ? 'Finding order...' : 'Find my order'}</button>
      </form>
      {error && <p className="track-order-error" role="alert">{error}</p>}

      {order && (
        <div className="track-order-result">
          <div className="track-order-result-head">
            <div><span className="eyebrow">ORDER {order.orderId}</span><h2>{activeStatus === 'cancelled' ? 'This order has been cancelled.' : labels[activeStatus]}</h2><p>Placed {formatDateTime(order.createdAt)}</p></div>
            <span className={`track-status-pill status-${activeStatus}`}>{activeStatus}</span>
          </div>

          {activeStatus !== 'cancelled' && (
            <div className="track-timeline">
              {statuses.map((item, index) => (
                <div className={index <= activeIndex ? 'is-active' : ''} key={item}>
                  <span>{index < activeIndex ? <Check size={15} /> : index === activeIndex ? <PackageCheck size={15} /> : <Truck size={15} />}</span>
                  <strong>{labels[item]}</strong>
                </div>
              ))}
            </div>
          )}

          <div className="track-order-grid">
            <div className="track-order-card">
              <span className="eyebrow">DELIVERY</span>
              <h3>{order.shippingMethod === 'express' ? 'Express White-Glove' : 'Standard delivery'}</h3>
              <p>{order.address ? `${order.address.city}, ${order.address.region} ${order.address.postalCode}, ${order.address.country}` : 'Delivery address recorded.'}</p>
              {order.estimatedDeliveryStart && <strong>{formatDate(order.estimatedDeliveryStart)} – {formatDate(order.estimatedDeliveryEnd)}</strong>}
            </div>
            <div className="track-order-card">
              <span className="eyebrow">PAYMENT</span>
              <h3>{order.paymentMethod === 'card' ? 'Card payment' : 'Cash on delivery'}</h3>
              <p>{order.paymentStatus === 'paid' ? 'Payment confirmed' : order.paymentStatus === 'cash_on_delivery' ? 'Pay when your order arrives' : 'Payment status pending'}</p>
              <strong>{formatMoney(order.total)}</strong>
            </div>
          </div>

          <div className="track-order-items">
            {order.items?.map((item) => <div key={item.id}><span>{item.name} <small>× {item.quantity}</small></span><strong>{formatMoney(item.price * item.quantity)}</strong></div>)}
          </div>
          <div className="track-order-actions"><Link to="/contact" className="text-link">Need help with this order? <ArrowRight size={14} /></Link><Link to="/shop" className="button dark-button">Continue shopping <ArrowRight size={14} /></Link></div>
        </div>
      )}
    </section>
  );
}
