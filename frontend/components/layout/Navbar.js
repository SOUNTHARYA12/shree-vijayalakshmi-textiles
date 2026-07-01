'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore, useCartStore, useWishlistStore } from '../../lib/store';

const navCategories = [
  { name: 'Kanchipuram Silk', href: '/products?category=kanchipuram-silk' },
  { name: 'Banarasi Silk', href: '/products?category=banarasi-silk' },
  { name: 'Cotton Sarees', href: '/products?category=cotton-sarees' },
  { name: 'Patola Silk', href: '/products?category=patola-silk' },
  { name: 'Bridal Collection', href: '/products?isBridal=true' },
  { name: 'Designer Sarees', href: '/products?category=designer-sarees' },
  { name: 'New Arrivals', href: '/products?isNewArrival=true' },
  { name: 'Trending Now', href: '/products?isTrending=true' },
];

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const { items: cartItems } = useCartStore();
  const { items: wishItems } = useWishlistStore();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showCollections, setShowCollections] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  const cartCount = cartItems.reduce((s, i) => s + i.quantity, 0);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?keyword=${searchQuery.trim()}`);
      setSearchQuery('');
    }
  };

  return (
    <>
      {/* Top announcement bar */}
      <div className="bg-maroon-800 text-gold-300 text-center text-xs py-2 px-4">
        🎉 Free shipping on orders above ₹999 &nbsp;|&nbsp; Use code <strong>WELCOME10</strong> for 10% off your first order
      </div>

      <nav className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-white shadow-luxury' : 'bg-white/95 backdrop-blur-sm shadow-sm'
      }`}>
        <div className="max-w-7xl mx-auto px-4">
          {/* Main nav row */}
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Mobile menu button */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 text-maroon-800">
              <div className="space-y-1">
                <span className={`block w-6 h-0.5 bg-current transition-transform ${mobileOpen ? 'rotate-45 translate-y-1.5' : ''}`}></span>
                <span className={`block w-6 h-0.5 bg-current transition-opacity ${mobileOpen ? 'opacity-0' : ''}`}></span>
                <span className={`block w-6 h-0.5 bg-current transition-transform ${mobileOpen ? '-rotate-45 -translate-y-1.5' : ''}`}></span>
              </div>
            </button>

            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-gradient-luxury rounded-full flex items-center justify-center shadow-gold">
                <span className="text-white font-serif font-bold text-lg">S</span>
              </div>
              <div className="hidden sm:block">
                <div className="font-serif font-bold text-maroon-800 text-lg leading-tight">Shree Vijayalakshmi</div>
                <div className="text-gold-600 text-xs tracking-widest uppercase">Textiles</div>
              </div>
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex items-center gap-8">
              <Link href="/" className="text-gray-700 hover:text-maroon-800 font-medium transition-colors text-sm">Home</Link>
              
              {/* Collections dropdown */}
              <div className="relative"
                onMouseEnter={() => setShowCollections(true)}
                onMouseLeave={() => setShowCollections(false)}
              >
                <button className="text-gray-700 hover:text-maroon-800 font-medium transition-colors text-sm flex items-center gap-1">
                  Collections
                  <svg className={`w-4 h-4 transition-transform ${showCollections ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <AnimatePresence>
                  {showCollections && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="absolute top-full left-0 mt-2 w-56 bg-white shadow-2xl rounded-xl overflow-hidden border border-gray-100 z-50"
                    >
                      {navCategories.map(cat => (
                        <Link key={cat.name} href={cat.href}
                          className="block px-5 py-3 text-sm text-gray-700 hover:bg-maroon-50 hover:text-maroon-800 hover:pl-6 transition-all border-b border-gray-50 last:border-0"
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link href="/products?isBridal=true" className="text-gray-700 hover:text-maroon-800 font-medium transition-colors text-sm">Bridal</Link>
              <Link href="/about" className="text-gray-700 hover:text-maroon-800 font-medium transition-colors text-sm">About</Link>
              <Link href="/contact" className="text-gray-700 hover:text-maroon-800 font-medium transition-colors text-sm">Contact</Link>
            </div>

            {/* Right icons */}
            <div className="flex items-center gap-3">
              {/* Search */}
              <form onSubmit={handleSearch} className="hidden md:flex items-center bg-gray-50 border border-gray-200 rounded-full px-4 py-2 gap-2">
                <input
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search sarees..."
                  className="bg-transparent text-sm outline-none w-40 text-gray-700 placeholder-gray-400"
                />
                <button type="submit" className="text-maroon-800 hover:text-gold-600 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
              </form>

              {/* Wishlist */}
              <Link href="/wishlist" className="relative p-2 text-gray-700 hover:text-maroon-800 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                {wishItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-maroon-800 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
                    {wishItems.length}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <Link href="/cart" className="relative p-2 text-gray-700 hover:text-maroon-800 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 bg-gold-500 text-maroon-900 text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </Link>

              {/* Profile */}
              {user ? (
                <div className="relative" onMouseEnter={() => setShowProfile(true)} onMouseLeave={() => setShowProfile(false)}>
                  <button className="w-9 h-9 rounded-full bg-maroon-800 text-white font-medium flex items-center justify-center text-sm hover:bg-maroon-700 transition-colors">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      user.name?.charAt(0).toUpperCase()
                    )}
                  </button>

                  <AnimatePresence>
                    {showProfile && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        className="absolute right-0 top-full mt-2 w-48 bg-white shadow-2xl rounded-xl overflow-hidden border border-gray-100 z-50"
                      >
                        <div className="px-4 py-3 border-b border-gray-100 bg-maroon-50">
                          <p className="font-medium text-maroon-800 text-sm truncate">{user.name}</p>
                          <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                        {user.role === 'admin' && (
                          <Link href="/admin" className="block px-4 py-3 text-sm text-purple-700 hover:bg-purple-50 font-medium border-b border-gray-50">
                            🔧 Admin Panel
                          </Link>
                        )}
                        <Link href="/profile" className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50">My Profile</Link>
                        <Link href="/orders" className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50">My Orders</Link>
                        <Link href="/wishlist" className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50">Wishlist</Link>
                        <button onClick={logout} className="block w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 border-t border-gray-100">
                          Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link href="/auth/login" className="btn-primary text-sm py-2 px-4">
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden bg-white border-t border-gray-100"
            >
              <div className="px-4 py-4 space-y-1">
                <form onSubmit={handleSearch} className="flex items-center bg-gray-50 border border-gray-200 rounded-full px-4 py-2 gap-2 mb-4">
                  <input
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search sarees..."
                    className="bg-transparent text-sm outline-none flex-1"
                  />
                  <button type="submit" className="text-maroon-800">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </button>
                </form>

                <Link href="/" onClick={() => setMobileOpen(false)} className="block py-2 text-gray-700 border-b border-gray-50">Home</Link>
                {navCategories.map(cat => (
                  <Link key={cat.name} href={cat.href} onClick={() => setMobileOpen(false)} className="block py-2 text-gray-600 pl-4 text-sm border-b border-gray-50">
                    {cat.name}
                  </Link>
                ))}
                <Link href="/about" onClick={() => setMobileOpen(false)} className="block py-2 text-gray-700 border-b border-gray-50">About</Link>
                <Link href="/contact" onClick={() => setMobileOpen(false)} className="block py-2 text-gray-700">Contact</Link>
                {!user && (
                  <Link href="/auth/login" onClick={() => setMobileOpen(false)} className="block btn-primary text-center mt-4">
                    Login / Register
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
}
