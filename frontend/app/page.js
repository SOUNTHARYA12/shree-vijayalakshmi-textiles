'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from '../components/product/ProductCard';
import { productAPI } from '../lib/api';

const heroSlides = [
  {
    title: 'Exquisite Kanchipuram Silk',
    subtitle: 'Woven in gold, worn in grace',
    description: 'Discover our finest collection of temple-bordered Kanchipuram sarees, crafted by master weavers.',
    cta: 'Explore Collection',
    link: '/products?category=kanchipuram-silk',
    bg: 'from-maroon-900 via-maroon-800 to-maroon-950',
    accent: 'gold-400',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1200&h=800&fit=crop'
  },
  {
    title: 'Bridal Dreams Collection',
    subtitle: 'For your most precious day',
    description: 'Opulent bridal sarees that tell the story of heritage, celebration, and timeless beauty.',
    cta: 'View Bridal',
    link: '/products?isBridal=true',
    bg: 'from-maroon-950 via-maroon-900 to-maroon-800',
    accent: 'gold-300',
    image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=1200&h=800&fit=crop'
  },
  {
    title: 'Festival Season Sale',
    subtitle: 'Up to 30% off on select collections',
    description: 'Celebrate every occasion in authentic ethnic splendour. Premium quality, heritage prices.',
    cta: 'Shop Sale',
    link: '/products',
    bg: 'from-maroon-800 via-maroon-900 to-maroon-950',
    accent: 'gold-400',
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4a4e?w=1200&h=800&fit=crop'
  }
];

