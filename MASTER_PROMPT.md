# E-commerce Master Prompt
## Amazon/Flipkart-style Production System

Use this document when building or guiding AI assistants to implement a production-level e-commerce system.

---

## Architecture Overview

```
                    React Frontend
                           ↓
              API Gateway (Spring Cloud Gateway)
                           ↓
    ┌──────────────────────────────────────────────────────────┐
    │  Auth Service      │  User Service      │  Product Service│
    │  Cart Service      │  Order Service     │  Payment Service│
    │  Inventory Service │  Coupon Service    │  Admin Service  │
    │  Notification Service                                    │
    └──────────────────────────────────────────────────────────┘
                           ↓
              Redis (Cart)  │  MySQL (Persistence)
```

---

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React, Redux Toolkit, Axios, Tailwind CSS, Chart.js |
| **Backend** | Spring Boot 3, Spring Security, JWT, Spring Cloud Gateway |
| **Data** | MySQL, Redis |
| **Infra** | Docker, AWS EC2 |
| **Payment** | Razorpay Sandbox |

---

## Microservices Breakdown

### 1. Auth Service
- JWT login/signup
- Role-based access (USER, ADMIN)
- Refresh tokens

### 2. Product Service
- Add / Update products
- Category management
- Search with pagination

### 3. Cart Service (Redis)
- Add to cart, Update quantity, Remove item
- Store cart in Redis
- Expiry: 30 mins

### 4. Inventory Service
- Maintain stock
- Lock stock during checkout
- Release stock if payment fails

### 5. Order Service
Order statuses: `CREATED` → `PAYMENT_PENDING` → `PAID` → `SHIPPED` → `DELIVERED`  
Failure states: `CANCELLED`, `FAILED`

### 6. Payment Service (Razorpay Sandbox)
1. Create Razorpay Order
2. Send order_id to frontend
3. User completes payment
4. Razorpay sends webhook
5. Verify signature
6. Mark order as PAID

### 7. Coupon Service
- Percentage / Fixed discount
- Expiry date
- Usage limit
- Minimum order value

### 8. Admin Service
- Total sales
- Orders per day
- Revenue graph
- Top selling products
- User growth

---

## Database Schema (MySQL)

### USERS
| Column | Type |
|--------|------|
| id | BIGINT PK |
| name | VARCHAR |
| email | VARCHAR UNIQUE |
| password | VARCHAR |
| role | ENUM(USER, ADMIN) |

### PRODUCTS
| Column | Type |
|--------|------|
| id | BIGINT PK |
| name | VARCHAR |
| description | TEXT |
| price | DECIMAL |
| category | VARCHAR |
| stock | INT |

### ORDERS
| Column | Type |
|--------|------|
| id | BIGINT PK |
| user_id | BIGINT FK |
| total_amount | DECIMAL |
| status | VARCHAR |
| created_at | TIMESTAMP |

### ORDER_ITEMS
| Column | Type |
|--------|------|
| id | BIGINT PK |
| order_id | BIGINT FK |
| product_id | BIGINT FK |
| quantity | INT |
| price | DECIMAL |

### COUPONS
| Column | Type |
|--------|------|
| id | BIGINT PK |
| code | VARCHAR UNIQUE |
| discount_type | ENUM(PERCENTAGE, FIXED) |
| value | DECIMAL |
| expiry_date | DATE |
| usage_limit | INT |
| min_order_value | DECIMAL |

---

## Complete Checkout Flow

1. User clicks **Checkout**
2. Cart Service fetches cart from Redis
3. Inventory Service **locks stock** (DB row lock or Redisson)
4. Order Service creates order → `PAYMENT_PENDING`
5. Payment Service creates Razorpay order
6. Frontend opens Razorpay popup
7. User completes payment
8. Razorpay sends **webhook**
9. Verify payment signature
10. Update order → `PAID`
11. Reduce stock permanently (unlock → deduct)
12. Clear Redis cart
13. Send email (Notification Service)

---

## Distributed System Concepts

| Concept | Implementation |
|---------|----------------|
| **Inventory Locking** | DB row-level locking OR Redis distributed lock (Redisson) |
| **Rate Limiting** | Spring Cloud Gateway + Redis (e.g. 100 req/min per IP) |
| **Idempotency** | Store Razorpay `payment_id` as unique; validate before processing |
| **Event Driven (optional)** | Kafka: Payment completed → Notification Service consumes |

---

## COPY-PASTE MASTER PROMPT

```
Act as a senior backend architect and full stack mentor.

Help me build a production-level Amazon/Flipkart-like E-commerce system using:

Frontend:
- React
- Redux Toolkit
- Tailwind CSS

Backend:
- Spring Boot Microservices
- MySQL
- Redis
- Spring Cloud Gateway
- JWT Authentication
- Razorpay Sandbox Payment Integration

Project Requirements:

1. Authentication Service
   - JWT login/signup
   - Role-based access (USER, ADMIN)
   - Refresh token mechanism

2. Product Service
   - CRUD products
   - Pagination and sorting
   - Category management
   - Search functionality

3. Cart Service
   - Redis-based cart storage
   - Add/update/remove items
   - Cart expiration (30 mins)
   - Cart sync after login

4. Inventory Service
   - Maintain stock
   - Lock stock during checkout
   - Release stock if payment fails
   - Prevent overselling

5. Order Service
   - Order lifecycle: CREATED → PAYMENT_PENDING → PAID → SHIPPED → DELIVERED
   - Failure states: CANCELLED, FAILED
   - Store order and order items

6. Payment Service
   - Razorpay sandbox integration
   - Create Razorpay order
   - Handle webhook
   - Verify signature
   - Idempotency handling (unique payment_id)

7. Coupon Service
   - Percentage and fixed discounts
   - Expiry validation
   - Usage limit
   - Min order value validation

8. Admin Service
   - Sales analytics
   - Revenue per day
   - Top selling products
   - User growth statistics

9. API Gateway
   - Route to microservices
   - Rate limiting using Redis
   - Centralized logging

10. Production Readiness
    - Dockerize all services
    - Deploy on AWS EC2
    - Use environment variables
    - Logging best practices
    - Exception handling
    - Validation
```

---

## Environment Variables (Reference)

```env
# Auth
JWT_SECRET=your-secret
JWT_EXPIRY_MS=3600000
REFRESH_EXPIRY_MS=604800000

# Razorpay
RAZORPAY_KEY_ID=rzp_test_xxx
RAZORPAY_KEY_SECRET=xxx
RAZORPAY_WEBHOOK_SECRET=xxx

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# MySQL
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DB=ecommerce
```
