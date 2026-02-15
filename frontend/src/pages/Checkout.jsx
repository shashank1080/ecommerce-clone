import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectCartItems,
  selectCartTotal,
  clearCart,
} from '../store/slices/cartSlice';
import { cartApi } from '../api';
import ProtectedRoute from '../components/ProtectedRoute';
import useRazorpayCheckout from '../components/RazorpayCheckout';
import {
  createOrder,
  verifyPayment,
  isRazorpayConfigured,
} from '../services/paymentService';
import { isValidPostalCode, verifyPostalCode } from '../utils/addressUtils';

const initialAddress = {
  fullName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
};

function CheckoutContent() {
  const [coupon, setCoupon] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [address, setAddress] = useState(initialAddress);
  const [addressTouched, setAddressTouched] = useState(false);
  const [postalVerify, setPostalVerify] = useState({ verifying: false, valid: null, error: null });
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartTotal);
  const user = useSelector((s) => s.auth.user);
  const isAuthenticated = useSelector((s) => s.auth.isAuthenticated);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { openCheckout, isLoaded: razorpayLoaded, error: razorpayError } = useRazorpayCheckout();

  const updateAddress = (field, value) => {
    setAddress((a) => ({ ...a, [field]: value }));
    if (field === 'postalCode') setPostalVerify({ verifying: false, valid: null, error: null });
  };

  const handleVerifyPostalCode = async () => {
    const pin = address.postalCode.trim();
    if (!isValidPostalCode(pin)) {
      setPostalVerify({ verifying: false, valid: false, error: 'Enter a valid 6-digit PIN code' });
      return;
    }
    setPostalVerify({ verifying: true, valid: null, error: null });
    const result = await verifyPostalCode(pin);
    setPostalVerify({
      verifying: false,
      valid: result.valid,
      error: result.error ?? null,
    });
    if (result.valid) {
      setAddress((a) => ({
        ...a,
        city: result.city ?? a.city,
        state: result.state ?? a.state,
      }));
    }
  };

  useEffect(() => {
    if (user?.name && !address.fullName) {
      setAddress((a) => ({ ...a, fullName: user.name }));
    }
  }, [user?.name]);

  const addressFilled =
    address.fullName?.trim() &&
    address.phone?.trim() &&
    address.addressLine1?.trim() &&
    address.city?.trim() &&
    address.state?.trim() &&
    address.postalCode?.trim() &&
    isValidPostalCode(address.postalCode);
  const canPlaceOrder = addressFilled && postalVerify.valid === true;

  const applyCoupon = () => {
    if (coupon.toUpperCase() === 'SAVE10') {
      setDiscount(subtotal * 0.1);
      setCouponApplied(true);
    } else if (coupon.toUpperCase() === 'FLAT100') {
      setDiscount(100);
      setCouponApplied(true);
    }
  };

  const total = Math.max(0, subtotal - discount);

  const handlePlaceOrder = async () => {
    setAddressTouched(true);
    if (!canPlaceOrder) return;
    setPaymentError('');
    setPaymentLoading(true);
    try {
      const orderPayload = {
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
        })),
        totalAmountInRs: total,
        couponCode: couponApplied ? coupon : null,
        shippingAddress: {
          fullName: address.fullName.trim(),
          phone: address.phone.trim(),
          addressLine1: address.addressLine1.trim(),
          addressLine2: address.addressLine2.trim(),
          city: address.city.trim(),
          state: address.state.trim(),
          postalCode: address.postalCode.trim(),
        },
      };
      const { orderId, razorpayOrderId, amountInPaise } = await createOrder(orderPayload);

      const hasRealRazorpayOrder = razorpayOrderId && !razorpayOrderId.startsWith('order_mock_');
      const payWithRazorpay =
        isRazorpayConfigured() && razorpayLoaded && !razorpayError && hasRealRazorpayOrder;

      if (payWithRazorpay) {
        openCheckout({
          razorpayOrderId,
          amountInPaise,
          prefill: {
            name: user?.name ?? '',
            email: user?.email ?? '',
            contact: '',
          },
          onSuccess: async (response) => {
            try {
              await verifyPayment({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              dispatch(clearCart());
              if (isAuthenticated) cartApi.clear().catch(() => {});
              navigate('/orders', { state: { orderSuccess: true, orderId } });
            } catch (err) {
              setPaymentError(err.message || 'Payment verification failed.');
            } finally {
              setPaymentLoading(false);
            }
          },
          onClose: () => {
            setPaymentLoading(false);
          },
        });
      } else {
        // No Razorpay key or script not loaded: complete as demo
        await verifyPayment({
          razorpayOrderId: 'order_mock_' + orderId,
          razorpayPaymentId: 'pay_mock_' + Date.now(),
          razorpaySignature: 'mock',
        });
        dispatch(clearCart());
        if (isAuthenticated) cartApi.clear().catch(() => {});
        navigate('/orders', { state: { orderSuccess: true, orderId } });
      }
    } catch (err) {
      setPaymentError(err.response?.data?.message || err.message || 'Failed to create order.');
    } finally {
      if (!isRazorpayConfigured() || !razorpayLoaded) {
        setPaymentLoading(false);
      }
    }
  };

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  const razorpayReady = isRazorpayConfigured() && razorpayLoaded;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-8">Checkout</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h3 className="font-semibold text-slate-900 mb-4">Shipping Address</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full name *</label>
                <input
                  type="text"
                  value={address.fullName}
                  onChange={(e) => updateAddress('fullName', e.target.value)}
                  placeholder={user?.name ?? 'Full name'}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone *</label>
                <input
                  type="tel"
                  value={address.phone}
                  onChange={(e) => updateAddress('phone', e.target.value)}
                  placeholder="10-digit mobile"
                  maxLength={10}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent"
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700 mb-1">Address line 1 *</label>
              <input
                type="text"
                value={address.addressLine1}
                onChange={(e) => updateAddress('addressLine1', e.target.value)}
                placeholder="House no., building, street"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent"
              />
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700 mb-1">Address line 2 (optional)</label>
              <input
                type="text"
                value={address.addressLine2}
                onChange={(e) => updateAddress('addressLine2', e.target.value)}
                placeholder="Area, landmark"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent"
              />
            </div>
            <div className="mt-4 flex gap-4 flex-wrap">
              <div className="flex-1 min-w-[140px]">
                <label className="block text-sm font-medium text-slate-700 mb-1">PIN code *</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={address.postalCode}
                    onChange={(e) => updateAddress('postalCode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="6-digit PIN"
                    maxLength={6}
                    className={`flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent ${
                      postalVerify.valid === false ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={handleVerifyPostalCode}
                    disabled={postalVerify.verifying || !address.postalCode.trim()}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium text-sm whitespace-nowrap disabled:opacity-50"
                  >
                    {postalVerify.verifying ? 'Verifying…' : 'Verify'}
                  </button>
                </div>
                {postalVerify.error && (
                  <p className="mt-1 text-sm text-red-600">{postalVerify.error}</p>
                )}
                {postalVerify.valid === true && (
                  <p className="mt-1 text-sm text-green-600">PIN verified</p>
                )}
              </div>
              <div className="flex-1 min-w-[140px]">
                <label className="block text-sm font-medium text-slate-700 mb-1">City *</label>
                <input
                  type="text"
                  value={address.city}
                  onChange={(e) => updateAddress('city', e.target.value)}
                  placeholder="City / District"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent"
                />
              </div>
              <div className="flex-1 min-w-[140px]">
                <label className="block text-sm font-medium text-slate-700 mb-1">State *</label>
                <input
                  type="text"
                  value={address.state}
                  onChange={(e) => updateAddress('state', e.target.value)}
                  placeholder="State"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent"
                />
              </div>
            </div>
            {addressTouched && !addressFilled && (
              <p className="mt-3 text-sm text-amber-600">Please fill all required fields and verify PIN code.</p>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h3 className="font-semibold text-slate-900 mb-4">Order Items</h3>
            <div className="space-y-4">
              {items.map((item) => (
                <div key={`${item.productId}-${item.size ?? ''}`} className="flex gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-slate-900">{item.name}</p>
                    <p className="text-slate-600 text-sm">
                      ₹{item.price.toLocaleString()} × {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold">
                    ₹{(item.price * item.quantity).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h3 className="font-semibold text-slate-900 mb-4">Payment</h3>
            {razorpayReady ? (
              <div className="flex items-center gap-2 text-slate-600">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-800 rounded-lg text-sm">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Razorpay (Card / UPI / NetBanking)
                </span>
              </div>
            ) : (
              <p className="text-slate-600 text-sm">
                {!isRazorpayConfigured()
                  ? 'Add VITE_RAZORPAY_KEY_ID in .env for live payment. Proceeding as demo.'
                  : razorpayError
                    ? 'Payment script failed to load. You can still place order as demo.'
                    : 'Loading payment…'}
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-slate-200 p-6 sticky top-24">
            <h3 className="font-semibold text-slate-900 mb-4">Order Summary</h3>
            {addressFilled && (
              <div className="mb-4 p-3 bg-slate-50 rounded-lg text-sm text-slate-700">
                <p className="font-medium text-slate-900">{address.fullName}</p>
                <p>{address.addressLine1}</p>
                {address.addressLine2 && <p>{address.addressLine2}</p>}
                <p>{address.city}, {address.state} - {address.postalCode}</p>
                <p>{address.phone}</p>
              </div>
            )}
            <div className="space-y-2 text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString()}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-₹{discount.toLocaleString()}</span>
                </div>
              )}
            </div>

            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder="Coupon code"
                disabled={couponApplied}
                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent disabled:bg-slate-50"
              />
              <button
                type="button"
                onClick={applyCoupon}
                disabled={couponApplied || !coupon}
                className="px-4 py-2 border border-slate-300 rounded-lg font-medium hover:bg-slate-50 disabled:opacity-50"
              >
                {couponApplied ? 'Applied' : 'Apply'}
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Try: SAVE10 (10% off), FLAT100 (₹100 off)
            </p>

            <div className="flex justify-between font-bold text-slate-900 mt-4 pt-4 border-t">
              <span>Total</span>
              <span>₹{total.toLocaleString()}</span>
            </div>

            {paymentError && (
              <p className="mt-3 text-sm text-red-600 bg-red-50 p-2 rounded-lg">{paymentError}</p>
            )}

            <button
              onClick={handlePlaceOrder}
              disabled={paymentLoading || !canPlaceOrder}
              className="mt-6 w-full py-3 bg-[#ff6b35] hover:bg-[#e55a2b] text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {paymentLoading
                ? 'Processing…'
                : !addressFilled
                  ? 'Add shipping address'
                  : !postalVerify.valid
                    ? 'Verify PIN code first'
                    : razorpayReady
                      ? 'Pay with Razorpay'
                      : 'Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Checkout() {
  return (
    <ProtectedRoute>
      <CheckoutContent />
    </ProtectedRoute>
  );
}
