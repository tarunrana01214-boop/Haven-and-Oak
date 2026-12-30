import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { formatDate, formatDateTime, formatMoney } from '../utils/pricing';

export default function CheckoutResultPage({ cancelled = false, onPaymentConfirmed }) {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [status, setStatus] = useState(cancelled ? 'cancelled' : 'checking');
  const [order, setOrder] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (cancelled) return;
    if (!sessionId) { setStatus('error'); setMessage('We could not find a payment session for this order.'); return; }
    const controller = new AbortController();
    fetch(`/api/checkout/session/${encodeURIComponent(sessionId)}`, { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'We could not verify your payment.');
        return result;
      })
      .then((result) => {
        setOrder(result);
        if (result.paymentStatus === 'paid') {
          setStatus('paid');
          onPaymentConfirmed();
        } else {
          setStatus('pending');
        }
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setStatus('error');
          setMessage(error.message);
        }
      });
    return () => controller.abort();
  }, [cancelled, sessionId, onPaymentConfirmed]);

  return (
    <section className={`checkout-result wrap ${status}`}>
      <div className="checkout-result-card">
        <span className="checkout-result-icon">
          {status === 'paid' ? <Check /> : status === 'cancelled' || status === 'error' ? <X /> : <span className="checkout-spinner" />}
        </span>
        <span className="eyebrow">HAVEN & OAK / CHECKOUT</span>
        <h1>
          {status === 'paid'
            ? 'Your home edit is on its way.'
            : status === 'cancelled'
              ? 'Payment cancelled.'
              : status === 'pending'
                ? 'Payment is still processing.'
                : status === 'error'
                  ? 'We could not confirm payment.'
                  : 'Confirming your payment...'}
        </h1>
        <p>
          {status === 'paid'
            ? `Thank you${order?.customerName ? `, ${order.customerName}` : ''}. Your payment is confirmed.`
            : status === 'cancelled'
              ? "Nothing was charged. Your bag is still here whenever you're ready."
              : status === 'pending'
                ? 'Your payment provider is still processing this payment. Please check again in a moment.'
                : status === 'error'
                  ? message
                  : 'Please wait while we securely check the payment status.'}
        </p>

        {order?.orderId && <small>Order reference {order.orderId}</small>}

        {status === 'paid' && order?.address && (
          <div className="order-receipt-details checkout-receipt">
            <span>ORDERED</span>
            <p>{formatDateTime(order.createdAt)}</p>
            <span>DELIVERING TO</span>
            <address>
              {order.address.line1}{order.address.line2 && <>, {order.address.line2}</>}<br />
              {order.address.city}, {order.address.region} {order.address.postalCode}<br />
              {order.address.country}
            </address>
            {order.total !== undefined && (
              <>
                <span style={{ marginTop: '12px' }}>TOTAL PAID</span>
                <p style={{ marginBottom: 0 }}><strong>{formatMoney(order.total)}</strong></p>
              </>
            )}
          </div>
        )}

        {order?.estimatedDeliveryStart && (
          <div className="delivery-estimate">
            <span>ESTIMATED ARRIVAL</span>
            <strong>{formatDate(order.estimatedDeliveryStart)} – {formatDate(order.estimatedDeliveryEnd)}</strong>
            <small>Carrier timing may vary.</small>
          </div>
        )}

        {status === 'error' && (
          <p className="checkout-error-note">
            If you completed payment, contact the Haven & Oak team with your checkout reference before placing another order.
          </p>
        )}

        <div className="checkout-result-actions">
          <Link className="button dark-button" to={status === 'cancelled' ? '/cart' : '/shop'}>
            {status === 'cancelled' ? 'Return to bag' : 'Continue shopping'} <ArrowRight size={14} />
          </Link>
          <Link className="text-link" to="/"><ArrowLeft size={14} /> Return home</Link>
        </div>
      </div>
    </section>
  );
}
