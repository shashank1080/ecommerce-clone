import { useCallback } from 'react';
import { useRazorpay } from 'react-razorpay';

const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID;

/**
 * Opens Razorpay checkout modal.
 * @param {string} razorpayOrderId - From backend / createOrder
 * @param {number} amountInPaise - Order amount in paise
 * @param {object} prefill - { name, email, contact }
 * @param {function} onSuccess - (response) => void; response has razorpay_payment_id, razorpay_order_id, razorpay_signature
 * @param {function} onClose - () => void
 */
export default function useRazorpayCheckout() {
  const { Razorpay, isLoaded, error } = useRazorpay();

  const openCheckout = useCallback(
    ({ razorpayOrderId, amountInPaise, prefill = {}, onSuccess, onClose }) => {
      if (!Razorpay) return;
      if (!RAZORPAY_KEY) {
        console.warn('VITE_RAZORPAY_KEY_ID not set. Use test key from Razorpay Dashboard.');
        if (onClose) onClose();
        return;
      }

      const options = {
        key: RAZORPAY_KEY,
        amount: amountInPaise,
        currency: 'INR',
        order_id: razorpayOrderId,
        name: 'ShopMart',
        description: 'Order payment',
        prefill: {
          name: prefill.name ?? '',
          email: prefill.email ?? '',
          contact: prefill.contact ?? '',
        },
        handler: (response) => {
          onSuccess?.(response);
        },
        modal: {
          ondismiss: () => {
            onClose?.();
          },
        },
      };

      const razorpayInstance = new Razorpay(options);
      razorpayInstance.open();
    },
    [Razorpay]
  );

  return { openCheckout, isLoaded, error };
}
