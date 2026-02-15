# ShopMart Backend (Spring Boot)

REST API for the e-commerce frontend: auth, products, cart (Redis), orders, Razorpay payment.

## Requirements

- Java 17+
- Maven
- MySQL 8 (running on localhost:3306)
- Redis (running on localhost:6379)

## Setup

1. **MySQL**: Create database (optional – app can create it):
   ```sql
   CREATE DATABASE IF NOT EXISTS shopmart;
   ```

2. **Configure** `src/main/resources/application.yml` if needed:
   - `spring.datasource.url`, `username`, `password`
   - `spring.data.redis.host`, `port`
   - `jwt.secret` (min 256 bits for HS256)
   - `razorpay.key-id`, `razorpay.key-secret` for payments

3. **Run**:
   ```bash
   ./mvnw spring-boot:run
   ```
   Or: `mvn spring-boot:run`

Server: **http://localhost:8080**

## API Overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | No | Register |
| POST | `/api/auth/login` | No | Login (returns JWT) |
| GET | `/api/products` | No | List products (search, category, page, sort) |
| GET | `/api/products/{id}` | No | Product by ID |
| GET | `/api/products/categories` | No | Category list |
| GET | `/api/cart` | JWT | Get cart |
| POST | `/api/cart` | JWT | Add to cart |
| PATCH | `/api/cart` | JWT | Update quantity |
| DELETE | `/api/cart` | JWT | Remove item |
| POST | `/api/orders/create` | JWT | Create order + Razorpay order |
| GET | `/api/orders` | JWT | My orders |
| POST | `/api/payments/verify` | No | Verify Razorpay payment |
| GET | `/api/admin/stats` | ADMIN | Sales stats |

## Default Data

- **Admin**: `admin@shopmart.com` / `admin123`
- **Coupons**: `SAVE10` (10% off, min ₹500), `FLAT100` (₹100 off, min ₹1000)
- Products are seeded on first run.

## Frontend

Point the React app to this backend:

```env
VITE_API_URL=http://localhost:8080
VITE_RAZORPAY_KEY_ID=rzp_test_xxxx
```

Use the same Razorpay **key ID** in frontend and **key ID + secret** in backend `application.yml` (or env).
