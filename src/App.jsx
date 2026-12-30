import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { ArrowRight, ShoppingBag, X } from 'lucide-react';
import Header from './components/Header';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import SharedPageSections from './components/SharedPageSections';
import SeoManager from './components/SeoManager';
import Chatbot from './components/Chatbot';

const HomePage = lazy(() => import('./pages/HomePage'));
const ShopPage = lazy(() => import('./pages/ShopPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const RoomsPage = lazy(() => import('./pages/RoomsPage'));
const CollectionsPage = lazy(() => import('./pages/CollectionsPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const JournalPage = lazy(() => import('./pages/JournalPage'));
const JournalArticlePage = lazy(() => import('./pages/JournalArticlePage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const CheckoutResultPage = lazy(() => import('./pages/CheckoutResultPage'));
const AdminOrdersPage = lazy(() => import('./pages/AdminOrdersPage'));
const TrackOrderPage = lazy(() => import('./pages/TrackOrderPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const SavedPiecesPage = lazy(() => import('./pages/SavedPiecesPage'));

function persistLocal(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    console.warn(`Could not persist ${key} in local storage.`, error);
  }
}

export default function App() {
  const location = useLocation();
  const toastTimerRef = useRef(null);

  const [bagItems, setBagItems] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('forma-bag') || '[]');
      return Array.isArray(stored) ? stored : [];
    } catch { return []; }
  });
  const [bagOpen, setBagOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [savedItems, setSavedItems] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('forma-saved') || '[]');
      return Array.isArray(stored) ? stored : [];
    } catch { return []; }
  });
  const [promoCode, setPromoCode] = useState(() => {
    try { return localStorage.getItem('forma-promo') || ''; } catch { return ''; }
  });
  const [shippingMethod, setShippingMethod] = useState(() => {
    try { return localStorage.getItem('forma-shipping') || 'standard'; } catch { return 'standard'; }
  });

  useEffect(() => { persistLocal('forma-bag', JSON.stringify(bagItems)); }, [bagItems]);
  useEffect(() => { persistLocal('forma-saved', JSON.stringify(savedItems)); }, [savedItems]);
  useEffect(() => { persistLocal('forma-promo', promoCode); }, [promoCode]);
  useEffect(() => { persistLocal('forma-shipping', shippingMethod); }, [shippingMethod]);
  useEffect(() => {
    const stateTarget = location.state?.scrollTo;
    const hashTarget = location.hash ? decodeURIComponent(location.hash.slice(1)) : '';
    const targetId = stateTarget || hashTarget;
    if (targetId) {
      const timer = window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [location.pathname, location.search, location.hash, location.state]);
  useEffect(() => {
    const main = document.getElementById('main-content');
    if (!main) return undefined;

    const selectors = [
      ':scope > *',
      'section',
      'article',
      'form',
      'table',
      '.room-feature',
      '.detail-layout',
      '.cart-layout',
      '.checkout-layout',
      '.contact-layout',
      '.admin-orders-wrap',
    ];
    const nodes = [...new Set(selectors.flatMap((selector) => [...main.querySelectorAll(selector)]))];

    if (!('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('reveal-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });

    nodes.forEach((node, index) => {
      node.style.setProperty('--reveal-delay', `${(index % 6) * 65}ms`);
      node.classList.add('reveal-ready');
      observer.observe(node);
    });

    return () => observer.disconnect();
  }, [location.pathname, location.search]);

  function showToast(message) {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 3500);
  }

  function addToBag(product, quantity = 1) {
    const qty = Math.max(1, Number(quantity) || 1);
    const normalized = { ...product, type: product.type || product.category };
    setBagItems((current) => {
      const exists = current.some((item) => item.id === normalized.id);
      return exists
        ? current.map((item) => item.id === normalized.id ? { ...item, quantity: Math.min(99, item.quantity + qty) } : item)
        : [...current, { ...normalized, quantity: Math.min(99, qty) }];
    });
    showToast(`${normalized.name}${qty > 1 ? ` (×${qty})` : ''} added to your bag`);
  }

  function changeQuantity(id, quantity) {
    setBagItems((current) => quantity < 1
      ? current.filter((item) => item.id !== id)
      : current.map((item) => item.id === id ? { ...item, quantity: Math.min(99, quantity) } : item)
    );
  }

  function toggleSaved(product) {
    setSavedItems((current) => current.some((item) => item.id === product.id)
      ? current.filter((item) => item.id !== product.id)
      : [...current, product]
    );
  }

  function moveToSaved(product) {
    setSavedItems((current) => current.some((item) => item.id === product.id) ? current : [...current, product]);
    setBagItems((current) => current.filter((item) => item.id !== product.id));
    showToast(`${product.name} saved for later`);
  }

  function moveToBag(product) {
    addToBag(product, 1);
    setSavedItems((current) => current.filter((item) => item.id !== product.id));
  }

  const clearBag = useCallback(() => setBagItems([]), []);
  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  const showSharedSections = !location.pathname.startsWith('/checkout') && !location.pathname.startsWith('/cart') && !location.pathname.startsWith('/admin') && !location.pathname.startsWith('/track-order') && location.pathname !== '/contact';

  return (
    <div id="top">
      <SeoManager />
      <Header count={bagCount} savedCount={savedItems.length} onOpenBag={() => setBagOpen(true)} />
      <main id="main-content" className="page-content" key={`${location.pathname}${location.search}`}>
        <Suspense fallback={<div className="route-loading" aria-label="Loading page"><span /></div>}>
        <Routes>
          <Route path="/" element={<HomePage onAdd={addToBag} />} />
          <Route path="/shop" element={<ShopPage onAdd={addToBag} onToggleSave={toggleSaved} savedItems={savedItems} />} />
          <Route path="/shop/:id" element={<ProductDetailPage onAdd={addToBag} onToggleSave={toggleSaved} savedItems={savedItems} />} />
          <Route path="/saved" element={<SavedPiecesPage items={savedItems} onAdd={addToBag} onToggleSave={toggleSaved} />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/collections" element={<CollectionsPage onAdd={addToBag} onToggleSave={toggleSaved} savedItems={savedItems} />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/journal/:slug" element={<JournalArticlePage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route
            path="/cart"
            element={
              <CartPage
                items={bagItems}
                savedItems={savedItems}
                onQuantity={changeQuantity}
                onRemove={(id) => changeQuantity(id, 0)}
                onClear={clearBag}
                onMoveToSaved={moveToSaved}
                onMoveToBag={moveToBag}
                promoCode={promoCode}
                onApplyPromo={setPromoCode}
                shippingMethod={shippingMethod}
                onSelectShipping={setShippingMethod}
              />
            }
          />
          <Route
            path="/checkout"
            element={
              <CheckoutPage
                items={bagItems}
                promoCode={promoCode}
                onApplyPromo={setPromoCode}
                shippingMethod={shippingMethod}
                onSelectShipping={setShippingMethod}
                onClearBag={clearBag}
              />
            }
          />
          <Route path="/checkout/success" element={<CheckoutResultPage onPaymentConfirmed={clearBag} />} />
          <Route path="/checkout/cancel" element={<CheckoutResultPage cancelled />} />
          <Route path="/admin/orders" element={<AdminOrdersPage />} />
          <Route path="/track-order" element={<TrackOrderPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        </Suspense>
      </main>
      {showSharedSections && <SharedPageSections />}
      <Footer />
      <Chatbot />
      {toast && (
        <div className="bag-toast" role="status">
          <span><ShoppingBag size={17} /></span>
          <div>
            <strong>{toast.includes('saved') ? 'Saved for later' : 'Added to your bag'}</strong>
            <p>{toast.replace(' added to your bag', '').replace(' saved for later', '')}</p>
          </div>
          {!toast.includes('saved') && (
            <button onClick={() => { setToast(''); setBagOpen(true); }}>
              View bag <ArrowRight size={13} />
            </button>
          )}
          {toast.includes('saved') && (
            <Link to="/saved" className="toast-link" onClick={() => setToast('')}>
              Saved <ArrowRight size={13} />
            </Link>
          )}
          <button className="toast-close" aria-label="Dismiss" onClick={() => setToast('')}><X size={15} /></button>
        </div>
      )}
      {bagOpen && (
        <CartDrawer
          items={bagItems}
          onClose={() => setBagOpen(false)}
          onQuantity={changeQuantity}
          onRemove={(id) => changeQuantity(id, 0)}
          onMoveToSaved={moveToSaved}
          promoCode={promoCode}
          shippingMethod={shippingMethod}
        />
      )}
    </div>
  );
}
