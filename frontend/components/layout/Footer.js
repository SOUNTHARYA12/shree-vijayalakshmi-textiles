'use client';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-maroon-950 text-gray-300">
      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-gradient-gold rounded-full flex items-center justify-center">
                <span className="text-maroon-900 font-serif font-bold text-lg">S</span>
              </div>
              <div>
                <div className="font-serif font-bold text-white text-base leading-tight">Shree Vijayalakshmi</div>
                <div className="text-gold-400 text-xs tracking-widest uppercase">Textiles</div>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-gray-400 mb-5">
              Celebrating the art of Indian weaving since decades. Premium silk sarees, bridal collections, and ethnic wear — crafted with heritage, worn with pride.
            </p>
            <div className="flex gap-4">
              {['facebook', 'instagram', 'youtube', 'whatsapp'].map(social => (
                <a key={social} href="#" className="w-9 h-9 bg-white/10 hover:bg-gold-500/20 rounded-full flex items-center justify-center transition-colors group">
                  <span className="text-xs text-gray-400 group-hover:text-gold-400 capitalize">{social[0].toUpperCase()}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Collections */}
          <div>
            <h4 className="font-serif font-semibold text-white mb-5 text-lg">Collections</h4>
            <ul className="space-y-2">
              {[
                ['Kanchipuram Silk', '/products?category=kanchipuram-silk'],
                ['Banarasi Silk', '/products?category=banarasi-silk'],
                ['Cotton Sarees', '/products?category=cotton-sarees'],
                ['Patola Silk', '/products?category=patola-silk'],
                ['Bridal Collection', '/products?isBridal=true'],
                ['New Arrivals', '/products?isNewArrival=true'],
                ['Trending', '/products?isTrending=true'],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="text-sm text-gray-400 hover:text-gold-400 transition-colors flex items-center gap-2">
                    <span className="text-gold-600 text-xs">›</span>{label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-serif font-semibold text-white mb-5 text-lg">Quick Links</h4>
            <ul className="space-y-2">
              {[
                ['About Us', '/about'],
                ['Contact Us', '/contact'],
                ['Track Your Order', '/orders'],
                ['My Account', '/profile'],
                ['Wishlist', '/wishlist'],
                ['FAQ', '/contact#faq'],
                ['Privacy Policy', '/privacy'],
                ['Return Policy', '/returns'],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="text-sm text-gray-400 hover:text-gold-400 transition-colors flex items-center gap-2">
                    <span className="text-gold-600 text-xs">›</span>{label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-serif font-semibold text-white mb-5 text-lg">Visit Us</h4>
            <div className="space-y-4 text-sm text-gray-400">
              <div className="flex gap-3">
                <span className="text-gold-500 mt-0.5">📍</span>
                <div>
                  <p>Shree Vijayalakshmi Textiles</p>
                  <p>Main Bazaar Street,</p>
                  <p>Dindigul, Tamil Nadu 624001</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-gold-500">📞</span>
                <a href="tel:+919876543210" className="hover:text-gold-400 transition-colors">+91 98765 43210</a>
              </div>
              <div className="flex gap-3">
                <span className="text-gold-500">✉️</span>
                <a href="mailto:info@svtextiles.com" className="hover:text-gold-400 transition-colors">info@svtextiles.com</a>
              </div>
              <div className="flex gap-3">
                <span className="text-gold-500">🕐</span>
                <div>
                  <p>Mon–Sat: 10am – 8pm</p>
                  <p>Sun: 11am – 6pm</p>
                </div>
              </div>
            </div>

            <a
              href="https://wa.me/919876543210"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors w-full justify-center"
            >
              💬 Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Payment icons row */}
      <div className="border-t border-white/10 py-6">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} Shree Vijayalakshmi Textiles. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span>Secure payments via</span>
            <span className="bg-white/10 px-2 py-1 rounded text-xs text-gold-400 font-medium">Razorpay</span>
            <span className="bg-white/10 px-2 py-1 rounded text-xs text-gold-400 font-medium">UPI</span>
            <span className="bg-white/10 px-2 py-1 rounded text-xs text-gold-400 font-medium">Cards</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
