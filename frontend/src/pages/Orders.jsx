import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import { ordersApi } from '../api';

const statusColors = {
  CREATED: 'bg-slate-100 text-slate-700',
  PAYMENT_PENDING: 'bg-amber-100 text-amber-800',
  PAID: 'bg-blue-100 text-blue-800',
  SHIPPED: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  FAILED: 'bg-red-100 text-red-800',
};

function OrdersContent() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();
  const orderSuccess = location.state?.orderSuccess;
  const orderId = location.state?.orderId;

  useEffect(() => {
    ordersApi
      .myOrders()
      .then(setOrders)
      .catch((err) => setError(err.response?.data?.message || err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {orderSuccess && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-800 rounded-xl">
          Payment successful. Order {orderId ? `#${orderId}` : ''} placed.
        </div>
      )}
      <h1 className="text-2xl font-bold text-slate-900 mb-8">My Orders</h1>
      {error && <p className="text-amber-600 mb-4">{error}</p>}
      {loading ? (
        <p className="text-slate-600">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-slate-600">No orders yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-6 gap-4">
                <div>
                  <p className="font-semibold text-slate-900">Order #{order.orderNumber}</p>
                  <p className="text-sm text-slate-500">
                    Placed on {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '—'}
                  </p>
                  <div className="mt-2 space-y-1">
                    {(order.items || []).map((item, i) => (
                      <p key={i} className="text-sm text-slate-600">
                        {item.productName} × {item.quantity} — ₹{Number(item.price).toLocaleString()}
                      </p>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      statusColors[order.status] ?? 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {(order.status || '').replace('_', ' ')}
                  </span>
                  <span className="font-bold text-slate-900">
                    ₹{Number(order.totalAmount).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Orders() {
  return (
    <ProtectedRoute>
      <OrdersContent />
    </ProtectedRoute>
  );
}
