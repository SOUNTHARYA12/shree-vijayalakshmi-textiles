'use client';
import { useState, useEffect } from 'react';
import { adminAPI, formatPrice } from '../../lib/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import Link from 'next/link';

const STATUS_COLORS = {
  placed: 'bg-blue-100 text-blue-700',
  confirmed: 'bg-indigo-100 text-indigo-700',
  packed: 'bg-yellow-100 text-yellow-700',
  shipped: 'bg-orange-100 text-orange-700',
  out_for_delivery: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard()
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-4 gap-5">
          {[1,2,3,4].map(i => <div key={i} className="h-28 bg-white rounded-2xl animate-pulse" />)}
        </div>
        <div className="h-64 bg-white rounded-2xl animate-pulse" />
      </div>
    );
  }

  const chartData = (data?.monthlyRevenue || []).map(d => ({
    month: MONTHS[d._id.month - 1],
    revenue: d.revenue,
    orders: d.orders,
  }));

  const statCards = [
    { label: 'Total Revenue', value: formatPrice(data?.stats?.totalRevenue || 0), icon: '💰', color: 'bg-maroon-50 text-maroon-800', change: '+12%' },
    { label: 'Total Orders', value: (data?.stats?.totalOrders || 0).toLocaleString(), icon: '📦', color: 'bg-blue-50 text-blue-700', change: '+8%' },
    { label: 'Customers', value: (data?.stats?.totalUsers || 0).toLocaleString(), icon: '👥', color: 'bg-green-50 text-green-700', change: '+23%' },
    { label: 'Products', value: (data?.stats?.totalProducts || 0).toLocaleString(), icon: '👗', color: 'bg-gold-50 text-gold-700', change: 'Active' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-maroon-800">Dashboard</h1>
          <p className="text-gray-500 text-sm">Welcome back! Here's what's happening.</p>
        </div>
        <div className="text-sm text-gray-500">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map(s => (
          <div key={s.label} className={`${s.color} rounded-2xl p-5`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{s.icon}</span>
              <span className="text-xs font-medium bg-white/60 px-2 py-0.5 rounded-full">{s.change}</span>
            </div>
            <p className="text-2xl font-bold font-serif mb-0.5">{s.value}</p>
            <p className="text-sm opacity-70">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-5">Monthly Revenue</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
              <Tooltip formatter={v => formatPrice(v)} />
              <Bar dataKey="revenue" fill="#7B1C2E" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-5">Orders Over Time</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="orders" stroke="#C9A84C" strokeWidth={2} dot={{ fill: '#C9A84C' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">Recent Orders</h3>
            <Link href="/admin/orders" className="text-xs text-maroon-800 hover:underline">View all →</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {(data?.recentOrders || []).slice(0, 6).map(order => (
              <div key={order._id} className="px-5 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div>
                  <p className="text-sm font-semibold text-gray-800">#{order.orderNumber}</p>
                  <p className="text-xs text-gray-500">{order.user?.name} · {new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-maroon-800">{formatPrice(order.pricing?.total)}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'}`}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">Top Selling Products</h3>
            <Link href="/admin/products" className="text-xs text-maroon-800 hover:underline">View all →</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {(data?.topProducts || []).map((p, i) => (
              <div key={p._id} className="px-5 py-3 flex items-center gap-4">
                <span className="w-6 text-center text-sm font-bold text-gray-400">#{i+1}</span>
                <img src={p.images?.[0]?.url || ''} alt={p.name} className="w-10 h-12 object-cover rounded-lg bg-gray-100 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{p.name}</p>
                  <p className="text-xs text-gray-500">{p.soldCount} sold · ★{p.ratings}</p>
                </div>
                <span className="text-sm font-bold text-maroon-800">{formatPrice(p.price)}</span>
              </div>
            ))}
            {!data?.topProducts?.length && (
              <p className="px-5 py-8 text-center text-sm text-gray-400">No sales data yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Order Status Breakdown */}
      {data?.orderStatus?.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4">Order Status Breakdown</h3>
          <div className="flex flex-wrap gap-3">
            {data.orderStatus.map(s => (
              <div key={s._id} className={`px-4 py-2 rounded-xl text-sm font-medium ${STATUS_COLORS[s._id] || 'bg-gray-100 text-gray-600'}`}>
                {s._id}: <strong>{s.count}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
