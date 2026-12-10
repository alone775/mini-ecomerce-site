# WebEngOEL — Full-Stack PERN E-Commerce Module

A production-structured mini e-commerce module built on the **PERN Stack** (**PostgreSQL**, **Express.js**, **React 19**, **Node.js**) with **React Router DOM**, **Redux Toolkit**, **Axios**, and **Tailwind CSS**.

---

## Project Structure

```text
E:\webengoel
├── backend/
│   ├── src/
│   │   ├── config/db.js               # PostgreSQL pg Pool + connection helpers
│   │   ├── controllers/
│   │   │   ├── orderController.js     # Transactional checkout + order lookup
│   │   │   └── productController.js   # Catalog listing, search, category filter, detail
│   │   ├── db/
│   │   │   ├── schema.sql             # PostgreSQL DDL (products, orders, order_items)
│   │   │   ├── seed.js                # Idempotent sample product seeder (12 items)
│   │   │   └── init.js                # Schema + seed runner
│   │   ├── middleware/
│   │   │   ├── errorHandler.js        # AppError, 404, PostgreSQL error mapping
│   │   │   └── validateRequest.js     # Param ID & checkout payload validation
│   │   ├── routes/
│   │   │   ├── orderRoutes.js
│   │   │   └── productRoutes.js
│   │   ├── app.js                     # Express app, CORS, JSON parser, routes
│   │   └── server.js                  # DB initialization + HTTP startup
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/                # Navbar, Footer, ProductCard, Skeleton, EmptyState
    │   ├── context/ToastContext.jsx   # Accessible toast notifications
    │   ├── pages/
    │   │   ├── HomePage.jsx           # / — Catalog, search, category pills, sort
    │   │   ├── ProductDetailsPage.jsx # /products/:id — Full specs, stock & quantity picker
    │   │   ├── CartPage.jsx           # /cart — Redux cart management & summary
    │   │   ├── CheckoutPage.jsx       # /checkout — Form validation & transactional submit
    │   │   └── OrderSuccessPage.jsx   # /order-success/:id — DB-verified confirmation
    │   ├── services/api.js            # Axios client & API helpers
    │   ├── store/
    │   │   ├── cartSlice.js           # Redux Toolkit slice + selectors + localStorage sync
    │   │   └── store.js               # Redux store configuration
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── .env.example
    ├── vite.config.js
    └── package.json
```

---

## System Architecture

```mermaid
flowchart LR
  UI["React 19 + React Router DOM"] -->|"Dispatch cart actions"| Redux["Redux Toolkit (cartSlice)"]
  Redux <-->|"Sync persistence"| LS["localStorage"]
  UI -->|"Axios REST requests"| API["Express.js REST API"]
  API -->|"Validation & Error Middleware"| Ctrl["Controllers"]
  Ctrl -->|"Parameterized SQL + BEGIN/COMMIT"| PG[("PostgreSQL 19")]
```

---

## Database Schema (PostgreSQL)

- **`products`**: `id`, `name`, `description`, `price`, `category`, `image_url`, `stock`, `created_at`
- **`orders`**: `id`, `customer_name`, `customer_email`, `total_amount`, `status`, `idempotency_key`, `created_at`
- **`order_items`**: `id`, `order_id` (`FK -> orders.id`), `product_id` (`FK -> products.id`), `quantity`, `unit_price`

Checkout (`POST /api/orders`) runs inside a PostgreSQL transaction (`BEGIN` → `SELECT ... FOR UPDATE` → server-side price & stock verification → insert `orders` + `order_items` → decrement `products.stock` → `COMMIT`).

---

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | API and PostgreSQL connection health check |
| `GET` | `/api/products` | List products (`?search=`, `?category=`, `?sort=`) |
| `GET` | `/api/products/categories` | List distinct product categories |
| `GET` | `/api/products/:id` | Retrieve single product details |
| `POST` | `/api/orders` | Validate stock, compute server total, create order atomically |
| `GET` | `/api/orders/:id` | Retrieve order details with line items |

---

## Prerequisites & Setup

### 1. Start PostgreSQL & Create Database
PostgreSQL 19 is installed via Scoop at `C:\Users\wasay\scoop\apps\postgresql\current\`.

```powershell
# Start PostgreSQL server
pg_ctl -D "C:\Users\wasay\scoop\apps\postgresql\current\data" start

# Create database (already created if running locally)
psql -U postgres -c "CREATE DATABASE webengoel_ecommerce;"
```

### 2. Configure & Run Backend
```powershell
cd E:\webengoel\backend
copy .env.example .env
# Edit .env if your PostgreSQL credentials differ (DB_PASSWORD is blank for local Scoop trust auth)
npm install
npm run db:init
npm run dev
```
Backend runs at `http://localhost:5000`.

### 3. Configure & Run Frontend
```powershell
cd E:\webengoel\frontend
copy .env.example .env
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.
