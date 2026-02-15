import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, setCartFromServer } from '../store/slices/cartSlice';
import { productsApi, cartApi } from '../api';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((s) => s.auth.isAuthenticated);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    productsApi
      .getById(id)
      .then(setProduct)
      .catch((err) => setError(err.response?.data?.message || err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    const payload = {
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image ?? product.imageUrl,
      quantity: 1,
      maxStock: product.stock ?? 999,
    };
    if (isAuthenticated) {
      cartApi
        .add(payload)
        .then(() => cartApi.get())
        .then((items) => dispatch(setCartFromServer(items)))
        .catch(() => {})
        .finally(() => navigate('/cart'));
    } else {
      dispatch(addToCart(payload));
      navigate('/cart');
    }
  };

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-600">Loading...</div>;
  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-600">{error || 'Product not found.'}</p>
        <button onClick={() => navigate('/products')} className="mt-4 text-[#ff6b35] font-medium">
          Back to Products
        </button>
      </div>
    );
  }

  const imageUrl = product.image ?? product.imageUrl;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="aspect-square rounded-xl overflow-hidden bg-slate-100">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <p className="text-sm text-slate-500 uppercase tracking-wider">{product.category}</p>
          <h1 className="text-3xl font-bold text-slate-900 mt-2">{product.name}</h1>
          <p className="text-2xl font-bold text-[#ff6b35] mt-4">₹{Number(product.price).toLocaleString()}</p>
          <p className="text-slate-600 mt-6">{product.description}</p>
          <p className="text-slate-500 mt-4">
            In stock: <span className="font-medium text-slate-700">{product.stock}</span>
          </p>
          <div className="flex gap-4 mt-8">
            <button
              onClick={handleAddToCart}
              className="flex-1 py-3 bg-[#ff6b35] hover:bg-[#e55a2b] text-white font-semibold rounded-lg transition"
            >
              Add to Cart
            </button>
            <button
              onClick={() => navigate('/cart')}
              className="px-6 py-3 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition"
            >
              View Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
