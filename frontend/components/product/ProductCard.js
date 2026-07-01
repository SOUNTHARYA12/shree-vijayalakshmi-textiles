'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useCartStore, useWishlistStore } from '../../lib/store';
import { formatPrice } from '../../lib/api';

export default function ProductCard({ product, variant = 'light' }) {
  const { addToCart } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();

  const inWishlist = isInWishlist(product._id);
  const imageUrl = product.images?.[0]?.url || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&h=500&fit=crop';

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await addToCart(product._id, 1);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(product._id);
  };

  const isDark = variant === 'dark';

  return (
    <Link href={`/products/${product.slug || product._id}`}>
      <div className={`group relative rounded-2xl overflow-hidden transition-all duration-500 hover:-translate-y-1 ${
        isDark
          ? 'bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/15'
          : 'bg-white shadow-lg hover:shadow-2xl'
      }`}>
        {/* Image */}
        <div className="relative overflow-hidden aspect-[3/4]">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1">
            {product.discount > 0 && (
              <span className="bg-maroon-800 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                -{product.discount}%
              </span>
            )}
            {product.isBridal && (
              <span className="bg-gold-500 text-maroon-900 text-xs font-bold px-2 py-0.5 rounded-full">
                Bridal
              </span>
            )}
            {product.isNewArrival && (
              <span className="bg-green-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                New
              </span>
            )}
          </div>

          {/* Wishlist button */}
          <button
            onClick={handleWishlist}
            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
              inWishlist
                ? 'bg-maroon-800 text-white'
                : 'bg-white/80 text-gray-500 hover:bg-maroon-800 hover:text-white'
            }`}
          >
            <svg className="w-4 h-4" fill={inWishlist ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>

          {/* Quick add overlay */}
          <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button
              onClick={handleAddToCart}
              className="w-full bg-maroon-800 hover:bg-maroon-700 text-white py-3 text-sm font-semibold transition-colors"
            >
              Add to Cart
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-3">
          <p className={`text-xs mb-1 ${isDark ? 'text-gold-300' : 'text-gold-600'}`}>
            {product.material || 'Premium Silk'}
          </p>
          <h3 className={`font-serif font-semibold text-sm leading-tight mb-2 line-clamp-2 ${
            isDark ? 'text-white' : 'text-gray-800'
          }`}>
            {product.name}
          </h3>

          {/* Rating */}
          {product.ratings > 0 && (
            <div className="flex items-center gap-1 mb-2">
              <div className="flex text-gold-400 text-xs">
                {'★'.repeat(Math.round(product.ratings))}{'☆'.repeat(5 - Math.round(product.ratings))}
              </div>
              <span className={`text-xs ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                ({product.numReviews || 0})
              </span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className={`font-bold text-base ${isDark ? 'text-gold-400' : 'text-maroon-800'}`}>
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className={`text-xs line-through ${isDark ? 'text-gray-400' : 'text-gray-400'}`}>
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
