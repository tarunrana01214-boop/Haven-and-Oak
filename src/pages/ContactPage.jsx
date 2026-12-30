import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Clock, Mail, MapPin, Phone, Sparkles } from 'lucide-react';
import { photos } from '../data/siteData';

const API_ORIGIN = import.meta.env.DEV ? 'http://127.0.0.1:4000' : '';
const CONTACT_ENDPOINT = import.meta.env.DEV ? `${API_ORIGIN}/api/contact` : '/.netlify/functions/contact';
const DIRECT_API_ORIGIN = 'http://127.0.0.1:4000';

async function submitContact(url, formData, signal) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
    signal
  });
  const text = await response.text();
  if (!text.trim()) throw new Error('EMPTY_RESPONSE');
  let result;
  try {
    result = JSON.parse(text);
  } catch {
    throw new Error('INVALID_RESPONSE');
  }
  if (!response.ok) throw new Error(result.error || 'Could not send your message.');
  return result;
}

const topics = [
  'Design consultation',
  'Material samples',
  'Order & delivery support',
  'Trade & interior architects',
  'General inquiry'
];

const rooms = [
  'Full home',
  'Living room',
  'Bedroom',
  'Dining space',
  'Not applicable'
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    topic: 'Design consultation',
    room: 'Living room',
    message: ''
  });
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  function updateField(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus('sending');
    setError('');
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 25000);
      let result;
      try {
        result = await submitContact(CONTACT_ENDPOINT, formData, controller.signal);
      } catch (primaryError) {
        if (primaryError.message === 'EMPTY_RESPONSE' || primaryError.message === 'INVALID_RESPONSE') {
          result = await submitContact(`${DIRECT_API_ORIGIN}/api/contact`, formData, controller.signal);
        } else {
          throw primaryError;
        }
      }
      window.clearTimeout(timeout);
      setReceipt(result);
      setStatus('sent');
    } catch (err) {
      setError(err.name === 'AbortError'
        ? 'The server did not respond in time. Please try again.'
        : err.message === 'EMPTY_RESPONSE'
        ? 'The server returned an empty response. Please try again.'
        : err.message === 'INVALID_RESPONSE'
        ? 'The server returned an invalid response. Please try again.'
        : err.message || 'Could not send your message. Please try again.');
      setStatus('error');
    }
  }

  function resetForm() {
    setReceipt(null);
    setStatus('idle');
    setError('');
    setFormData((current) => ({ ...current, message: '' }));
  }

  return (
    <>
      <section className="contact-hero wrap">
        <span className="eyebrow">HAVEN & OAK / CONTACT US</span>
        <h1>Let’s talk about your space.</h1>
        <p>Whether you are planning a full room, requesting natural material swatches, or checking on an order, our Haven & Oak team is here to help.</p>
      </section>

      <section className="contact-section wrap" id="inquiry">
        <div className="contact-layout">
          <aside className="contact-info-column">
            <div className="contact-studio-image">
              <img src={photos.detail} alt="Warm natural living interior with considered materials" />
              <span>HAVEN & OAK / BY APPOINTMENT</span>
            </div>

            <div className="contact-cards">
              <article className="contact-info-card">
                <span className="contact-icon"><MapPin size={18} /></span>
                <div>
                  <small>SHOWROOM &amp; APPOINTMENTS</small>
                  <h2>Visit by appointment</h2>
                  <p>Showroom location shared on request.<br />Email us for current availability.</p>
                </div>
              </article>

              <article className="contact-info-card">
                <span className="contact-icon"><Clock size={18} /></span>
                <div>
                  <small>APPOINTMENT HOURS</small>
                  <h2>Appointments, on your schedule</h2>
                  <p>Current availability is shared by appointment.<br />Email us for a suitable time.</p>
                </div>
              </article>

              <article className="contact-info-card">
                <span className="contact-icon"><Mail size={18} /></span>
                <div>
                  <small>DIRECT CONTACT</small>
                  <h2>Write to the team</h2>
                  <p>
                    <a href="mailto:tarunrana01214@gmail.com">tarunrana01214@gmail.com</a><br />
                    <a href="tel:+919876543210">+91 9876543210</a>
                  </p>
                </div>
              </article>
            </div>

            <div className="contact-note-box">
              <span className="eyebrow">COMPLIMENTARY SWATCHES</span>
              <p>Considering solid oak, ash, or washed European flax? Mention the pieces you are exploring and we will send material samples straight to your door.</p>
              <Link to="/shop" className="text-link">Browse the collection <ArrowRight size={14} /></Link>
            </div>
          </aside>

          <div className="contact-form-column">
            {receipt ? (
              <div className="contact-confirmation-card">
                <span className="checkout-result-icon"><Check /></span>
                <span className="eyebrow">MESSAGE RECEIVED</span>
                <h2>Thank you, {formData.name}.</h2>
                <p>{receipt.message}</p>
                <div className="contact-ref-box">
                  <span>REFERENCE</span>
                  <strong>{receipt.referenceId}</strong>
                  <small>Topic: {formData.topic}</small>
                </div>
                <div className="contact-confirmation-actions">
                  <button type="button" className="button dark-button" onClick={resetForm}>
                    Send another note <ArrowRight size={14} />
                  </button>
                  <Link to="/shop" className="text-link">Explore the collection <ArrowRight size={14} /></Link>
                </div>
              </div>
            ) : (
              <form className="contact-form-card" onSubmit={handleSubmit}>
                <div className="contact-form-head">
                  <span className="eyebrow">START A CONVERSATION</span>
                  <h2>Send us a note</h2>
                  <p>Share a few details below and a Haven & Oak specialist will respond within 1–2 business days.</p>
                </div>

                <div className="contact-fields">
                  <label className="contact-wide">
                    Full name *
                    <input
                      name="name"
                      value={formData.name}
                      onChange={updateField}
                      autoComplete="name"
                      minLength="2"
                      required
                      placeholder="Your full name"
                    />
                  </label>

                  <label>
                    Email address *
                    <input
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={updateField}
                      autoComplete="email"
                      required
                      placeholder="you@example.com"
                    />
                  </label>

                  <label>
                    Phone number <span>(optional)</span>
                    <input
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={updateField}
                      autoComplete="tel"
                      placeholder="Your phone number"
                    />
                  </label>

                  <label>
                    How can we help? *
                    <select name="topic" value={formData.topic} onChange={updateField} required>
                      {topics.map((topic) => <option key={topic} value={topic}>{topic}</option>)}
                    </select>
                  </label>

                  <label>
                    Room or focus
                    <select name="room" value={formData.room} onChange={updateField}>
                      {rooms.map((room) => <option key={room} value={room}>{room}</option>)}
                    </select>
                  </label>

                  <label className="contact-wide">
                    Message *
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={updateField}
                      minLength="10"
                      required
                      rows="5"
                      placeholder="Tell us about your room dimensions, timeline, material questions, or order number..."
                    />
                  </label>
                </div>

                {error && <p className="order-error" role="alert">{error}</p>}

                <button className="button dark-button contact-submit-btn" type="submit" disabled={status === 'sending'}>
                  {status === 'sending' ? 'Sending your message...' : 'Send message'} <ArrowRight size={15} />
                </button>
              </form>
            )}

            <div className="contact-promise-row">
              <div>
                <Sparkles size={16} />
                <span>Tailored room &amp; finish advice</span>
              </div>
              <div>
                <Phone size={16} />
                <span>1–2 business day Haven & Oak response</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
