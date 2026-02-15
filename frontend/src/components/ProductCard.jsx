import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, setCartFromServer } from '../store/slices/cartSlice';
import { cartApi } from '../api';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((s) => s.auth.isAuthenticated);

  const handleAddToCart = (e) => {
    console.log(e, product, 'tesing product add to cart')
    e.preventDefault();
    const payload = {
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image ?? product.imageUrl,
      quantity: 1,
      maxStock: product.stock ?? 999,
    };
    if (isAuthenticated) {
      cartApi.add(payload).then(() => cartApi.get()).then((items) => dispatch(setCartFromServer(items)));
    } else {
      dispatch(addToCart(payload));
    }
  };

  const imageUrl = product.image ?? product.imageUrl;

  return (
    <Link
      to={`/products/${product.id}`}
      className="group bg-white rounded-xl shadow-sm hover:shadow-lg border border-slate-200 overflow-hidden transition"
    >
      <div className="aspect-square overflow-hidden bg-slate-100">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
      </div>
      <div className="p-4">
        <p className="text-xs text-slate-500 uppercase tracking-wider">{product.category}</p>
        <h3 className="font-semibold text-slate-900 mt-1 line-clamp-2">{product.name}</h3>
        <p className="text-[#ff6b35] font-bold mt-2">₹{Number(product.price).toLocaleString()}</p>
        <button
          onClick={handleAddToCart}
          className="mt-3 w-full py-2 bg-[#ff6b35] hover:bg-[#e55a2b] text-white text-sm font-medium rounded-lg transition"
        >
          Add to Cart
        </button>
      </div>
    </Link>
  );
}
