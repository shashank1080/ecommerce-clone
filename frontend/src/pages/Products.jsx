import { useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  setProducts,
  setCategories,
  setFilters,
  setLoading,
  setError,
  selectProducts,
  selectProductFilters,
  selectCategories,
  selectProductLoading,
  selectProductError,
} from '../store/slices/productSlice';
import { productsApi } from '../api';
import ProductCard from '../components/ProductCard';
import AdBanner from '../components/AdBanner';

export default function Products() {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const products = useSelector(selectProducts);
  const filters = useSelector(selectProductFilters);
  const categories = useSelector(selectCategories);
  const loading = useSelector(selectProductLoading);
  const error = useSelector(selectProductError);
  const { search, category, sort, page } = filters;

  const fetchProducts = useCallback(() => {
    dispatch(setLoading(true));
    productsApi
      .list({
        search: search || undefined,
        category: category !== 'All' ? category : undefined,
        sort: sort !== 'default' ? sort : undefined,
        page,
        size: 12,
      })
      .then((data) => dispatch(setProducts(data.content || [])))
      .catch((err) => dispatch(setError(err.response?.data?.message || err.message)))
      .finally(() => dispatch(setLoading(false)));
  }, [dispatch, search, category, sort, page]);

  useEffect(() => {
    const cat = searchParams.get('category');
    const q = searchParams.get('q');
    if (cat) dispatch(setFilters({ category: cat }));
    if (q !== null && q !== undefined) dispatch(setFilters({ search: q }));
  }, [searchParams, dispatch]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    productsApi.categories().then((list) => dispatch(setCategories(list || []))).catch(() => {});
  }, [dispatch]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-64 shrink-0 space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Search</label>
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => dispatch(setFilters({ search: e.target.value }))}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
              <select
                value={category}
                onChange={(e) => dispatch(setFilters({ category: e.target.value }))}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Sort</label>
              <select
                value={sort}
                onChange={(e) => dispatch(setFilters({ sort: e.target.value }))}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent"
              >
                <option value="default">Default</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name">Name A-Z</option>
              </select>
            </div>
          </div>
          <AdBanner variant="sidebar" label="Ad" />
        </aside>

        <div className="flex-1">
          {error && <p className="text-amber-600 mb-4">{error}</p>}
          {loading ? (
            <p className="text-slate-600">Loading...</p>
          ) : (
            <>
              <p className="text-slate-600 mb-4">{products.length} products</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
