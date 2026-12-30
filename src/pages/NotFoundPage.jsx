import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <section className="not-found-page wrap">
      <span className="eyebrow">HAVEN & OAK / 404</span>
      <h1>This page has moved on.</h1>
      <p>The page you requested could not be found. The collection, rooms, and journal are still close by.</p>
      <div className="not-found-actions">
        <Link to="/" className="button dark-button">Return home <ArrowRight size={14} /></Link>
        <Link to="/shop" className="text-link">Browse the collection <ArrowRight size={14} /></Link>
      </div>
    </section>
  );
}
