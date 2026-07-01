'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { adminAPI, formatPrice } from '../../../lib/api';
import toast from 'react-hot-toast';

const EMPTY_COUPON = {
  code: '', description: '', type: 'percentage', value: '',
  minOrderAmount: '', maxDiscount: '', usageLimit: 100,
  startDate: new Date().toISOString().split('T')[0],
  endDate: '', isActive: true
};

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editCoupon, setEditCoupon] = useState(null);
  const [form, setForm] = useState(EMPTY_COUPON);
  const [saving, setSaving] = useState(false);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getCoupons();
      setCoupons(data.coupons);
    } catch {
      toast.error('Failed to load coupons');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCoupons(); }, []);

  const handleEdit = (c) => {
    setEditCoupon(c);
    setForm({
      ...c,
      startDate: new Date(c.startDate).toISOString().split('T')[0],
      endDate: new Date(c.endDate).toISOString().split('T')[0],
    });
    setShowForm(true);
  };

  const handleNew = () => {
    setEditCoupon(null);
    setForm(EMPTY_COUPON);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        value: Number(form.value),
        minOrderAmount: Number(form.minOrderAmount) || 0,
        maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : undefined,
        usageLimit: Number(form.usageLimit),
        code: form.code.toUpperCase(),
      };
      if (editCoupon) {
        await adminAPI.updateCoupon(editCoupon._id, payload);
        toast.success('Coupon updated!');
      } else {
        await adminAPI.createCoupon(payload);
        toast.success('Coupon created!');
      }
      setShowForm(false);
      fetchCoupons();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save coupon');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, code) => {
    if (!confirm(`Delete coupon "${code}"?`)) return;
    try {
      await adminAPI.deleteCoupon(id);
      toast.success('Coupon deleted');
      fetchCoupons();
    } catch {
      toast.error('Failed to delete coupon');
    }
  };

  const handleToggle = async (id, isActive) => {
    try {
      await adminAPI.updateCoupon(id, { isActive: !isActive });
      setCoupons(prev => prev.map(c => c._id === id ? { ...c, isActive: !isActive } : c));
      toast.success(`Coupon ${!isActive ? 'activated' : 'deactivated'}`);
    } catch {
      toast.error('Failed to update coupon');
    }
  };

  const setFE = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-bold text-maroon-800">Coupons</h1>
          <p className="text-gray-500 text-sm">{coupons.length} coupons total</p>
        </div>
        <button onClick={handleNew} className="btn-primary flex items-center gap-2">
          <span className="text-lg">+</span> Create Coupon
        </button>
      </div>

      {/* Coupon Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="h-44 bg-white rounded-2xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {coupons.map(coupon => {
            const isExpired = new Date(coupon.endDate) < new Date();
            return (
              <div key={coupon._id} className={`bg-white rounded-2xl shadow-sm border overflow-hidden transition-all ${
                !coupon.isActive || isExpired ? 'border-gray-200 opacity-60' : 'border-gray-100 hover:shadow-md'
              }`}>
                {/* Coupon Header */}
                <div className="bg-gradient-luxury p-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-2xl font-bold font-serif tracking-wider text-white">{coupon.code}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      isExpired ? 'bg-red-200 text-red-800' : coupon.isActive ? 'bg-green-200 text-green-800' : 'bg-gray-200 text-gray-700'
                    }`}>
                      {isExpired ? 'Expired' : coupon.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-gold-300 text-sm">{coupon.description}</p>
                </div>

                {/* Coupon Details */}
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Discount</span>
                    <span className="font-bold text-maroon-800">
                      {coupon.type === 'percentage' ? `${coupon.value}%` : formatPrice(coupon.value)} off
                      {coupon.maxDiscount ? ` (max ${formatPrice(coupon.maxDiscount)})` : ''}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Min Order</span>
                    <span className="text-gray-700">{coupon.minOrderAmount ? formatPrice(coupon.minOrderAmount) : 'No minimum'}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Usage</span>
                    <span className="text-gray-700">{coupon.usedCount} / {coupon.usageLimit}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Valid Until</span>
                    <span className={`text-gray-700 ${isExpired ? 'text-red-500' : ''}`}>
                      {new Date(coupon.endDate).toLocaleDateString('en-IN')}
                    </span>
                  </div>

                  {/* Usage progress bar */}
                  <div className="mt-2">
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-luxury rounded-full transition-all"
                        style={{ width: `${Math.min(100, (coupon.usedCount / coupon.usageLimit) * 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{coupon.usageLimit - coupon.usedCount} uses remaining</p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <button onClick={() => handleEdit(coupon)}
                      className="flex-1 text-xs bg-maroon-50 text-maroon-800 hover:bg-maroon-100 py-2 rounded-lg font-medium transition-colors">
                      Edit
                    </button>
                    <button onClick={() => handleToggle(coupon._id, coupon.isActive)}
                      className={`flex-1 text-xs py-2 rounded-lg font-medium transition-colors ${
                        coupon.isActive ? 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100' : 'bg-green-50 text-green-700 hover:bg-green-100'
                      }`}>
                      {coupon.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button onClick={() => handleDelete(coupon._id, coupon.code)}
                      className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-3 py-2 rounded-lg font-medium transition-colors">
                      🗑
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {coupons.length === 0 && !loading && (
            <div className="col-span-3 text-center py-16 text-gray-400 bg-white rounded-2xl">
              <div className="text-5xl mb-3">🏷️</div>
              <p>No coupons yet. Create your first coupon!</p>
            </div>
          )}
        </div>
      )}

      {/* Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={e => e.target === e.currentTarget && setShowForm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="bg-gradient-luxury p-5 flex items-center justify-between">
                <h2 className="font-serif font-bold text-white text-xl">
                  {editCoupon ? 'Edit Coupon' : 'Create Coupon'}
                </h2>
                <button onClick={() => setShowForm(false)} className="text-white/70 hover:text-white text-2xl leading-none">×</button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Coupon Code *</label>
                    <input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                      required className="input-field text-sm font-bold tracking-wider" placeholder="WELCOME10" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Type *</label>
                    <select value={form.type} onChange={setFE('type')} className="input-field text-sm">
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Amount (₹)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Description</label>
                  <input value={form.description} onChange={setFE('description')} className="input-field text-sm" placeholder="10% off on first order" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">
                      Value * ({form.type === 'percentage' ? '%' : '₹'})
                    </label>
                    <input type="number" value={form.value} onChange={setFE('value')} required min={0}
                      max={form.type === 'percentage' ? 100 : undefined} className="input-field text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">
                      {form.type === 'percentage' ? 'Max Discount (₹)' : 'N/A'}
                    </label>
                    <input type="number" value={form.maxDiscount} onChange={setFE('maxDiscount')}
                      disabled={form.type === 'fixed'}
                      placeholder={form.type === 'percentage' ? '1000' : '—'}
                      className="input-field text-sm disabled:bg-gray-50 disabled:text-gray-400" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Min Order Amount (₹)</label>
                    <input type="number" value={form.minOrderAmount} onChange={setFE('minOrderAmount')}
                      min={0} placeholder="0" className="input-field text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Usage Limit</label>
                    <input type="number" value={form.usageLimit} onChange={setFE('usageLimit')}
                      min={1} required className="input-field text-sm" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Start Date</label>
                    <input type="date" value={form.startDate} onChange={setFE('startDate')} className="input-field text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">End Date *</label>
                    <input type="date" value={form.endDate} onChange={setFE('endDate')} required className="input-field text-sm" />
                  </div>
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
                    className="accent-maroon-800 w-4 h-4" />
                  <span className="text-sm text-gray-700 font-medium">Active (visible to customers)</span>
                </label>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="flex-1 btn-outline">Cancel</button>
                  <button type="submit" disabled={saving} className="flex-1 btn-primary disabled:opacity-60">
                    {saving ? 'Saving...' : editCoupon ? 'Update' : 'Create Coupon'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
