import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectCartItems,
  selectCartTotal,
  updateQuantity,
  removeFromCart,
  setCartFromServer,
} from '../store/slices/cartSlice';
import { cartApi } from '../api';

export default function Cart() {
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((s) => s.auth.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      cartApi
        .get()
        .then((data) => dispatch(setCartFromServer(data)))
        .catch(() => {});
    }
  }, [isAuthenticated, dispatch]);

  const handleUpdateQuantity = (productId, size, quantity) => {
    if (isAuthenticated) {
      cartApi.update(productId, size, quantity).then(() => cartApi.get()).then((data) => dispatch(setCartFromServer(data)));
    } else {
      dispatch(updateQuantity({ productId, size, quantity }));
    }
  };

  const handleRemove = (productId, size) => {
    if (isAuthenticated) {
      cartApi.remove(productId, size).then(() => cartApi.get()).then((data) => dispatch(setCartFromServer(data)));
    } else {
      dispatch(removeFromCart({ productId, size }));
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Your cart is empty</h2>
        <p className="text-slate-600 mb-6">Add some products to get started.</p>
        <Link
          to="/products"
          className="inline-block px-6 py-3 bg-[#ff6b35] hover:bg-[#e55a2b] text-white font-semibold rounded-lg transition"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-8">Shopping Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.size ?? ''}`}
              className="flex gap-4 bg-white rounded-xl border border-slate-200 p-4"
            >
              <img
                src={item.image}
                alt={item.name}
                className="w-24 h-24 object-cover rounded-lg shrink-0"
              />
              <div className="flex-1 min-w-0">
                <Link
                  to={`/products/${item.productId}`}
                  className="font-semibold text-slate-900 hover:text-[#ff6b35]"
                >
                  {item.name}
                </Link>
                <p className="text-[#ff6b35] font-bold mt-1">₹{Number(item.price).toLocaleString()}</p>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden">
                    <button
                      onClick={() => handleUpdateQuantity(item.productId, item.size, item.quantity - 1)}
                      className="px-3 py-1 hover:bg-slate-100"
                    >
                      −
                    </button>
                    <span className="px-4 py-1 min-w-[2rem] text-center">{item.quantity}</span>
                    <button
                      onClick={() => handleUpdateQuantity(item.productId, item.size, item.quantity + 1)}
                      className="px-3 py-1 hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => handleRemove(item.productId, item.size)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <p className="font-semibold text-slate-900 shrink-0">
                ₹{(Number(item.price) * item.quantity).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-slate-200 p-6 sticky top-24">
            <h3 className="font-semibold text-slate-900 mb-4">Order Summary</h3>
            <div className="space-y-2 text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{total.toLocaleString()}</span>
              </div>
            </div>
            <div className="flex justify-between font-bold text-slate-900 mt-4 pt-4 border-t">
              <span>Total</span>
              <span>₹{total.toLocaleString()}</span>
            </div>
            <Link
              to="/checkout"
              className="mt-6 block w-full py-3 bg-[#ff6b35] hover:bg-[#e55a2b] text-white font-semibold text-center rounded-lg transition"
            >
              Proceed to Checkout
            </Link>
            <Link
              to="/products"
              className="mt-3 block w-full py-2 text-center text-slate-600 hover:text-slate-900 font-medium"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
