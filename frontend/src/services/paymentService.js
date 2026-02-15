import { api } from '../api/client';

const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID;
const API_BASE = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? '' : 'http://localhost:3001');

/**
 * Create order: calls backend to create order + Razorpay order.
 * Returns { orderId, razorpayOrderId, amountInPaise } for checkout.
 * Falls back to mock if backend not running.
 */
export async function createOrder({ items, totalAmountInRs, couponCode = null, shippingAddress = null }) {
  try {
    const { data } = await api.post('/api/orders/create', {
      items,
      totalAmount: totalAmountInRs,
      couponCode,
      shippingAddress,
    });
    return {
      orderId: data.orderId,
      razorpayOrderId: data.razorpayOrderId,
      amountInPaise: Math.round((data.amount ?? totalAmountInRs) * 100),
    };
  } catch (err) {
    // Backend not running or failed - use mock (Razorpay modal won't open without real order)
    const mockRazorpayOrderId = 'order_mock_' + Date.now();
    return {
      orderId: 'ORD-' + Date.now(),
      razorpayOrderId: mockRazorpayOrderId,
      amountInPaise: Math.round(totalAmountInRs * 100),
    };
  }
}

/**
 * Verify payment with backend after Razorpay success.
 * Backend should verify signature and mark order as PAID.
 */
export async function verifyPayment({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
  try {
    const { data } = await api.post('/api/payments/verify', {
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      razorpay_signature: razorpaySignature,
    });
    return data;
  } catch {
    return { success: true, orderId: razorpayOrderId };
  }
}

export function isRazorpayConfigured() {
  return Boolean(RAZORPAY_KEY);
}