const categories = [
  { name: 'Kanchipuram Silk', img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&h=500&fit=crop', href: '/products?category=kanchipuram-silk' },
  { name: 'Banarasi Silk', img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=400&h=500&fit=crop', href: '/products?category=banarasi-silk' },
  { name: 'Cotton Sarees', img: 'https://images.unsplash.com/photo-1617627143233-4ce6d4ef1fba?w=400&h=500&fit=crop', href: '/products?category=cotton-sarees' },
  { name: 'Bridal Collection', img: 'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=400&h=500&fit=crop', href: '/products?isBridal=true' },
  { name: 'Patola Silk', img: 'https://images.unsplash.com/photo-1585837575652-267c041d77d4?w=400&h=500&fit=crop', href: '/products?category=patola-silk' },
  { name: 'New Arrivals', img: 'https://images.unsplash.com/photo-1607344645866-009c320b63e0?w=400&h=500&fit=crop', href: '/products?isNewArrival=true' },
];

const testimonials = [
  { name: 'Priya Lakshmi', city: 'Chennai', rating: 5, text: 'Bought a Kanchipuram saree for my wedding. The quality is beyond words — every thread tells a story. The gold zari is pure and the colors are vibrant. Will order again!' },
  { name: 'Meena Subramanian', city: 'Coimbatore', rating: 5, text: 'Excellent collection and very fast delivery. The saree I received for Pongal matched exactly the photo. Customer service was helpful and prompt.' },
  { name: 'Divya Ramesh', city: 'Madurai', rating: 5, text: 'Ordered a Banarasi silk for my daughter\'s reception. Stunning piece. The packaging was beautiful, felt like a luxury brand experience.' },
  { name: 'Kavitha Nair', city: 'Bangalore', rating: 5, text: 'The cotton handloom sarees are perfect for daily office wear. Soft, breathable and beautifully crafted. Three purchases so far and always delighted.' },
];

const features = [
  { icon: '🧵', title: 'Authentic Handwoven', desc: 'Every saree is authentically handwoven by master craftsmen' },
  { icon: '🚚', title: 'Free Delivery', desc: 'Free shipping on all orders above ₹999 across India' },
  { icon: '↩️', title: 'Easy Returns', desc: '7-day hassle-free return policy on all purchases' },
  { icon: '🔒', title: 'Secure Payments', desc: 'All transactions are SSL encrypted and 100% secure' },
];

export default function HomePage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [homeProducts, setHomeProducts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productAPI.getHome().then(r => setHomeProducts(r.data)).catch(console.error).finally(() => setLoading(false));
    const timer = setInterval(() => setCurrentSlide(s => (s + 1) % heroSlides.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const slide = heroSlides[currentSlide];

  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative h-[85vh] min-h-[560px] overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="absolute inset-0"
          >
            <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
            <div className={`absolute inset-0 bg-gradient-to-r ${slide.bg} opacity-80`} />
          </motion.div>
        </AnimatePresence>

        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-7xl mx-auto px-4 w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={`content-${currentSlide}`}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.7 }}
                className="max-w-2xl"
              >
                <p className="text-gold-400 font-serif italic text-lg mb-3">{slide.subtitle}</p>
                <h1 className="text-4xl md:text-6xl font-serif font-bold text-white mb-5 leading-tight">
                  {slide.title}
                </h1>
                <p className="text-gray-200 text-lg mb-8 leading-relaxed max-w-lg">{slide.description}</p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href={slide.link} className="btn-gold text-base text-center">
                    {slide.cta} →
                  </Link>
                  <Link href="/products" className="text-white border-2 border-white/40 hover:border-white px-6 py-3 rounded-lg font-medium transition-all text-center hover:bg-white/10">
                    All Collections
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Slide indicators */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === currentSlide ? 'bg-gold-400 w-8' : 'bg-white/40 w-4'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Features strip */}
      <section className="bg-maroon-800 py-6">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {features.map(f => (
              <div key={f.title} className="flex items-center gap-3">
                <span className="text-2xl">{f.icon}</span>
                <div>
                  <p className="text-white text-sm font-semibold">{f.title}</p>
                  <p className="text-gold-300 text-xs hidden md:block">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-gold-600 font-serif italic text-lg">Browse by</p>
          <h2 className="section-title">Our Collections</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              viewport={{ once: true }}
            >
              <Link href={cat.href} className="group block">
                <div className="relative overflow-hidden rounded-2xl aspect-[3/4] shadow-lg">
                  <img src={cat.img} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-maroon-950/90 via-maroon-900/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3 text-center">
                    <p className="text-white font-serif text-sm font-semibold leading-tight">{cat.name}</p>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      {homeProducts.featured?.length > 0 && (
        <ProductSection title="Featured Sarees" subtitle="Curated elegance" products={homeProducts.featured} link="/products?isFeatured=true" />
      )}

      {/* New Arrivals */}
      {homeProducts.newArrivals?.length > 0 && (
        <ProductSection title="New Arrivals" subtitle="Fresh off the loom" products={homeProducts.newArrivals} link="/products?isNewArrival=true" bg="cream" />
      )}

      {/* Trending */}
      {homeProducts.trending?.length > 0 && (
        <ProductSection title="Trending Now" subtitle="What everyone's wearing" products={homeProducts.trending} link="/products?isTrending=true" />
      )}

      {/* Bridal */}
      <section className="py-16 bg-gradient-to-br from-maroon-950 to-maroon-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 rounded-full border-2 border-gold-400" />
          <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full border-2 border-gold-400" />
        </div>
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-12">
            <p className="text-gold-400 font-serif italic text-lg">For your special day</p>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mb-2">Bridal Collection</h2>
            <p className="text-gold-300 text-sm">Where dreams meet tradition</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {(homeProducts.bridal || []).slice(0, 4).map((p, i) => (
              <motion.div key={p._id} initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}>
                <ProductCard product={p} variant="dark" />
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/products?isBridal=true" className="btn-gold inline-block">
              View All Bridal Sarees →
            </Link>
          </div>
        </div>
      </section>

      {/* Bestsellers */}
      {homeProducts.bestsellers?.length > 0 && (
        <ProductSection title="Bestsellers" subtitle="Our most loved pieces" products={homeProducts.bestsellers} link="/products?isBestseller=true" />
      )}

      {/* Story Banner */}
      <section className="py-16 px-4 bg-cream">
        <div className="max-w-5xl mx-auto text-center">
          <div className="relative">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-0.5 bg-gradient-gold" />
          </div>
          <p className="text-gold-600 font-serif italic text-xl mt-8 mb-4">Est. in Dindigul, Tamil Nadu</p>
          <h2 className="section-title mb-6">A Legacy of Fine Weaves</h2>
          <p className="text-gray-600 text-lg leading-relaxed max-w-3xl mx-auto mb-8">
            At Shree Vijayalakshmi Textiles, every saree is more than a garment — it is a piece of living art. For decades, we have brought the finest silk sarees from the looms of Kanchipuram, Varanasi, and Patan directly to you, upholding the highest standards of quality and authenticity.
          </p>
          <Link href="/about" className="btn-outline inline-block">Read Our Story →</Link>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-gold-600 font-serif italic">What our customers say</p>
            <h2 className="section-title">Customer Reviews</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="card-luxury p-6"
              >
                <div className="flex text-gold-400 text-lg mb-4">{'★'.repeat(t.rating)}</div>
                <p className="text-gray-600 text-sm leading-relaxed mb-5 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-maroon-100 rounded-full flex items-center justify-center">
                    <span className="text-maroon-800 font-serif font-bold">{t.name[0]}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-gray-800">{t.name}</p>
                    <p className="text-xs text-gray-500">{t.city}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-gradient-luxury text-white px-4">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-gold-300 font-serif italic mb-2">Stay updated</p>
          <h2 className="text-3xl font-serif font-bold mb-4">Get Exclusive Offers</h2>
          <p className="text-maroon-100 mb-8">Subscribe for early access to new collections, festival offers, and bridal previews.</p>
          <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input type="email" placeholder="Your email address" className="flex-1 px-5 py-3 rounded-lg text-gray-800 outline-none focus:ring-2 focus:ring-gold-400" />
            <button className="bg-gold-500 hover:bg-gold-600 text-maroon-900 font-semibold px-6 py-3 rounded-lg transition-colors">
              Subscribe
            </button>
          </form>
          <p className="text-xs text-maroon-200 mt-3">No spam, unsubscribe anytime.</p>
        </div>
      </section>
    </div>
  );
}

function ProductSection({ title, subtitle, products, link, bg }) {
  return (
    <section className={`py-16 px-4 ${bg === 'cream' ? 'bg-cream' : 'bg-white'}`}>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-gold-600 font-serif italic">{subtitle}</p>
            <h2 className="section-title">{title}</h2>
          </div>
          <Link href={link} className="text-maroon-800 hover:text-gold-600 font-medium text-sm flex items-center gap-1 transition-colors">
            View All <span>→</span>
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {products.slice(0, 8).map((p, i) => (
            <motion.div key={p._id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} viewport={{ once: true }}>
              <ProductCard product={p} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
