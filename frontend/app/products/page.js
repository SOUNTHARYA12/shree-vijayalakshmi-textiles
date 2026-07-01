'use client';
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from '../../components/product/ProductCard';
import { productAPI, categoryAPI } from '../../lib/api';

const COLORS = ['Red', 'Gold', 'Navy Blue', 'Crimson', 'Green', 'Pink', 'Yellow', 'White', 'Purple', 'Orange', 'Blue', 'Peach', 'Ivory'];
const OCCASIONS = ['Wedding', 'Bridal', 'Festival', 'Daily Wear', 'Office', 'Party', 'Casual'];
const MATERIALS = ['Pure Silk', 'Banarasi Silk', 'Cotton', 'Georgette', 'Chanderi Silk', 'Patola Silk', 'Linen Cotton'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Latest Arrivals' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    category: searchParams.get('category') || '',
    color: searchParams.get('color') || '',
    material: searchParams.get('material') || '',
    occasion: searchParams.get('occasion') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
    isFeatured: searchParams.get('isFeatured') || '',
    isNewArrival: searchParams.get('isNewArrival') || '',
    isTrending: searchParams.get('isTrending') || '',
    isBridal: searchParams.get('isBridal') || '',
    isBestseller: searchParams.get('isBestseller') || '',
  });

  useEffect(() => {
    categoryAPI.getAll().then(r => setCategories(r.data.categories)).catch(console.error);
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== '' && v !== null));
      const { data } = await productAPI.getAll(params);
      setProducts(data.products);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const updateFilter = (key, value) => {
    setFilters(f => ({ ...f, [key]: value, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({
      keyword: '', category: '', color: '', material: '',
      occasion: '', minPrice: '', maxPrice: '', sort: 'newest',
      page: 1, isFeatured: '', isNewArrival: '', isTrending: '', isBridal: '', isBestseller: ''
    });
  };

  const activeFilterCount = [
    filters.category, filters.color, filters.material,
    filters.occasion, filters.minPrice, filters.maxPrice,
    filters.isBridal, filters.isNewArrival, filters.isTrending
  ].filter(Boolean).length;

  const pageTitle = filters.keyword ? `Search: "${filters.keyword}"` :
    filters.isBridal ? 'Bridal Collection' :
    filters.isNewArrival ? 'New Arrivals' :
    filters.isTrending ? 'Trending Now' :
    filters.isBestseller ? 'Bestsellers' :
    'All Collections';

  return (
    <div className="min-h-screen bg-ivory">
      {/* Header */}
      <div className="bg-maroon-800 text-white py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <p className="text-gold-300 font-serif italic mb-1">Explore our</p>
          <h1 className="text-3xl md:text-4xl font-serif font-bold">{pageTitle}</h1>
          {pagination.total > 0 && (
            <p className="text-maroon-200 text-sm mt-2">{pagination.total} sarees found</p>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Controls bar */}
        <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 border border-maroon-800 text-maroon-800 px-4 py-2 rounded-lg hover:bg-maroon-50 transition-colors text-sm font-medium"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
              </svg>
              Filters {activeFilterCount > 0 && (
                <span className="bg-maroon-800 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
            {activeFilterCount > 0 && (
              <button onClick={clearFilters} className="text-sm text-gray-500 hover:text-maroon-800 transition-colors">
                Clear all
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-600">Sort:</label>
            <select
              value={filters.sort}
              onChange={e => updateFilter('sort', e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-maroon-800 bg-white"
            >
              {SORT_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Filters sidebar */}
          <AnimatePresence>
            {showFilters && (
              <motion.aside
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 280, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                className="flex-shrink-0 overflow-hidden"
              >
                <div className="bg-white rounded-2xl p-5 shadow-lg w-[280px]">
                  <h3 className="font-serif font-bold text-maroon-800 text-lg mb-5">Refine Results</h3>

                  {/* Category */}
                  <FilterSection title="Category">
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="cat" value="" checked={!filters.category} onChange={() => updateFilter('category', '')} className="accent-maroon-800" />
                        <span className="text-sm text-gray-700">All Categories</span>
                      </label>
                      {categories.map(cat => (
                        <label key={cat._id} className="flex items-center gap-2 cursor-pointer">
                          <input type="radio" name="cat" value={cat.slug} checked={filters.category === cat.slug} onChange={() => updateFilter('category', cat.slug)} className="accent-maroon-800" />
                          <span className="text-sm text-gray-700">{cat.name}</span>
                        </label>
                      ))}
                    </div>
                  </FilterSection>

                  {/* Price Range */}
                  <FilterSection title="Price Range">
                    <div className="flex items-center gap-2">
                      <input type="number" placeholder="Min ₹" value={filters.minPrice} onChange={e => updateFilter('minPrice', e.target.value)} className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-maroon-800" />
                      <span className="text-gray-400">–</span>
                      <input type="number" placeholder="Max ₹" value={filters.maxPrice} onChange={e => updateFilter('maxPrice', e.target.value)} className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-maroon-800" />
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {[['Under ₹2,000', 0, 2000], ['₹2–5K', 2000, 5000], ['₹5–10K', 5000, 10000], ['Above ₹10K', 10000, 200000]].map(([label, min, max]) => (
                        <button key={label} onClick={() => { updateFilter('minPrice', min); updateFilter('maxPrice', max); }}
                          className={`text-xs px-2 py-1.5 rounded border transition-colors ${filters.minPrice == min && filters.maxPrice == max ? 'bg-maroon-800 text-white border-maroon-800' : 'border-gray-200 text-gray-600 hover:border-maroon-300'}`}
                        >{label}</button>
                      ))}
                    </div>
                  </FilterSection>

                  {/* Color */}
                  <FilterSection title="Color">
                    <div className="flex flex-wrap gap-2">
                      {COLORS.map(c => (
                        <button key={c} onClick={() => updateFilter('color', filters.color === c ? '' : c)}
                          className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${filters.color === c ? 'bg-maroon-800 text-white border-maroon-800' : 'border-gray-200 text-gray-600 hover:border-maroon-300'}`}
                        >{c}</button>
                      ))}
                    </div>
                  </FilterSection>

                  {/* Occasion */}
                  <FilterSection title="Occasion">
                    <div className="flex flex-wrap gap-2">
                      {OCCASIONS.map(o => (
                        <button key={o} onClick={() => updateFilter('occasion', filters.occasion === o ? '' : o)}
                          className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${filters.occasion === o ? 'bg-maroon-800 text-white border-maroon-800' : 'border-gray-200 text-gray-600 hover:border-maroon-300'}`}
                        >{o}</button>
                      ))}
                    </div>
                  </FilterSection>

                  {/* Material */}
                  <FilterSection title="Material">
                    <div className="space-y-2">
                      {MATERIALS.map(m => (
                        <label key={m} className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={filters.material === m} onChange={() => updateFilter('material', filters.material === m ? '' : m)} className="accent-maroon-800" />
                          <span className="text-sm text-gray-700">{m}</span>
                        </label>
                      ))}
                    </div>
                  </FilterSection>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* Products Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="rounded-2xl overflow-hidden bg-white shadow">
                    <div className="aspect-[3/4] shimmer-loading" />
                    <div className="p-3 space-y-2">
                      <div className="h-3 shimmer-loading rounded w-3/4" />
                      <div className="h-4 shimmer-loading rounded" />
                      <div className="h-4 shimmer-loading rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-24">
                <div className="text-6xl mb-4">🧣</div>
                <h3 className="text-xl font-serif text-gray-700 mb-2">No sarees found</h3>
                <p className="text-gray-500 mb-6">Try adjusting your filters or search term</p>
                <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
              </div>
            ) : (
              <>
                <div className={`grid grid-cols-2 gap-4 ${showFilters ? 'md:grid-cols-3' : 'md:grid-cols-3 lg:grid-cols-4'}`}>
                  {products.map((p, i) => (
                    <motion.div key={p._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                      <ProductCard product={p} />
                    </motion.div>
                  ))}
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="flex justify-center gap-2 mt-10">
                    {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                      <button
                        key={p}
                        onClick={() => setFilters(f => ({ ...f, page: p }))}
                        className={`w-10 h-10 rounded-full text-sm font-medium transition-colors ${
                          filters.page === p
                            ? 'bg-maroon-800 text-white'
                            : 'bg-white text-gray-700 border border-gray-200 hover:border-maroon-300'
                        }`}
                      >{p}</button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterSection({ title, children }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="mb-5 border-b border-gray-100 pb-5">
      <button onClick={() => setOpen(!open)} className="flex items-center justify-between w-full mb-3">
        <span className="font-semibold text-sm text-gray-800">{title}</span>
        <svg className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
