'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { categoryAPI } from '../../../lib/api';
import toast from 'react-hot-toast';

const EMPTY_FORM = { name: '', description: '', sortOrder: 0, isActive: true };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editCat, setEditCat] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const { data } = await categoryAPI.getAll();
      setCategories(data.categories);
    } catch {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleNew = () => { setEditCat(null); setForm(EMPTY_FORM); setShowForm(true); };
  const handleEdit = (c) => { setEditCat(c); setForm({ name: c.name, description: c.description || '', sortOrder: c.sortOrder || 0, isActive: c.isActive }); setShowForm(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editCat) {
        await categoryAPI.update(editCat._id, form);
        toast.success('Category updated!');
      } else {
        await categoryAPI.create(form);
        toast.success('Category created!');
      }
      setShowForm(false);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  const setFE = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-bold text-maroon-800">Categories</h1>
          <p className="text-gray-500 text-sm">{categories.length} categories</p>
        </div>
        <button onClick={handleNew} className="btn-primary flex items-center gap-2">
          <span className="text-lg">+</span> Add Category
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {['Name', 'Slug', 'Description', 'Sort Order', 'Status', 'Actions'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>{Array(6).fill(0).map((_, j) => <td key={j} className="px-5 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>)}</tr>
            )) : categories.map(cat => (
              <tr key={cat._id} className="hover:bg-gray-50 transition-colors">
                <td className="px-5 py-4 font-medium text-gray-800 text-sm">{cat.name}</td>
                <td className="px-5 py-4 text-xs text-gray-500 font-mono">{cat.slug}</td>
                <td className="px-5 py-4 text-sm text-gray-600 max-w-xs truncate">{cat.description || '—'}</td>
                <td className="px-5 py-4 text-sm text-gray-600">{cat.sortOrder}</td>
                <td className="px-5 py-4">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${cat.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {cat.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <button onClick={() => handleEdit(cat)}
                    className="text-xs bg-maroon-50 text-maroon-800 hover:bg-maroon-100 px-3 py-1.5 rounded-lg transition-colors font-medium">
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && categories.length === 0 && (
          <div className="text-center py-16 text-gray-400"><div className="text-4xl mb-2">📂</div><p>No categories yet</p></div>
        )}
      </div>

      {/* Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={e => e.target === e.currentTarget && setShowForm(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="bg-gradient-luxury p-5 flex items-center justify-between">
                <h2 className="font-serif font-bold text-white text-xl">{editCat ? 'Edit Category' : 'New Category'}</h2>
                <button onClick={() => setShowForm(false)} className="text-white/70 hover:text-white text-2xl leading-none">×</button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Category Name *</label>
                  <input value={form.name} onChange={setFE('name')} required placeholder="e.g. Kanchipuram Silk" className="input-field text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Description</label>
                  <textarea value={form.description} onChange={setFE('description')} rows={3} className="input-field text-sm resize-none" placeholder="Brief description..." />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Sort Order</label>
                  <input type="number" value={form.sortOrder} onChange={setFE('sortOrder')} min={0} className="input-field text-sm" />
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} className="accent-maroon-800 w-4 h-4" />
                  <span className="text-sm text-gray-700">Active</span>
                </label>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="flex-1 btn-outline">Cancel</button>
                  <button type="submit" disabled={saving} className="flex-1 btn-primary disabled:opacity-60">
                    {saving ? 'Saving...' : editCat ? 'Update' : 'Create'}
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
