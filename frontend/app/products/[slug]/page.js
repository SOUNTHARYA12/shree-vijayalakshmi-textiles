'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import ProductCard from '../../../components/product/ProductCard';
import { productAPI, reviewAPI, formatPrice } from '../../../lib/api';
import { useCartStore, useWishlistStore, useAuthStore } from '../../../lib/store';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const router = useRouter();
  const { addToCart } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const { user } = useAuthStore();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [prodRes, revRes] = await Promise.all([
          productAPI.getOne(slug),
          reviewAPI.getForProduct(slug).catch(() => ({ data: { reviews: [] } }))
        ]);
        setProduct(prodRes.data.product);
        setRelated(prodRes.data.related || []);
        setReviews(revRes.data.reviews || []);
      } catch {
        toast.error('Product not found');
        router.push('/products');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  const handleAddToCart = async () => {
    await addToCart(product._id, quantity);
  };

  const handleBuyNow = async () => {
    const added = await addToCart(product._id, quantity);
    if (added) router.push('/cart');
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Login to submit a review'); return; }
    setSubmittingReview(true);
    try {
      await reviewAPI.create({ product: product._id, ...reviewForm });
      toast.success('Review submitted!');
      const res = await reviewAPI.getForProduct(product._id);
      setReviews(res.data.reviews);
      setReviewForm({ rating: 5, title: '', comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const inWishlist = product ? isInWishlist(product._id) : false;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-12 animate-pulse">
          <div className="aspect-[3/4] bg-gray-200 rounded-2xl" />
          <div className="space-y-4 pt-4">
            {[...Array(6)].map((_, i) => <div key={i} className={`h-${4 + i} bg-gray-200 rounded w-${[3,4,2,5,3,4][i]}/5`} />)}
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const images = product.images?.length ? product.images : [{ url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800' }];

  return (
    <div className="min-h-screen bg-ivory">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100 py-3 px-4">
        <div className="max-w-7xl mx-auto text-sm text-gray-500 flex items-center gap-2">
          <a href="/" className="hover:text-maroon-800 transition-colors">Home</a>
          <span>/</span>
          <a href="/products" className="hover:text-maroon-800 transition-colors">Collections</a>
          <span>/</span>
          <span className="text-maroon-800 truncate">{product.name}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid md:grid-cols-2 gap-12">
          {/* Images */}
          <div>
            {/* Main image */}
            <div className="relative overflow-hidden rounded-2xl aspect-[3/4] bg-white shadow-luxury mb-4 group">
              <motion.img
                key={activeImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                src={images[activeImage]?.url}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              {product.discount > 0 && (
                <span className="absolute top-4 left-4 bg-maroon-800 text-white text-sm font-bold px-3 py-1 rounded-full">
                  -{product.discount}% OFF
                </span>
              )}
              {/* Wishlist */}
              <button
                onClick={() => toggleWishlist(product._id)}
                className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-md ${
                  inWishlist ? 'bg-maroon-800 text-white' : 'bg-white text-gray-500 hover:bg-maroon-800 hover:text-white'
                }`}
              >
                <svg className="w-5 h-5" fill={inWishlist ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                      activeImage === i ? 'border-maroon-800 shadow-gold' : 'border-gray-200 hover:border-maroon-400'
                    }`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="py-2">
            <p className="text-gold-600 font-serif italic text-sm mb-1">{product.category?.name || 'Premium Collection'}</p>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 mb-3">{product.name}</h1>

            {/* Rating */}
            {product.ratings > 0 && (
              <div className="flex items-center gap-3 mb-4">
                <div className="flex text-gold-400 text-lg">{'★'.repeat(Math.round(product.ratings))}</div>
                <span className="text-sm text-gray-500">{product.ratings} ({product.numReviews} reviews)</span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-4 mb-6 p-4 bg-maroon-50 rounded-xl">
              <span className="text-3xl font-bold text-maroon-800">{formatPrice(product.price)}</span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-xl text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>
                  <span className="bg-green-100 text-green-700 text-sm font-bold px-2 py-0.5 rounded">
                    Save {formatPrice(product.originalPrice - product.price)}
                  </span>
                </>
              )}
            </div>

            {/* Quick details */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {[
                ['Material', product.material],
                ['Length', product.length || '6 meters'],
                ['Origin', product.origin],
                ['Blouse', product.blouseIncluded ? 'Included' : 'Not included'],
              ].filter(([_, v]) => v).map(([label, value]) => (
                <div key={label} className="bg-white rounded-lg p-3 border border-gray-100">
                  <p className="text-xs text-gray-500 mb-0.5">{label}</p>
                  <p className="text-sm font-medium text-gray-800">{value}</p>
                </div>
              ))}
            </div>

            {/* Color swatches */}
            {product.color?.length > 0 && (
              <div className="mb-5">
                <p className="text-sm font-medium text-gray-700 mb-2">Colors: <span className="text-gold-600">{product.color.join(', ')}</span></p>
              </div>
            )}

            {/* Stock */}
            <div className="flex items-center gap-2 mb-5">
              {product.stock > 0 ? (
                <>
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-sm text-green-700 font-medium">
                    {product.stock < 10 ? `Only ${product.stock} left!` : 'In Stock'}
                  </span>
                </>
              ) : (
                <>
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  <span className="text-sm text-red-600 font-medium">Out of Stock</span>
                </>
              )}
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-6">
              <label className="text-sm font-medium text-gray-700">Quantity:</label>
              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-maroon-50 transition-colors">
                  −
                </button>
                <span className="w-12 text-center font-semibold text-gray-800">{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))} className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-maroon-50 transition-colors">
                  +
                </button>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex gap-3 mb-6">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex-1 btn-outline text-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add to Cart
              </button>
              <button
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                className="flex-1 btn-primary text-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Buy Now
              </button>
            </div>

            {/* WhatsApp */}
            <a
              href={`https://wa.me/919876543210?text=Hi! I'm interested in "${product.name}" (₹${product.price}). Please share more details.`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full bg-green-50 hover:bg-green-100 border border-green-200 text-green-700 py-3 rounded-xl transition-colors text-sm font-medium"
            >
              💬 Order via WhatsApp
            </a>
          </div>
        </div>

        {/* Tabs: Description, Details, Reviews */}
        <div className="mt-16">
          <div className="flex gap-1 border-b border-gray-200 mb-8 overflow-x-auto">
            {['description', 'details', 'reviews'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 text-sm font-medium capitalize whitespace-nowrap transition-all border-b-2 -mb-px ${
                  activeTab === tab
                    ? 'border-maroon-800 text-maroon-800'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab === 'reviews' ? `Reviews (${reviews.length})` : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {activeTab === 'description' && (
            <div className="max-w-3xl prose prose-gray">
              <p className="text-gray-700 leading-relaxed text-base">{product.description}</p>
              {product.shortDescription && (
                <p className="text-gray-600 mt-4 italic border-l-4 border-gold-400 pl-4">{product.shortDescription}</p>
              )}
            </div>
          )}

          {activeTab === 'details' && (
            <div className="max-w-2xl">
              <table className="w-full">
                <tbody className="divide-y divide-gray-100">
                  {[
                    ['Material', product.material],
                    ['Length', product.length],
                    ['Width', product.width],
                    ['Weight', product.weight],
                    ['Origin', product.origin],
                    ['Occasion', product.occasion?.join(', ')],
                    ['Color', product.color?.join(', ')],
                    ['Blouse Included', product.blouseIncluded ? 'Yes' : 'No'],
                    ['Blouse Details', product.blouseDetails],
                    ['Care Instructions', product.careInstructions],
                    ['SKU', product.sku],
                  ].filter(([_, v]) => v).map(([label, value]) => (
                    <tr key={label}>
                      <td className="py-3 pr-6 text-sm font-medium text-gray-600 w-40">{label}</td>
                      <td className="py-3 text-sm text-gray-800">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="max-w-3xl">
              {/* Review summary */}
              {reviews.length > 0 && (
                <div className="bg-maroon-50 rounded-2xl p-6 mb-8 flex items-center gap-8">
                  <div className="text-center">
                    <p className="text-5xl font-bold text-maroon-800">{product.ratings?.toFixed(1)}</p>
                    <div className="flex text-gold-400 text-xl my-1 justify-center">{'★'.repeat(Math.round(product.ratings))}</div>
                    <p className="text-sm text-gray-500">{reviews.length} reviews</p>
                  </div>
                </div>
              )}

              {/* Review list */}
              <div className="space-y-5 mb-10">
                {reviews.map(review => (
                  <div key={review._id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-maroon-100 rounded-full flex items-center justify-center">
                          <span className="text-maroon-800 font-bold">{review.user?.name?.[0] || 'U'}</span>
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-gray-800">{review.user?.name || 'Anonymous'}</p>
                          {review.isVerifiedPurchase && <p className="text-xs text-green-600">✓ Verified Purchase</p>}
                        </div>
                      </div>
                      <div className="text-gold-400">{'★'.repeat(review.rating)}</div>
                    </div>
                    {review.title && <p className="font-semibold text-gray-800 mb-1">{review.title}</p>}
                    <p className="text-gray-600 text-sm leading-relaxed">{review.comment}</p>
                  </div>
                ))}
                {reviews.length === 0 && (
                  <p className="text-gray-500 text-center py-8">No reviews yet. Be the first to review this saree!</p>
                )}
              </div>

              {/* Add review */}
              {user && (
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                  <h3 className="font-serif font-bold text-maroon-800 text-lg mb-5">Write a Review</h3>
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">Rating</label>
                      <div className="flex gap-1">
                        {[1,2,3,4,5].map(s => (
                          <button key={s} type="button" onClick={() => setReviewForm(f => ({ ...f, rating: s }))}
                            className={`text-2xl transition-colors ${s <= reviewForm.rating ? 'text-gold-400' : 'text-gray-300'}`}
                          >★</button>
                        ))}
                      </div>
                    </div>
                    <input
                      placeholder="Review title (optional)"
                      value={reviewForm.title}
                      onChange={e => setReviewForm(f => ({ ...f, title: e.target.value }))}
                      className="input-field"
                    />
                    <textarea
                      placeholder="Share your experience with this saree..."
                      value={reviewForm.comment}
                      onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                      required
                      rows={4}
                      className="input-field resize-none"
                    />
                    <button type="submit" disabled={submittingReview} className="btn-primary w-full">
                      {submittingReview ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-20">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-gold-600 font-serif italic">You may also like</p>
                <h2 className="text-2xl font-serif font-bold text-maroon-800">Similar Sarees</h2>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {related.slice(0, 8).map(p => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
