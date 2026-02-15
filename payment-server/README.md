# Payment Server (Razorpay)

Minimal server to create Razorpay orders and verify payments.

## Setup

1. Copy `.env.example` to `.env`
2. Add your Razorpay **test** keys from [Razorpay Dashboard](https://dashboard.razorpay.com/app/keys)

```env
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
```

3. Install and run:

```bash
npm install
npm start
```

Server runs on http://localhost:3001

## Frontend

In `frontend/.env` add the same Razorpay **key ID** (not secret):

```env
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
```

Vite proxies `/api` to this server in dev.
