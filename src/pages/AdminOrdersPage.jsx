import { useMemo, useState } from 'react';
import { ArrowRight, LockKeyhole, LogOut, MapPin, RefreshCw } from 'lucide-react';

const money = (amount) => `$${Number(amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const dateTime = (value) => value ? new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'Date unavailable';
const dateOnly = (value) => value ? new Date(value).toLocaleDateString(undefined, { dateStyle: 'medium' }) : 'Not estimated';

export default function AdminOrdersPage() {
  const [accessKey, setAccessKey] = useState('');
  const [orders, setOrders] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [updatingOrder, setUpdatingOrder] = useState('');
  const filteredOrders = useMemo(() => (orders || []).filter((order) => filter === 'all' || order.paymentStatus === filter), [orders, filter]);
  const paidTotal = (orders || []).filter((order) => order.paymentStatus === 'paid' || order.paymentStatus === 'cash_on_delivery').reduce((sum, order) => sum + Number(order.total ?? order.subtotal ?? 0), 0);

  async function loadOrders(event) {
    event?.preventDefault();
    setStatus('loading');
    setError('');
    try {
      const response = await fetch('/api/admin/orders', { headers: { Authorization: `Bearer ${accessKey}` } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load orders.');
      setOrders(Array.isArray(data) ? data : []);
      setStatus('loaded');
    } catch (requestError) {
      if (orders === null) setOrders(null);
      setStatus('error');
      setError(requestError.message || 'Could not load orders.');
    }

  }

  async function updateFulfillment(orderId, fulfillmentStatus) {
    setUpdatingOrder(orderId);
    setError('');
    try {
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${accessKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ fulfillmentStatus })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not update order.');
      setOrders((current) => current.map((order) => order.orderId === orderId ? { ...order, fulfillmentStatus: data.fulfillmentStatus, fulfillmentUpdatedAt: data.fulfillmentUpdatedAt } : order));
    } catch (requestError) {
      setError(requestError.message || 'Could not update order.');
    } finally {
      setUpdatingOrder('');
    }
  }

  if (orders === null) return <section className="admin-login wrap"><div className="admin-login-card"><span className="admin-lock"><LockKeyhole size={22}/></span><span className="eyebrow">HAVEN & OAK / PRIVATE</span><h1>Order dashboard</h1><p>Enter the admin access key to view customer orders and delivery details.</p><form onSubmit={loadOrders}><label>Admin access key<input type="password" value={accessKey} onChange={(event) => setAccessKey(event.target.value)} autoComplete="current-password" required placeholder="Enter your access key"/></label>{error && <p className="admin-error" role="alert">{error}</p>}<button className="button dark-button" type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Checking access...' : 'Open order dashboard'} <ArrowRight size={14}/></button></form></div></section>;

  return <section className="admin-orders wrap">
    <div className="admin-orders-heading"><div><span className="eyebrow">HAVEN & OAK / PRIVATE</span><h1>Orders</h1><p>Customer orders and delivery information, in one place.</p></div><div className="admin-actions"><button className="admin-icon-button" onClick={() => loadOrders()} disabled={status === 'loading'}><RefreshCw size={16}/> Refresh</button><button className="admin-icon-button" onClick={() => { setOrders(null); setAccessKey(''); setError(''); }}><LogOut size={16}/> Sign out</button></div></div>
    {error && <p className="admin-error" role="alert">{error}</p>}
    <div className="admin-stats"><article><span>ALL ORDERS</span><strong>{orders.length}</strong></article><article><span>COD ORDERS</span><strong>{orders.filter((order) => order.paymentMethod === 'cod').length}</strong></article><article><span>PAID / COD VALUE</span><strong>{money(paidTotal)}</strong></article></div>
    <div className="admin-list-heading"><h2>Order activity</h2><label>Show <select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">All orders</option><option value="cash_on_delivery">Cash on delivery</option><option value="pending">Payment pending</option><option value="paid">Paid</option><option value="failed">Payment failed</option></select></label></div>
    {filteredOrders.length ? <div className="admin-order-list">{filteredOrders.map((order) => <article className="admin-order-card" key={order.orderId}>
      <header><div><span className="eyebrow">ORDER {order.orderId}</span><h3>{order.name || 'Customer'}</h3></div><div className="admin-order-date"><span>Placed {dateTime(order.createdAt)}</span><strong className={`order-status status-${order.paymentStatus || 'unknown'}`}>{String(order.paymentStatus || 'unknown').replaceAll('_', ' ')}</strong><span className="admin-delivery-date">Estimated arrival · {dateOnly(order.estimatedDeliveryStart)} – {dateOnly(order.estimatedDeliveryEnd)}</span></div></header>
      <div className="admin-customer-grid"><div><span className="admin-field-title">CONTACT</span><a href={`mailto:${order.email}`}>{order.email || 'No email provided'}</a><a href={order.phone ? `tel:${order.phone}` : undefined}>{order.phone || 'No phone provided'}</a></div><div><span className="admin-field-title">DELIVERY ADDRESS</span><address>{order.address ? <>{order.address.line1}{order.address.line2 && <>, {order.address.line2}</>}<br/>{order.address.city}, {order.address.region} {order.address.postalCode}<br/>{order.address.country}</> : 'Address not recorded on this older order.'}</address></div></div>
      <div className="admin-order-items">{order.items?.map((item) => <div key={item.id}><span>{item.name} <small>× {item.quantity}</small></span><strong>{money(item.price * item.quantity)}</strong></div>)}{Number(order.discountAmount) > 0 && <div className="admin-order-discount"><span>Promo {order.discountCode ? `(${order.discountCode})` : ''}</span><strong>-{money(order.discountAmount)}</strong></div>}{Number(order.shippingCost) > 0 && <div><span>Express delivery</span><strong>{money(order.shippingCost)}</strong></div>}</div>{order.notes && <p className="admin-order-notes">Note: {order.notes}</p>}<div className="admin-order-status-control"><label>Fulfillment status <select value={order.fulfillmentStatus || 'confirmed'} disabled={updatingOrder === order.orderId} onChange={(event) => updateFulfillment(order.orderId, event.target.value)}><option value="confirmed">Confirmed</option><option value="processing">Processing</option><option value="dispatched">Dispatched</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option></select></label>{updatingOrder === order.orderId && <small>Updating...</small>}</div><footer><span><MapPin size={14}/> {order.paymentMethod === 'card' ? 'Card payment' : 'Cash on delivery'} · {order.shippingMethod === 'express' ? 'Express White-Glove' : 'Standard delivery'}</span><strong>Total {money(order.total ?? order.subtotal)}</strong></footer>
    </article>)}</div> : <div className="admin-empty"><span className="eyebrow">NOTHING TO SHOW</span><h3>{orders.length ? 'No orders match this filter.' : 'No orders have been placed yet.'}</h3><p>New orders will appear here after checkout.</p></div>}
  </section>;
}
