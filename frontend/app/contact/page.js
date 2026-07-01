'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', mobile: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    await new Promise(r => setTimeout(r, 1500));
    toast.success('Message sent! We\'ll reply within 24 hours.');
    setForm({ name: '', email: '', mobile: '', subject: '', message: '' });
    setSending(false);
  };

  const contactInfo = [
    { icon: '📍', title: 'Store Address', lines: ['Shree Vijayalakshmi Textiles', 'Main Bazaar Street,', 'Dindigul, Tamil Nadu 624001'] },
    { icon: '📞', title: 'Phone', lines: ['+91 98765 43210', '+91 98765 43211'], links: ['tel:+919876543210', 'tel:+919876543211'] },
    { icon: '✉️', title: 'Email', lines: ['info@svtextiles.com', 'orders@svtextiles.com'], links: ['mailto:info@svtextiles.com', 'mailto:orders@svtextiles.com'] },
    { icon: '🕐', title: 'Store Hours', lines: ['Monday – Saturday: 10:00 AM – 8:00 PM', 'Sunday: 11:00 AM – 6:00 PM', 'Closed on major holidays'] },
  ];

  return (
    <div className="min-h-screen bg-ivory">
      {/* Header */}
      <div className="bg-gradient-to-r from-maroon-900 to-maroon-800 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-gold-400 font-serif italic text-lg mb-2">We'd love to hear from you</p>
          <h1 className="text-4xl font-serif font-bold mb-3">Contact Us</h1>
          <p className="text-maroon-200 max-w-xl mx-auto">Whether you have a query about our collection, need bridal consultation, or want to track your order — we're here to help.</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-3 gap-10">
          {/* Contact Info */}
          <div className="space-y-5">
            {contactInfo.map(info => (
              <div key={info.title} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">{info.icon}</span>
                  <h3 className="font-serif font-bold text-maroon-800">{info.title}</h3>
                </div>
                <div className="space-y-1">
                  {info.lines.map((line, i) => (
                    info.links?.[i] ? (
                      <a key={i} href={info.links[i]} className="block text-sm text-gray-600 hover:text-maroon-800 transition-colors">{line}</a>
                    ) : (
                      <p key={i} className="text-sm text-gray-600">{line}</p>
                    )
                  ))}
                </div>
              </div>
            ))}

            {/* WhatsApp */}
            <a
              href="https://wa.me/919876543210?text=Hi! I have a query about Shree Vijayalakshmi Textiles."
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 bg-green-600 hover:bg-green-700 text-white p-5 rounded-2xl transition-colors shadow-sm"
            >
              <span className="text-3xl">💬</span>
              <div>
                <p className="font-bold">WhatsApp Us</p>
                <p className="text-xs text-green-100">Usually replies within minutes</p>
              </div>
            </a>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
              <h2 className="font-serif font-bold text-maroon-800 text-2xl mb-2">Send Us a Message</h2>
              <p className="text-gray-500 text-sm mb-6">Fill out the form and we'll get back to you within 24 hours.</p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">Your Name *</label>
                    <input value={form.name} onChange={set('name')} required placeholder="Full name" className="input-field" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">Email Address *</label>
                    <input type="email" value={form.email} onChange={set('email')} required placeholder="you@email.com" className="input-field" />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">Mobile Number</label>
                    <input type="tel" value={form.mobile} onChange={set('mobile')} placeholder="+91 XXXXX XXXXX" className="input-field" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">Subject *</label>
                    <select value={form.subject} onChange={set('subject')} required className="input-field">
                      <option value="">Select subject</option>
                      <option>Product Inquiry</option>
                      <option>Order Issue</option>
                      <option>Bridal Consultation</option>
                      <option>Return/Exchange</option>
                      <option>Wholesale Inquiry</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Message *</label>
                  <textarea value={form.message} onChange={set('message')} required rows={5}
                    placeholder="Write your message here..."
                    className="input-field resize-none"
                  />
                </div>
                <button type="submit" disabled={sending} className="btn-primary w-full text-base disabled:opacity-60">
                  {sending ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>

            {/* Map placeholder */}
            <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="bg-maroon-50 px-5 py-3 border-b border-gray-100">
                <h3 className="font-semibold text-maroon-800 text-sm">📍 Find Us on Map</h3>
              </div>
              <div className="h-64 bg-gradient-to-br from-maroon-50 to-gold-50 flex items-center justify-center relative">
                <div className="text-center">
                  <div className="text-5xl mb-3">🗺️</div>
                  <p className="font-semibold text-gray-700">Shree Vijayalakshmi Textiles</p>
                  <p className="text-sm text-gray-500">Main Bazaar Street, Dindigul, Tamil Nadu</p>
                  <a
                    href="https://maps.google.com/?q=Dindigul,Tamil+Nadu"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-sm text-maroon-800 border border-maroon-800 px-4 py-1.5 rounded-lg hover:bg-maroon-50 transition-colors"
                  >
                    Open in Google Maps →
                  </a>
                </div>
                {/* Decorative grid */}
                <div className="absolute inset-0 opacity-5 pointer-events-none"
                  style={{ backgroundImage: 'linear-gradient(#7B1C2E 1px, transparent 1px), linear-gradient(90deg, #7B1C2E 1px, transparent 1px)', backgroundSize: '30px 30px' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div id="faq" className="mt-16">
          <div className="text-center mb-10">
            <p className="text-gold-600 font-serif italic">Common questions</p>
            <h2 className="text-3xl font-serif font-bold text-maroon-800">FAQ</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-4 max-w-4xl mx-auto">
            {[
              { q: 'Do you deliver across India?', a: 'Yes, we deliver to all major cities and towns across India. Free shipping on orders above ₹999.' },
              { q: 'Are your sarees authentic handloom?', a: 'Absolutely. Every saree is hand-verified by our experts and sourced directly from certified handloom cooperatives.' },
              { q: 'Can I return a saree if I\'m not satisfied?', a: 'Yes, we offer a 7-day return policy. Items must be unused, unwashed, and in original packaging.' },
              { q: 'Do you offer bridal consultations?', a: 'Yes! Contact us to book a free bridal consultation at our store or via video call.' },
              { q: 'How can I track my order?', a: 'Once shipped, you\'ll receive a tracking link via SMS and email. You can also track from your account dashboard.' },
              { q: 'Do you sell wholesale?', a: 'Yes, we offer wholesale pricing for bulk orders. Please contact us with your requirements.' },
            ].map(({ q, a }) => (
              <div key={q} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <p className="font-semibold text-maroon-800 text-sm mb-2">❓ {q}</p>
                <p className="text-gray-600 text-sm leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
