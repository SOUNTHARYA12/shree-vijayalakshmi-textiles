'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { productAPI, categoryAPI, formatPrice } from '../../../lib/api';
import toast from 'react-hot-toast';

const EMPTY_FORM = {
  name: '', description: '', shortDescription: '', category: '',
  price: '', originalPrice: '', material: '', color: [], occasion: [],
  length: '', blouseIncluded: false, careInstructions: '', origin: 'India',
  stock: '', sku: '', tags: '', isFeatured: false, isNewArrival: false,
  isTrending: false, isBestseller: false, isBridal: false,
  images: [{ url: '', alt: '' }]
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await productAPI.getAll({ keyword: search, page, limit: 15 });
      setProducts(data.products);
      setPagination(data.pagination);
    } catch (e) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    categoryAPI.getAll().then(r => setCategories(r.data.categories)).catch(console.error);
  }, []);

  useEffect(() => { fetchProducts(); }, [search, page]);

  const handleEdit = (p) => {
    setEditProduct(p);
    setForm({
      ...p,
      tags: p.tags?.join(', ') || '',
      images: p.images?.length ? p.images : [{ url: '', alt: '' }]
    });
    setShowForm(true);
  };

  const handleNew = () => {
    setEditProduct(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()) : [],
        price: Number(form.price),
        originalPrice: Number(form.originalPrice) || undefined,
        stock: Number(form.stock),
        images: form.images.filter(i => i.url)
      };
      if (editProduct) {
        await productAPI.update(editProduct._id, payload);
        toast.success('Product updated!');
      } else {
        await productAPI.create(payload);
        toast.success('Product created!');
      }
      setShowForm(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Remove "${name}"?`)) return;
    try {
      await productAPI.delete(id);
      toast.success('Product removed');
      fetchProducts();
    } catch {
      toast.error('Failed to remove product');
    }
  };

  const setF = k => v => setForm(f => ({ ...f, [k]: v }));
  const setFE = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-bold text-maroon-800">Products</h1>
          <p className="text-gray-500 text-sm">{pagination.total || 0} products total</p>
        </div>
        <button onClick={handleNew} className="btn-primary flex items-center gap-2">
          <span className="text-lg">+</span> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-5">
        <input
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search products..."
          className="input-field text-sm"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Product</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Category</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Price</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Stock</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Tags</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    {[1,2,3,4,5,6].map(j => <td key={j} className="px-5 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>)}
                  </tr>
                ))
              ) : products.map(p => (
                <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img src={p.images?.[0]?.url || ''} alt={p.name} className="w-10 h-12 object-cover rounded-lg bg-gray-100 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-gray-800 text-sm line-clamp-1 max-w-[200px]">{p.name}</p>
                        <p className="text-xs text-gray-500">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-600">{p.category?.name || '—'}</td>
                  <td className="px-4 py-4">
                    <span className="font-semibold text-maroon-800 text-sm">{formatPrice(p.price)}</span>
                    {p.discount > 0 && <span className="ml-1 text-xs text-green-600">-{p.discount}%</span>}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`text-sm font-medium ${p.stock <= 5 ? 'text-red-600' : p.stock <= 15 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {p.stock} {p.stock <= 5 && p.stock > 0 ? '⚠️' : p.stock === 0 ? '❌' : ''}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-1">
                      {p.isFeatured && <span className="text-xs bg-maroon-100 text-maroon-700 px-1.5 py-0.5 rounded">Featured</span>}
                      {p.isNewArrival && <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">New</span>}
                      {p.isBridal && <span className="text-xs bg-gold-100 text-gold-700 px-1.5 py-0.5 rounded">Bridal</span>}
                      {p.isTrending && <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">Trending</span>}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(p)} className="text-xs bg-maroon-50 text-maroon-800 hover:bg-maroon-100 px-3 py-1.5 rounded-lg transition-colors font-medium">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(p._id, p.name)} className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors font-medium">
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && products.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <div className="text-4xl mb-2">👗</div>
              <p>No products found</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex justify-center gap-2 p-4 border-t border-gray-100">
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${page === p ? 'bg-maroon-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >{p}</button>
            ))}
          </div>
        )}
      </div>

      {/* Product Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-start justify-end"
            onClick={e => e.target === e.currentTarget && setShowForm(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="w-full max-w-2xl h-full bg-white overflow-y-auto shadow-2xl"
            >
              <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
                <h2 className="font-serif font-bold text-maroon-800 text-xl">
                  {editProduct ? 'Edit Product' : 'Add New Product'}
                </h2>
                <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                {/* Basic Info */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-700 text-sm border-b pb-2">Basic Information</h3>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Product Name *</label>
                    <input value={form.name} onChange={setFE('name')} required className="input-field text-sm" placeholder="e.g. Royal Gold Kanchipuram Silk Saree" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">Category *</label>
                      <select value={form.category} onChange={setFE('category')} required className="input-field text-sm">
                        <option value="">Select category</option>
                        {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">SKU</label>
                      <input value={form.sku} onChange={setFE('sku')} className="input-field text-sm" placeholder="KS-001" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Description *</label>
                    <textarea value={form.description} onChange={setFE('description')} required rows={4} className="input-field text-sm resize-none" placeholder="Detailed product description..." />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Short Description</label>
                    <input value={form.shortDescription} onChange={setFE('shortDescription')} className="input-field text-sm" />
                  </div>
                </div>

                {/* Pricing */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-700 text-sm border-b pb-2">Pricing & Inventory</h3>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">Price (₹) *</label>
                      <input type="number" value={form.price} onChange={setFE('price')} required min={0} className="input-field text-sm" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">Original Price (₹)</label>
                      <input type="number" value={form.originalPrice} onChange={setFE('originalPrice')} min={0} className="input-field text-sm" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">Stock *</label>
                      <input type="number" value={form.stock} onChange={setFE('stock')} required min={0} className="input-field text-sm" />
                    </div>
                  </div>
                </div>

                {/* Images */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-700 text-sm border-b pb-2">Images</h3>
                  {form.images.map((img, i) => (
                    <div key={i} className="flex gap-2">
                      <input value={img.url} onChange={e => {
                        const imgs = [...form.images];
                        imgs[i] = { ...imgs[i], url: e.target.value };
                        setF('images')(imgs);
                      }} placeholder="Image URL (Cloudinary)" className="flex-1 input-field text-sm" />
                      <button type="button" onClick={() => {
                        const imgs = form.images.filter((_, j) => j !== i);
                        setF('images')(imgs.length ? imgs : [{ url: '', alt: '' }]);
                      }} className="text-red-400 hover:text-red-600 px-2">×</button>
                    </div>
                  ))}
                  <button type="button" onClick={() => setF('images')([...form.images, { url: '', alt: '' }])}
                    className="text-xs text-maroon-800 border border-maroon-200 px-3 py-1.5 rounded-lg hover:bg-maroon-50 transition-colors">
                    + Add Image URL
                  </button>
                </div>

                {/* Details */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-700 text-sm border-b pb-2">Product Details</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">Material</label>
                      <input value={form.material} onChange={setFE('material')} className="input-field text-sm" placeholder="Pure Silk" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">Length</label>
                      <input value={form.length} onChange={setFE('length')} className="input-field text-sm" placeholder="6 meters" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">Origin</label>
                      <input value={form.origin} onChange={setFE('origin')} className="input-field text-sm" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1">Tags (comma separated)</label>
                      <input value={form.tags} onChange={setFE('tags')} className="input-field text-sm" placeholder="silk, wedding, zari" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Care Instructions</label>
                    <input value={form.careInstructions} onChange={setFE('careInstructions')} className="input-field text-sm" placeholder="Dry clean only" />
                  </div>
                </div>

                {/* Flags */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-gray-700 text-sm border-b pb-2">Product Flags</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { key: 'isFeatured', label: '⭐ Featured' },
                      { key: 'isNewArrival', label: '🆕 New Arrival' },
                      { key: 'isTrending', label: '🔥 Trending' },
                      { key: 'isBestseller', label: '🏆 Bestseller' },
                      { key: 'isBridal', label: '💍 Bridal' },
                      { key: 'blouseIncluded', label: '👗 Blouse Included' },
                    ].map(({ key, label }) => (
                      <label key={key} className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-gray-50">
                        <input type="checkbox" checked={!!form[key]} onChange={e => setF(key)(e.target.checked)} className="accent-maroon-800 w-4 h-4" />
                        <span className="text-sm text-gray-700">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="flex-1 btn-outline">Cancel</button>
                  <button type="submit" disabled={saving} className="flex-1 btn-primary disabled:opacity-60">
                    {saving ? 'Saving...' : editProduct ? 'Update Product' : 'Create Product'}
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
