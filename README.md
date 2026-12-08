# Belo.fur — Modern Furniture E-Commerce Platform

Belo.fur is a full-stack furniture e-commerce application built with **React, TypeScript, Tailwind CSS, and Zustand** on the frontend and **Laravel (Sanctum)** on the backend. It combines a clean, curated storefront experience for shoppers with complete order lifecycle, inventory, and customer management tools for administrators.

## Features

### Storefront & Shopping Experience

* **Curated Furniture Catalog:** Browse featured pieces and full collections with category filtering, keyword search, price range controls, quick-ship availability filtering, sorting, and pagination.

* **Guest-to-Account Cart Merging:** Shoppers can build a cart as a guest and seamlessly merge their items into their authenticated customer account upon sign-in.

* **Streamlined Checkout:** Smooth checkout flow with clear pricing, shipping details, and order confirmation.

### Customer Account & Order Management

* **Profile & Security Settings:** View account overview details (role, email verification status, membership date), update profile information (`name`, `email`), and change passwords.

* **Order History & Receipt Drawer:** Filter orders by status, search past purchases, paginate results, and inspect itemized furniture receipts, shipping addresses, and payment statuses in a slide-over drawer.

* **Self-Service Order Cancellation:** Customers can cancel their own `pending` or `processing` orders with confirmation prompts and instant UI synchronization.

### Admin Dashboard

* **Store & Fulfillment Metrics:** Monitor paid order revenue, active orders, low-stock furniture pieces, and new customer accounts.

* **Order Fulfillment & Cancellation:** Filter and paginate customer orders, advance order statuses (`pending` → `processing` → `shipped` → `delivered`), and cancel eligible (`pending` or `processing`) orders.

* **Customer Directory & Verification:** View registered buyers, shipping regions, order counts, lifetime spend, and manually verify customer email addresses.

## Tech Stack

### Frontend

* **React** & **TypeScript**

* **React Router** (role-based and guest route protection)

* **Zustand** (state management for auth/user, cart, orders, products, and toasts)

* **Axios** (REST API client)

* **Tailwind CSS** & **Lucide React** (styling and iconography)

### Backend

* **Laravel** (RESTful `/api/v1` endpoints)

* **Laravel Sanctum** (authentication)

* **Role & Admin Middleware** (`admin` and `customer` access control)

## Project Structure

```
├── src/
│   ├── components/
│   │   ├── account/          # ProfileDetailsCard, ChangePasswordCard, AccountOverviewCard
│   │   ├── admin/            # RecentOrdersTable, CustomersTab, StatCards
│   │   ├── orders/           # OrderCard, OrderDetailsDrawer, OrderFilters, OrderPagination
│   │   └── products/         # ProductGrid, ProductCard, ProductFilterSidebar, ProductToolbar
│   ├── pages/                # HomePage, ProductsPage, CartPage, CheckoutPage, OrderHistoryPage, AccountPage, DashboardPage
│   ├── services/             # API service modules (order, customerService, userService, productService, etc.)
│   ├── stores/               # Zustand stores (order, userStore, cartStore, productStore, toastStore, authStore)
│   ├── types/                # TypeScript interfaces & types (order.types.ts, user.types.ts, customer.types.ts)
│   ├── utils/                # Formatting & order helpers
│   └── App.tsx               # Application routing & user/cart initialization

```

## Key API Endpoints

### Customer

* `GET /v1/orders` — List authenticated customer's orders

* `GET /v1/orders/{orderId}` — Fetch a single customer order

* `PATCH /v1/orders/{orderId}/cancel` — Cancel a `pending` or `processing` order belonging to the customer

### Admin (`auth:sanctum`, `admin`)

* `GET /v1/admin/orders` — List all customer orders

* `GET /v1/admin/orders/{order}` — View order details

* `PATCH /v1/admin/orders/{order}/status` — Update order fulfillment status

* `PATCH /v1/admin/orders/{order}/cancel` — Cancel an eligible customer order

* `GET /v1/admin/customers` — Paginated customer directory

* `PATCH /v1/admin/customers/{customer}/verify-email` — Mark a customer's email as verified

## Getting Started

### Prerequisites

* Node.js & npm/pnpm/yarn

* PHP & Composer with the Laravel backend configured and running

## Conventions & Business Rules

* **Order Cancellation:** Permitted only when an order's status is `pending` or `processing`. Attempting to cancel `shipped`, `delivered`, or already `cancelled` orders is blocked on both the client and backend.

* **Notifications:** User feedback is handled consistently through the global toast store (`useToastStore`).