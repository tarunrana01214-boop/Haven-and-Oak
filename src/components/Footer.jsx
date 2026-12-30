import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { navItems } from '../data/siteData';
import BrandLogo from './BrandLogo';

const API_ORIGIN = import.meta.env.DEV ? 'http://127.0.0.1:4000' : '';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  async function subscribe(event) {
    event.preventDefault();
    setSending(true);
    setMessage('');
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 25000);
      const response = await fetch(`${API_ORIGIN}/api/newsletter`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }), signal: controller.signal });
      window.clearTimeout(timeout);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Please try again.');
      setMessage(data.message);
      setEmail('');
    } catch (error) { setMessage(error.name === 'AbortError' ? 'The server did not respond in time. Please try again.' : error.message || 'The newsletter service is unavailable right now.'); }
    finally { setSending(false); }
  }
  return <footer className="footer"><div className="wrap footer-top"><div><Link className="brand-mark-link" to="/" aria-label="Haven & Oak home"><BrandLogo light size="footer" /></Link><p>Considered pieces for a life well lived.</p></div><div className="footer-links"><div><small>EXPLORE</small>{navItems.map(([name, path]) => <Link key={path} to={path}>{name}</Link>)}<Link to="/contact">Contact</Link><Link to="/track-order">Track an order</Link></div><div><small>CUSTOMER CARE</small><Link to="/track-order">Track an order <ArrowUpRight size={13}/></Link><Link to="/cart">Your bag <ArrowUpRight size={13}/></Link><Link to="/saved">Saved pieces <ArrowUpRight size={13}/></Link><Link to="/contact">Order & delivery help <ArrowUpRight size={13}/></Link></div>  <div className="newsletter" id="newsletter"><small>A LETTER FROM HAVEN & OAK</small><p>Good things, thoughtfully delivered.</p><form onSubmit={subscribe}><input type="email" name="newsletter-email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" aria-label="Your email address" required/><button type="submit" aria-label={sending ? 'Joining newsletter' : 'Subscribe to newsletter'} disabled={sending}>{sending ? '...' : <ArrowRight size={17}/>}</button></form>{message && <span className="form-message" role="status">{message}</span>}</div></div></div><div className="wrap footer-bottom"><span>© 2026 Haven & Oak</span><span>Made for the everyday.</span><Link className="studio-admin-link" to="/admin/orders">Admin access</Link><a href="#top">Back to top ↑</a></div></footer>;
}
