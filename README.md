# Fable — E-Commerce Platform

A full-stack e-commerce application built with React, Node.js, Express, and MongoDB. Features a modern storefront, user dashboard, admin panel, and a secure REST API.

**Live Demo:** [fable-shopping.vercel.app](https://fable-shopping.vercel.app)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, Motion |
| Backend | Node.js, Express.js (ESM) |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT (httpOnly cookies) |
| Email | Brevo (Transactional Email) |
| Deployment | Vercel (Client + Server) |

---

## Project Structure

```
├── Client/          # React frontend (Vite + TypeScript)
│   ├── src/
│   │   ├── api/         # Axios instance & API calls
│   │   ├── components/  # UI components
│   │   ├── context/     # Auth & Cart context
│   │   ├── pages/       # Route-level pages
│   │   └── types/       # TypeScript interfaces
│   └── vercel.json      # Proxy rewrites for API
│
└── Server/          # Express REST API
    ├── api/
    │   └── index.js     # Vercel serverless entry point
    ├── src/
    │   ├── config/      # DB connection & seeding
    │   ├── controllers/ # Route handlers
    │   ├── middleware/  # Auth, admin, validation, error
    │   ├── models/      # Mongoose schemas
    │   └── routes/      # Express routers
    └── server.js        # Local development entry point
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB Atlas account

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/your-username/fable.git
cd fable
```

**2. Setup the Server**

```bash
cd Server
npm install
```

Create a `.env` file in the `Server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
MONGO_DB_NAME=e-commerce-backend
JWT_SECRET=your_jwt_secret
ADMIN_NAME=admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=yourpassword
CLIENT_ORIGIN=["http://localhost:5173"]
BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_sender_email
BREVO_SENDER_NAME=Fable
```

**3. Setup the Client**

```bash
cd Client
npm install
```

Create a `.env` file in the `Client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### Running Locally

```bash
# Terminal 1 — Start the server
cd Server
npm run dev

# Terminal 2 — Start the client
cd Client
npm run dev
```

### Seed Products

```bash
cd Server
npm run seed
```

---

## API Reference

Base URL (production): `https://fable-ecommerce-app-backend.vercel.app`

> 🔒 = Requires JWT authentication (httpOnly cookie)
> 🛡️ = Requires admin role

---

### Auth — `/api/auth`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/auth/register` | Register a new user | Public |
| `POST` | `/api/auth/login` | Login and receive auth cookie | Public |
| `POST` | `/api/auth/logout` | Clear auth cookie | Public |
| `POST` | `/api/auth/forgot-password` | Send OTP to email | Public |
| `POST` | `/api/auth/verify-otp` | Verify OTP, receive reset token | Public |
| `POST` | `/api/auth/reset-password` | Reset password with token | Public |

**Register body:**
```json
{ "name": "string", "email": "string", "password": "string (min 6)" }
```

**Login body:**
```json
{ "email": "string", "password": "string" }
```

---

### Users — `/api/users`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/users/profile` | Get current user profile | 🔒 |
| `PUT` | `/api/users/profile` | Update name, email, avatar, address | 🔒 |
| `PUT` | `/api/users/password` | Change password | 🔒 |
| `GET` | `/api/users/wishlist` | Get wishlist items | 🔒 |
| `POST` | `/api/users/wishlist` | Add product to wishlist | 🔒 |
| `DELETE` | `/api/users/wishlist/:productId` | Remove from wishlist | 🔒 |
| `GET` | `/api/users` | Get all users | 🔒 🛡️ |
| `GET` | `/api/users/stats` | Get all users with order stats | 🔒 🛡️ |
| `PUT` | `/api/users/:id/role` | Update user role | 🔒 🛡️ |
| `DELETE` | `/api/users/:id` | Delete a user | 🔒 🛡️ |

---

### Products — `/api/products`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/products` | Get paginated & filtered products | Public |
| `GET` | `/api/products/categories` | Get all categories | Public |
| `GET` | `/api/products/:id` | Get single product | Public |
| `GET` | `/api/products/admin/all` | Get all products including archived | 🔒 🛡️ |
| `POST` | `/api/products` | Create a product | 🔒 🛡️ |
| `PUT` | `/api/products/:id` | Update a product | 🔒 🛡️ |
| `PATCH` | `/api/products/:id/archive` | Toggle product archive status | 🔒 🛡️ |
| `DELETE` | `/api/products/:id` | Delete a product | 🔒 🛡️ |

**Query params for `GET /api/products`:**

| Param | Type | Description |
|-------|------|-------------|
| `category` | string | Filter by category |
| `brand` | string | Filter by brand |
| `minPrice` | number | Minimum price |
| `maxPrice` | number | Maximum price |
| `tag` | string | Filter by tag |
| `search` | string | Search by title |
| `availabilityStatus` | string | `In Stock`, `Low Stock`, `Out of Stock` |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 20) |

---

### Cart — `/api/cart`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/cart` | Get current user's cart | 🔒 |
| `POST` | `/api/cart` | Add item to cart | 🔒 |
| `PUT` | `/api/cart/:itemId` | Update item quantity | 🔒 |
| `DELETE` | `/api/cart/:itemId` | Remove item from cart | 🔒 |
| `DELETE` | `/api/cart/clear` | Clear entire cart | 🔒 |

**Add to cart body:**
```json
{
  "product": "productId",
  "title": "string",
  "thumbnail": "string",
  "variant": "string",
  "price": 0.00,
  "qty": 1
}
```

---

### Orders — `/api/orders`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/orders` | Place a new order | 🔒 |
| `GET` | `/api/orders/mine` | Get current user's orders | 🔒 |
| `GET` | `/api/orders/:id` | Get order by ID | 🔒 |
| `GET` | `/api/orders` | Get all orders | 🔒 🛡️ |
| `PUT` | `/api/orders/:id/status` | Update order status | 🔒 🛡️ |

**Create order body:**
```json
{
  "items": [{ "product": "productId", "qty": 1, "variant": "string" }],
  "shippingAddress": {
    "email": "string",
    "firstName": "string",
    "lastName": "string",
    "address": "string",
    "city": "string",
    "postalCode": "string"
  },
  "paymentMethod": "string"
}
```

**Order statuses:** `pending` · `processing` · `in_transit` · `delivered` · `cancelled`

---

## Deployment

Both the client and server are deployed separately on Vercel.

### Server

The Express app is adapted for Vercel's serverless runtime via `api/index.js` and `vercel.json`. Set the root directory to `Server` in your Vercel project settings and add all environment variables from the `.env` reference above.

### Client

Set the root directory to `Client`. The `vercel.json` rewrite rules proxy all `/api/*` requests to the backend, eliminating CORS issues. No additional environment variables are needed for production.

---

## License

MIT
