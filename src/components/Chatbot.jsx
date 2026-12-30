import { useEffect, useRef, useState } from 'react';
import { Bot, MessageCircle, Send, X } from 'lucide-react';

const CHAT_ENDPOINT = import.meta.env.DEV ? 'http://127.0.0.1:4000/api/chat' : '/.netlify/functions/chat';

const quickPrompts = [
  'Which products are good for a living room?',
  'Show me lighting options',
  'How do I book a consultation?',
  'Where is my cart?'
];

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hi, I’m the Haven & Oak assistant. Ask me about products, rooms, categories, delivery, checkout, or booking a consultation.' }
  ]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, open]);

  async function sendMessage(text) {
    const message = text.trim();
    if (!message || sending) return;
    setInput('');
    setSending(true);
    setMessages((current) => [...current, { role: 'user', text: message }]);
    const history = messages
      .filter((item) => item.role === 'user' || item.role === 'assistant')
      .slice(-8)
      .map((item) => ({ role: item.role === 'assistant' ? 'model' : 'user', text: item.text }));
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 25000);
      const response = await fetch(CHAT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history }),
        signal: controller.signal
      });
      window.clearTimeout(timeout);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'The assistant is unavailable.');
      setMessages((current) => [...current, { role: 'assistant', text: data.reply }]);
    } catch (error) {
      const text = error.name === 'AbortError'
        ? 'The assistant took too long to respond. Please try again.'
        : error.message || 'The assistant is unavailable. Please try again.';
      setMessages((current) => [...current, { role: 'assistant', text }]);
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(input);
  }

  return (
    <div className={`forma-chatbot ${open ? 'is-open' : ''}`}>
      {open && (
        <section className="forma-chat-panel" aria-label="Haven & Oak AI assistant">
          <header className="forma-chat-header">
            <div><span><Bot size={18} /></span><div><strong>Haven & Oak Assistant</strong><small>AI website help</small></div></div>
            <button type="button" aria-label="Close chat" onClick={() => setOpen(false)}><X size={18} /></button>
          </header>
          <div className="forma-chat-messages" aria-live="polite">
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`forma-chat-message ${message.role}`}>
                {message.text}
              </div>
            ))}
            {sending && <div className="forma-chat-message assistant typing">Thinking...</div>}
            <div ref={messagesEndRef} />
          </div>
          {messages.length === 1 && (
            <div className="forma-chat-prompts">
              {quickPrompts.map((prompt) => (
                <button type="button" key={prompt} onClick={() => sendMessage(prompt)}>{prompt}</button>
              ))}
            </div>
          )}
          <form className="forma-chat-form" onSubmit={handleSubmit}>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about Haven & Oak..."
              aria-label="Message Haven & Oak Assistant"
              maxLength="1200"
            />
            <button type="submit" aria-label="Send message" disabled={sending || !input.trim()}><Send size={17} /></button>
          </form>
        </section>
      )}
      <button type="button" className="forma-chat-toggle" aria-label={open ? 'Close Haven & Oak Assistant' : 'Open Haven & Oak Assistant'} aria-expanded={open} onClick={() => setOpen((current) => !current)}>
        {open ? <X size={22} /> : <MessageCircle size={23} />}
        {!open && <span>Chat with Haven & Oak</span>}
      </button>
    </div>
  );
}
