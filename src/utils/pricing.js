export const EXPRESS_THRESHOLD = 1500;
export const EXPRESS_FEE = 85;

export const PROMO_CODES = {
  HAVEN10: { type: 'percent', value: 10, label: '10% off your edit' },
  WELCOME15: { type: 'percent', value: 15, label: '15% welcome privilege' },
  HAVEN50: { type: 'fixed', value: 50, minSubtotal: 300, label: '$50 off orders $300+' }
};

export function priceNumber(price) {
  return Number(String(price).replace(/[^0-9.]/g, '')) || 0;
}

export function formatMoney(amount) {
  const num = Number(amount) || 0;
  return `$${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatDate(value) {
  return value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '';
}

export function formatDateTime(value) {
  return value ? new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '';
}

export function calculateCartPricing(items, promoCode = '', shippingMethod = 'standard') {
  const subtotal = items.reduce((sum, item) => sum + priceNumber(item.price) * item.quantity, 0);
  const normalizedCode = String(promoCode || '').trim().toUpperCase();
  const promo = PROMO_CODES[normalizedCode];

  let discountAmount = 0;
  let appliedPromo = null;
  let promoError = '';

  if (normalizedCode) {
    if (!promo) {
      promoError = 'Promo code not recognized.';
    } else if (promo.minSubtotal && subtotal < promo.minSubtotal) {
      promoError = `${normalizedCode} requires a minimum subtotal of ${formatMoney(promo.minSubtotal)}.`;
    } else if (subtotal > 0) {
      discountAmount = promo.type === 'percent'
        ? Math.round(subtotal * (promo.value / 100) * 100) / 100
        : Math.min(subtotal, promo.value);
      appliedPromo = { code: normalizedCode, label: promo.label };
    }
  }

  const method = shippingMethod === 'express' ? 'express' : 'standard';
  const qualifiesFreeExpress = subtotal >= EXPRESS_THRESHOLD;
  const shippingCost = subtotal === 0 || method === 'standard' || qualifiesFreeExpress ? 0 : EXPRESS_FEE;
  const total = Math.max(0, Math.round((subtotal - discountAmount + shippingCost) * 100) / 100);

  return {
    subtotal,
    discountAmount,
    appliedPromo,
    promoError,
    shippingMethod: method,
    shippingCost,
    qualifiesFreeExpress,
    amountToFreeExpress: Math.max(0, EXPRESS_THRESHOLD - subtotal),
    total
  };
}
