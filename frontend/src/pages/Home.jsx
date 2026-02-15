import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setProducts, setCategories, setLoading, setError } from '../store/slices/productSlice';
import { selectProducts, selectProductLoading, selectProductError } from '../store/slices/productSlice';
import { productsApi } from '../api';
import ProductCard from '../components/ProductCard';
import AdBanner from '../components/AdBanner';

export default function Home() {
  const dispatch = useDispatch();
  const products = useSelector(selectProducts).slice(0, 6);
  const loading = useSelector(selectProductLoading);
  const error = useSelector(selectProductError);

  useEffect(() => {
    let cancelled = false;
    dispatch(setLoading(true));
    Promise.all([productsApi.list({ page: 0, size: 6 }), productsApi.categories()])
      .then(([page, categories]) => {
        if (!cancelled) {
          dispatch(setProducts(page.content || []));
          dispatch(setCategories(categories || []));
        }
      })
      .catch((err) => {
        if (!cancelled) dispatch(setError(err.response?.data?.message || err.message || 'Failed to load'));
      });
    return () => { cancelled = true; };
  }, [dispatch]);

  return (
    <div>
      <section className="bg-gradient-to-r from-[#1a1a2e] to-[#16213e] text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Welcome to ShopMart
          </h1>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Discover quality products at the best prices. Shop electronics, fashion, and more.
          </p>
          <Link
            to="/products"
            className="inline-block px-8 py-3 bg-[#ff6b35] hover:bg-[#e55a2b] font-semibold rounded-lg transition"
          >
            Shop Now
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AdBanner
          variant="banner"
          image="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=970&h=250&fit=crop"
          href="/products?category=Electronics"
          alt="Deals on electronics"
          label="Ad"
        />
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl font-bold text-slate-900 mb-8">Featured Products</h2>
        {error && (
          <p className="text-amber-600 mb-4"> {error}. Ensure backend is running on http://localhost:8081</p>
        )}
        {loading ? (
          <p className="text-slate-600">Loading products...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
            <div className="text-center mt-12">
              <Link
                to="/products"
                className="text-[#ff6b35] font-semibold hover:underline"
              >
                View All Products →
              </Link>
            </div>
          </>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AdBanner variant="leaderboard" label="Sponsored" />
      </section>
    </div>
  );
}
