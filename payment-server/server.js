import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import Razorpay from 'razorpay';
import crypto from 'crypto';

const app = express();
const PORT = process.env.PORT || 3001;

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

app.use(cors());
app.use(express.json());

if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
  console.warn('RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET required in .env. Payment server will fail create/verify.');
}

const razorpay = RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET
  ? new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET })
  : null;

// Create order + Razorpay order
app.post('/api/orders/create', async (req, res) => {
  try {
    const { totalAmount, couponCode } = req.body;
    const amountInRs = Number(totalAmount) || 0;
    const amountInPaise = Math.round(amountInRs * 100);

    if (amountInPaise < 100) {
      return res.status(400).json({ message: 'Minimum amount ₹1 required' });
    }

    if (!razorpay) {
      return res.status(503).json({ message: 'Razorpay not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env' });
    }

    const options = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: 'order_rcpt_' + Date.now(),
    };

    const order = await razorpay.orders.create(options);
    const orderId = 'ORD-' + Date.now();

    res.json({
      orderId,
      razorpayOrderId: order.id,
      amountInPaise: order.amount,
      amount: amountInRs,
    });
  } catch (err) {
    console.error('Create order error:', err);
    res.status(500).json({ message: err.message || 'Failed to create order' });
  }
});

// Verify payment signature
app.post('/api/payments/verify', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing payment details' });
    }

    if (!RAZORPAY_KEY_SECRET) {
      return res.status(503).json({ message: 'Razorpay not configured' });
    }

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expected = crypto
      .createHmac('sha256', RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expected === razorpay_signature) {
      res.json({ success: true, orderId: razorpay_order_id });
    } else {
      res.status(400).json({ message: 'Invalid signature' });
    }
  } catch (err) {
    console.error('Verify payment error:', err);
    res.status(500).json({ message: err.message || 'Verification failed' });
  }
});

app.listen(PORT, () => {
  console.log(`Payment server running on http://localhost:${PORT}`);
});
