# CAus Donation Website

## Overview
A donation and support website for the Swiss club committee "CAus". German-language UI (Du-form) with red (#e60004) primary color and serif typography (Merriweather/Playfair Display).

## Architecture
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui components
- **Backend**: Express.js API
- **Database**: PostgreSQL with Drizzle ORM
- **Email**: nodemailer (SMTP config via env vars)
- **Routing**: wouter (frontend), Express (backend)

## Key Pages
- `/` - Homepage with logo, "Freunde des CAus" benefits section, product cards with progress bars and public supporters, checkout flow with Vulgo and public mention
- `/admin` - Password-protected admin dashboard (password = SESSION_SECRET env var) with Vulgo column and isPublic toggle

## Database Schema
- `products`: id, title, price (nullable for variable), description, max_stock, current_stock, is_limited
- `orders`: id, product_id, first_name, last_name, user_email, user_phone, vulgo, comment, amount_pledged, is_public, created_at

## API Routes
- `GET /api/products` - List all products
- `GET /api/stats` - Public stats: total public orders + total pledged CHF
- `GET /api/products/:id/supporters` - List public Vulgo names for a product
- `GET /api/products/:id/leaderboard` - Top 10 public pledges for variable-price products
- `POST /api/orders` - Create an order (decrements stock, sends confirmation email)
- `POST /api/admin/login` - Admin login
- `GET /api/admin/products` - List products (auth required via x-admin-password header)
- `GET /api/admin/orders` - List orders with product titles (auth required)
- `POST /api/admin/products` - Create product (auth via body password)
- `PATCH /api/admin/products/:id` - Update product (auth via body password)
- `POST /api/admin/products/:id/reset` - Reset product stock (auth via body password)
- `PATCH /api/admin/orders/:id` - Toggle isPublic on order (auth via body password)

## Email Configuration
Uses nodemailer with SMTP. Set these env vars: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`. If not configured, email sending is skipped gracefully.

## Recent Changes
- Initial build: Complete donation website with homepage, checkout flow, admin dashboard
- Database seeded with 8 initial products as specified
- Added "Freunde des CAus" benefits section and thank-you success view
- Added Vulgo field and isPublic checkbox to orders (schema, checkout form, admin panel)
- Added stock progress bar on product cards (color-coded: green/yellow/red)
- Added public supporters display (Vulgo chips) on product tiles with "Unterstützer:" label
- Admin can toggle isPublic per order
- Email confirmation on order creation via nodemailer (configured with Mailgun SMTP)
- All UI text converted to "Du"-form
- Added logo_zofingia.png to homepage header
- Added navigation: small "Admin" link in homepage footer, "Hauptseite" back button in admin header
- Fixed variable donation: any product with null price shows amount input (min 50 CHF), regardless of limited/unlimited status
- Updated minimatch to 10.2.4 for security
- DE/FR bilingual UI (language.tsx), persisted to localStorage
- UI Design Polish (Task #3): Social proof strip, icon benefit cards, single CTA per product card, urgency label for low stock, amount input moved into checkout dialog, card hover lift effect, privacy note in checkout
