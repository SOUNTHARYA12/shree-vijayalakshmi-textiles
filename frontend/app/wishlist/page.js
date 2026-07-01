'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useWishlistStore, useAuthStore, useCartStore } from '../../lib/store';
import { formatPrice } from '../../lib/api';

export default function WishlistPage() {
  const { user } = useAuthStore();
  const { items, fetchWishlist, toggleWishlist } = useWishlistStore();
  const { addToCart } = useCartStore();
  const router = useRouter();

  useEffect(() => {
    if (!user) { router.push('/auth/login'); return; }
    fetchWishlist();
  }, [user]);

  if (!user) return null;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-8xl mb-6">❤️</div>
          <h2 className="text-2xl font-serif font-bold text-maroon-800 mb-3">Your wishlist is empty</h2>
          <p className="text-gray-500 mb-8">Save sarees you love and come back to them anytime</p>
          <Link href="/products" className="btn-primary">Explore Collections</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-gold-600 font-serif italic text-sm">Your saved</p>
            <h1 className="text-3xl font-serif font-bold text-maroon-800">Wishlist</h1>
          </div>
          <span className="text-gray-500 text-sm">{items.length} items</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {items.map((product, idx) => {
            const p = product._id ? product : { _id: product, name: 'Product', price: 0, images: [] };
            const image = p.images?.[0]?.url || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400';

            return (
              <motion.div
                key={p._id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.07 }}
                className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 group"
              >
                <Link href={`/products/${p.slug || p._id}`}>
                  <div className="relative aspect-[3/4] overflow-hidden">
                    <img src={image} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    {p.discount > 0 && (
                      <span className="absolute top-3 left-3 bg-maroon-800 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                        -{p.discount}%
                      </span>
                    )}
                  </div>
                </Link>

                <div className="p-4">
                  <Link href={`/products/${p.slug || p._id}`}>
                    <h3 className="font-serif font-semibold text-gray-800 text-sm mb-1 line-clamp-2 hover:text-maroon-800 transition-colors">
                      {p.name}
                    </h3>
                  </Link>
                  <p className="text-xs text-gray-500 mb-2">{p.material || 'Premium Silk'}</p>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-maroon-800">{formatPrice(p.price)}</span>
                    {p.originalPrice > p.price && (
                      <span className="text-xs text-gray-400 line-through">{formatPrice(p.originalPrice)}</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => addToCart(p._id, 1)}
                      className="flex-1 bg-maroon-800 hover:bg-maroon-700 text-white text-xs py-2.5 rounded-lg font-medium transition-colors"
                    >
                      Add to Cart
                    </button>
                    <button
                      onClick={() => toggleWishlist(p._id)}
                      className="w-10 h-10 border border-red-200 hover:bg-red-50 rounded-lg flex items-center justify-center text-red-500 transition-colors flex-shrink-0"
                      title="Remove from wishlist"
                    >
                      🗑
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
