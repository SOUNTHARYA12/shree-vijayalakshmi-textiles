'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore, useAuthStore } from '../../lib/store';
import { paymentAPI, formatPrice } from '../../lib/api';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { items, updateQuantity, removeItem } = useCartStore();
  const { user } = useAuthStore();
  const router = useRouter();
  const [couponCode, setCouponCode] = useState('');
  const [couponData, setCouponData] = useState(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const subtotal = items.reduce((sum, item) => {
    const price = item.product?.price || item.price;
    return sum + price * item.quantity;
  }, 0);
  const shipping = subtotal > 999 ? 0 : 99;
  const tax = Math.round(subtotal * 0.05);
  const couponDiscount = couponData?.discount || 0;
  const total = subtotal + shipping + tax - couponDiscount;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    try {
      const { data } = await paymentAPI.validateCoupon({ code: couponCode, amount: subtotal });
      setCouponData(data);
      toast.success(`Coupon applied! You save ${formatPrice(data.discount)}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
      setCouponData(null);
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleCheckout = () => {
    if (!user) {
      toast.error('Please login to proceed');
      router.push('/auth/login?redirect=/checkout');
      return;
    }
    router.push('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-8xl mb-6">🛒</div>
          <h2 className="text-2xl font-serif font-bold text-maroon-800 mb-3">Your cart is empty</h2>
          <p className="text-gray-500 mb-8">Discover our exquisite saree collections</p>
          <Link href="/products" className="btn-primary">Explore Collections</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-serif font-bold text-maroon-800 mb-8">Shopping Cart ({items.length} items)</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {items.map(item => {
                const product = item.product || {};
                const price = product.price || item.price;
                const image = product.images?.[0]?.url || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=200';

                return (
                  <motion.div
                    key={item.product?._id || item._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex gap-5"
                  >
                    <Link href={`/products/${product.slug || product._id}`}>
                      <div className="w-24 h-28 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                        <img src={image} alt={product.name} className="w-full h-full object-cover" />
                      </div>
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${product.slug || product._id}`}>
                        <h3 className="font-serif font-semibold text-gray-800 mb-1 hover:text-maroon-800 transition-colors line-clamp-2">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="text-xs text-gray-500 mb-2">{product.material || 'Premium Silk'}</p>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                          <button
                            onClick={() => updateQuantity(product._id, item.quantity - 1)}
                            className="w-9 h-9 flex items-center justify-center text-gray-500 hover:bg-maroon-50 transition-colors"
                          >−</button>
                          <span className="w-10 text-center text-sm font-semibold">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(product._id, item.quantity + 1)}
                            className="w-9 h-9 flex items-center justify-center text-gray-500 hover:bg-maroon-50 transition-colors"
                          >+</button>
                        </div>
                        <span className="font-bold text-maroon-800 text-lg">{formatPrice(price * item.quantity)}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => removeItem(product._id)}
                      className="text-gray-300 hover:text-red-500 transition-colors self-start mt-1"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-24">
              <h2 className="font-serif font-bold text-maroon-800 text-xl mb-5">Order Summary</h2>

              <div className="space-y-3 mb-5 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal ({items.length} items)</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>GST (5%)</span>
                  <span>{formatPrice(tax)}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-green-600 font-medium">
                    <span>Coupon ({couponData.coupon?.code})</span>
                    <span>−{formatPrice(couponDiscount)}</span>
                  </div>
                )}
                {shipping > 0 && (
                  <p className="text-xs text-gold-600 bg-gold-50 p-2 rounded-lg">
                    Add {formatPrice(999 - subtotal)} more for free shipping!
                  </p>
                )}
              </div>

              {/* Coupon */}
              <div className="mb-5">
                <div className="flex gap-2">
                  <input
                    value={couponCode}
                    onChange={e => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Coupon code"
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-maroon-800"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    disabled={applyingCoupon || !couponCode.trim()}
                    className="bg-maroon-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-maroon-700 transition-colors disabled:opacity-50"
                  >
                    {applyingCoupon ? '...' : 'Apply'}
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-1">Try: WELCOME10, FESTIVAL500, BRIDAL15</p>
              </div>

              <div className="border-t border-gray-100 pt-4 mb-6">
                <div className="flex justify-between font-bold text-lg">
                  <span className="text-gray-800">Total</span>
                  <span className="text-maroon-800">{formatPrice(total)}</span>
                </div>
              </div>

              <button onClick={handleCheckout} className="btn-primary w-full text-center text-base">
                Proceed to Checkout →
              </button>

              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
                <span>🔒</span>
                <span>SSL Secured & Safe Checkout</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
