# CAus Donation Website

## Overview
A donation and support website for the Swiss club committee "CAus". German-language UI with red (#e60004) primary color and serif typography (Merriweather/Playfair Display).

## Architecture
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui components
- **Backend**: Express.js API
- **Database**: PostgreSQL with Drizzle ORM
- **Routing**: wouter (frontend), Express (backend)

## Key Pages
- `/` - Homepage with product cards grid and checkout flow
- `/admin` - Password-protected admin dashboard (password = SESSION_SECRET env var)

## Database Schema
- `products`: id, title, price (nullable for variable), description, max_stock, current_stock, is_limited
- `orders`: id, product_id, first_name, last_name, user_email, user_phone, comment, amount_pledged, created_at

## API Routes
- `GET /api/products` - List all products
- `POST /api/orders` - Create an order (decrements stock)
- `POST /api/admin/login` - Admin login
- `GET /api/admin/products` - List products (auth required via x-admin-password header)
- `GET /api/admin/orders` - List orders with product titles (auth required)
- `POST /api/admin/products` - Create product (auth via body password)
- `PATCH /api/admin/products/:id` - Update product (auth via body password)
- `POST /api/admin/products/:id/reset` - Reset product stock (auth via body password)

## Recent Changes
- Initial build: Complete donation website with homepage, checkout flow, admin dashboard
- Database seeded with 8 initial products as specified
