'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { orderAPI, formatPrice } from '../../lib/api';
import { useAuthStore } from '../../lib/store';

const STATUS_STEPS = ['placed', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered'];
const STATUS_LABELS = {
  placed: 'Order Placed',
  confirmed: 'Confirmed',
  packed: 'Packed',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  return_requested: 'Return Requested',
  returned: 'Returned',
};
const STATUS_ICONS = {
  placed: '📋', confirmed: '✅', packed: '📦',
  shipped: '🚚', out_for_delivery: '🏍️', delivered: '🎉',
  cancelled: '❌', return_requested: '↩️', returned: '↩️',
};
const STATUS_COLORS = {
  placed: 'bg-blue-100 text-blue-700',
  confirmed: 'bg-indigo-100 text-indigo-700',
  packed: 'bg-yellow-100 text-yellow-700',
  shipped: 'bg-orange-100 text-orange-700',
  out_for_delivery: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  return_requested: 'bg-gray-100 text-gray-700',
  returned: 'bg-gray-100 text-gray-700',
};

export default function OrdersPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    if (!user) { router.push('/auth/login'); return; }
    orderAPI.getAll()
      .then(r => setOrders(r.data.orders))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory py-10 px-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {[1,2,3].map(i => (
            <div key={i} className="bg-white rounded-2xl p-6 shadow-sm animate-pulse">
              <div className="h-5 bg-gray-200 rounded w-1/3 mb-4" />
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-2" />
              <div className="h-4 bg-gray-200 rounded w-1/4" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-8xl mb-6">📦</div>
          <h2 className="text-2xl font-serif font-bold text-maroon-800 mb-3">No orders yet</h2>
          <p className="text-gray-500 mb-8">Start shopping our exquisite saree collections</p>
          <Link href="/products" className="btn-primary">Explore Collections</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-gold-600 font-serif italic text-sm">Your</p>
            <h1 className="text-3xl font-serif font-bold text-maroon-800">Order History</h1>
          </div>
          <span className="text-gray-500 text-sm">{orders.length} orders</span>
        </div>

        <div className="space-y-4">
          {orders.map((order, idx) => {
            const isExpanded = expandedOrder === order._id;
            const currentStepIdx = STATUS_STEPS.indexOf(order.status);
            const isActive = !['cancelled', 'return_requested', 'returned'].includes(order.status);

            return (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.07 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
              >
                {/* Order header */}
                <div
                  className="p-5 cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => setExpandedOrder(isExpanded ? null : order._id)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-bold text-maroon-800">#{order.orderNumber}</span>
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_COLORS[order.status]}`}>
                          {STATUS_ICONS[order.status]} {STATUS_LABELS[order.status]}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                        {' · '}{order.items?.length} item{order.items?.length !== 1 ? 's' : ''}
                        {' · '}<span className="capitalize">{order.payment?.method}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg text-maroon-800">{formatPrice(order.pricing?.total)}</p>
                      <p className={`text-xs font-medium ${order.payment?.status === 'paid' ? 'text-green-600' : 'text-yellow-600'}`}>
                        {order.payment?.status === 'paid' ? '✓ Paid' : order.payment?.method === 'cod' ? 'COD' : 'Pending'}
                      </p>
                    </div>
                  </div>

                  {/* Item thumbnails preview */}
                  <div className="flex gap-2 mt-3">
                    {(order.items || []).slice(0, 4).map((item, i) => (
                      <img key={i} src={item.image || ''} alt={item.name}
                        className="w-12 h-14 object-cover rounded-lg bg-gray-100 border border-gray-200" />
                    ))}
                    {order.items?.length > 4 && (
                      <div className="w-12 h-14 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center text-xs text-gray-500">
                        +{order.items.length - 4}
                      </div>
                    )}
                    <div className="ml-auto flex items-center text-sm text-maroon-800 font-medium">
                      {isExpanded ? '↑ Less' : '↓ More'}
                    </div>
                  </div>
                </div>

                {/* Expanded details */}
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border-t border-gray-100"
                  >
                    <div className="p-5">
                      {/* Tracking steps */}
                      {isActive && (
                        <div className="mb-6">
                          <h3 className="font-semibold text-gray-800 text-sm mb-4">Order Tracking</h3>
                          <div className="relative">
                            <div className="absolute top-4 left-4 right-4 h-0.5 bg-gray-200">
                              <div
                                className="h-full bg-gradient-luxury transition-all duration-700"
                                style={{ width: `${Math.max(0, (currentStepIdx / (STATUS_STEPS.length - 1)) * 100)}%` }}
                              />
                            </div>
                            <div className="flex justify-between relative">
                              {STATUS_STEPS.map((step, i) => {
                                const done = i <= currentStepIdx;
                                const current = i === currentStepIdx;
                                return (
                                  <div key={step} className="flex flex-col items-center gap-2" style={{ width: `${100/STATUS_STEPS.length}%` }}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm z-10 transition-all ${
                                      done ? 'bg-maroon-800 text-white shadow-gold' : 'bg-gray-200 text-gray-400'
                                    } ${current ? 'ring-4 ring-maroon-200 scale-110' : ''}`}>
                                      {done ? '✓' : i + 1}
                                    </div>
                                    <span className={`text-xs text-center leading-tight hidden sm:block ${done ? 'text-maroon-800 font-medium' : 'text-gray-400'}`}>
                                      {STATUS_LABELS[step].replace(' ', '\n')}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Order items */}
                      <div className="space-y-3 mb-5">
                        {order.items?.map((item, i) => (
                          <div key={i} className="flex gap-4 items-center p-3 bg-gray-50 rounded-xl">
                            <img src={item.image || ''} alt={item.name}
                              className="w-16 h-20 object-cover rounded-lg bg-gray-200 flex-shrink-0" />
                            <div className="flex-1">
                              <p className="font-medium text-gray-800 text-sm">{item.name}</p>
                              <p className="text-xs text-gray-500 mt-0.5">Qty: {item.quantity}</p>
                            </div>
                            <span className="font-semibold text-maroon-800">{formatPrice(item.price * item.quantity)}</span>
                          </div>
                        ))}
                      </div>

                      {/* Shipping & Pricing */}
                      <div className="grid md:grid-cols-2 gap-5">
                        <div className="bg-gray-50 rounded-xl p-4">
                          <h4 className="font-semibold text-gray-700 text-sm mb-3">Delivery Address</h4>
                          <p className="text-sm font-medium text-gray-800">{order.shippingAddress?.name}</p>
                          <p className="text-sm text-gray-600">{order.shippingAddress?.addressLine1}</p>
                          {order.shippingAddress?.addressLine2 && <p className="text-sm text-gray-600">{order.shippingAddress.addressLine2}</p>}
                          <p className="text-sm text-gray-600">{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</p>
                          <p className="text-sm text-gray-500 mt-1">📞 {order.shippingAddress?.mobile}</p>
                        </div>

                        <div className="bg-gray-50 rounded-xl p-4">
                          <h4 className="font-semibold text-gray-700 text-sm mb-3">Price Breakdown</h4>
                          <div className="space-y-1.5 text-sm">
                            <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatPrice(order.pricing?.subtotal)}</span></div>
                            <div className="flex justify-between text-gray-600"><span>Shipping</span><span>{order.pricing?.shipping === 0 ? 'FREE' : formatPrice(order.pricing?.shipping)}</span></div>
                            <div className="flex justify-between text-gray-600"><span>Tax</span><span>{formatPrice(order.pricing?.tax)}</span></div>
                            {order.pricing?.couponDiscount > 0 && (
                              <div className="flex justify-between text-green-600"><span>Coupon</span><span>−{formatPrice(order.pricing.couponDiscount)}</span></div>
                            )}
                            <div className="flex justify-between font-bold text-maroon-800 border-t border-gray-200 pt-1.5 mt-1.5">
                              <span>Total</span><span>{formatPrice(order.pricing?.total)}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-3 mt-5">
                        <Link href={`/orders/${order._id}`} className="btn-outline text-sm py-2 px-4">
                          View Details
                        </Link>
                        {['placed', 'confirmed'].includes(order.status) && (
                          <button
                            onClick={async () => {
                              if (!confirm('Cancel this order?')) return;
                              await orderAPI.cancel(order._id, 'Cancelled by customer');
                              setOrders(prev => prev.map(o => o._id === order._id ? { ...o, status: 'cancelled' } : o));
                            }}
                            className="text-red-600 border border-red-200 hover:bg-red-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                          >
                            Cancel Order
                          </button>
                        )}
                        {order.status === 'delivered' && (
                          <Link href={`/products?keyword=${encodeURIComponent(order.items?.[0]?.name || '')}`}
                            className="text-maroon-800 border border-maroon-200 hover:bg-maroon-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                          >
                            Buy Again
                          </Link>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
