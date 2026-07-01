'use client';
import { useState, useEffect } from 'react';
import { adminAPI, formatPrice } from '../../../lib/api';
import toast from 'react-hot-toast';

const STATUSES = ['placed', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];
const STATUS_COLORS = {
  placed: 'bg-blue-100 text-blue-700', confirmed: 'bg-indigo-100 text-indigo-700',
  packed: 'bg-yellow-100 text-yellow-700', shipped: 'bg-orange-100 text-orange-700',
  out_for_delivery: 'bg-purple-100 text-purple-700', delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getOrders({ status: filterStatus, search, page, limit: 15 });
      setOrders(data.orders);
      setTotalPages(data.pages);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [filterStatus, search, page]);

  const handleStatusUpdate = async (orderId, status) => {
    setUpdatingStatus(orderId);
    try {
      await adminAPI.updateOrderStatus(orderId, { status, message: `Order ${status} by admin` });
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status } : o));
      toast.success('Order status updated');
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-serif font-bold text-maroon-800">Orders</h1>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-5 flex flex-wrap gap-4">
        <input
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search order number..."
          className="input-field text-sm flex-1 min-w-[200px]"
        />
        <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-maroon-800 bg-white min-w-[160px]">
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1).replace('_', ' ')}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {['Order', 'Customer', 'Items', 'Total', 'Payment', 'Status', 'Date', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>{Array(8).fill(0).map((_, j) => <td key={j} className="px-4 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>)}</tr>
              )) : orders.map(order => (
                <>
                  <tr key={order._id} className="hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}>
                    <td className="px-4 py-4">
                      <span className="font-bold text-maroon-800 text-sm">#{order.orderNumber}</span>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-sm font-medium text-gray-800">{order.user?.name}</p>
                      <p className="text-xs text-gray-500">{order.user?.email}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm text-gray-600">{order.items?.length} item{order.items?.length !== 1 ? 's' : ''}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-semibold text-maroon-800 text-sm">{formatPrice(order.pricing?.total)}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${order.payment?.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {order.payment?.status} · {order.payment?.method}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'}`}>
                        {order.status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
                    </td>
                    <td className="px-4 py-4">
                      <select
                        value={order.status}
                        onChange={e => { e.stopPropagation(); handleStatusUpdate(order._id, e.target.value); }}
                        onClick={e => e.stopPropagation()}
                        disabled={updatingStatus === order._id}
                        className="border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-maroon-800 bg-white disabled:opacity-50"
                      >
                        {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                      </select>
                    </td>
                  </tr>

                  {/* Expanded row */}
                  {expandedOrder === order._id && (
                    <tr key={`${order._id}-expanded`}>
                      <td colSpan={8} className="px-4 py-4 bg-gray-50">
                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <h4 className="font-semibold text-gray-700 text-sm mb-3">Order Items</h4>
                            <div className="space-y-2">
                              {order.items?.map((item, i) => (
                                <div key={i} className="flex items-center gap-3 bg-white rounded-xl p-3 border border-gray-100">
                                  <img src={item.image} alt={item.name} className="w-10 h-12 object-cover rounded-lg bg-gray-100 flex-shrink-0" />
                                  <div className="flex-1">
                                    <p className="text-sm font-medium text-gray-800">{item.name}</p>
                                    <p className="text-xs text-gray-500">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                                  </div>
                                  <span className="text-sm font-bold text-maroon-800">{formatPrice(item.price * item.quantity)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="space-y-4">
                            <div className="bg-white rounded-xl p-4 border border-gray-100">
                              <h4 className="font-semibold text-gray-700 text-sm mb-2">Shipping Address</h4>
                              <p className="text-sm text-gray-600">{order.shippingAddress?.name}</p>
                              <p className="text-sm text-gray-600">{order.shippingAddress?.addressLine1}</p>
                              <p className="text-sm text-gray-600">{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</p>
                              <p className="text-sm text-gray-500">📞 {order.shippingAddress?.mobile}</p>
                            </div>
                            <div className="bg-white rounded-xl p-4 border border-gray-100">
                              <h4 className="font-semibold text-gray-700 text-sm mb-2">Pricing</h4>
                              <div className="space-y-1 text-sm">
                                <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatPrice(order.pricing?.subtotal)}</span></div>
                                <div className="flex justify-between text-gray-600"><span>Shipping</span><span>{order.pricing?.shipping === 0 ? 'FREE' : formatPrice(order.pricing?.shipping)}</span></div>
                                <div className="flex justify-between text-gray-600"><span>Tax</span><span>{formatPrice(order.pricing?.tax)}</span></div>
                                {order.pricing?.couponDiscount > 0 && <div className="flex justify-between text-green-600"><span>Coupon</span><span>−{formatPrice(order.pricing.couponDiscount)}</span></div>}
                                <div className="flex justify-between font-bold text-maroon-800 border-t pt-1"><span>Total</span><span>{formatPrice(order.pricing?.total)}</span></div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
          {!loading && orders.length === 0 && (
            <div className="text-center py-16 text-gray-400"><div className="text-4xl mb-2">📦</div><p>No orders found</p></div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 p-4 border-t border-gray-100">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${page === p ? 'bg-maroon-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >{p}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
