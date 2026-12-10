# Aashir Store: full-stack e-commerce

Next.js 14 + Tailwind CSS (frontend), Express + Node.js (backend), MongoDB (database).
Categories: Jackets, Shoes, Watches, Perfumes. Payment: cash on delivery.

## Features
- Home page, shop page with category filter, search and sorting, product detail page
- Cart saved in the browser, checkout with shipping address
- Sign up, log in (JWT), order history
- Admin page: add, edit, delete products and update order status
- Prices and stock are checked on the server when an order is placed

## Run it

You need Node.js 18+ and either local MongoDB or a free MongoDB Atlas cluster.

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env        # optional: without it, local MongoDB and a default JWT secret are used
npm run seed                # adds 16 products and an admin account
npm run dev                 # http://localhost:5000
```

### 2. Frontend (new terminal)
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev                 # http://localhost:3000
```

### Admin login
`admin@store.com` / `admin123` (created by the seed script). Change the password before you deploy.

## Notes
- Products have no photos at first, so a coloured tile is shown. In the admin page, paste an image URL into any product to show a real photo.
- To rename the store, search for "Aashir Store" in `frontend/components` and `frontend/app/layout.js`.
- Before deploying online, set your own `JWT_SECRET` (and `MONGO_URI`) in `backend/.env`.
- Free delivery above Rs 10,000, otherwise Rs 250. Change it in `backend/controllers/orderController.js` and `frontend/lib/format.js`.
- Next steps if you want to grow it: online payment (Stripe or a local gateway), image upload, order emails.
