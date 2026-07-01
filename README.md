# 🌸 Shree Vijayalakshmi Textiles — Full-Stack E-Commerce Platform

> Premium saree & ethnic wear e-commerce website with Next.js, Node.js, MongoDB Atlas, Razorpay, and Cloudinary.

---

## 📁 Project Structure

```
shree-vijayalakshmi-textiles/
├── frontend/                    # Next.js 14 App Router
│   ├── app/
│   │   ├── layout.js            # Root layout (Navbar, Footer, Toaster)
│   │   ├── page.js              # Home page (Hero, Collections, Testimonials)
│   │   ├── products/
│   │   │   ├── page.js          # Product listing with filters
│   │   │   └── [slug]/page.js   # Product detail + reviews
│   │   ├── cart/page.js         # Shopping cart
│   │   ├── checkout/page.js     # Checkout (address + Razorpay)
│   │   ├── orders/page.js       # Order history + tracking
│   │   ├── wishlist/page.js     # Wishlist
│   │   ├── profile/page.js      # User profile & addresses
│   │   ├── about/page.js        # About Us
│   │   ├── contact/page.js      # Contact + FAQ
│   │   ├── auth/login/page.js   # Login / Register / Forgot Password
│   │   └── admin/
│   │       ├── layout.js        # Admin sidebar layout
│   │       ├── page.js          # Dashboard (charts, stats)
│   │       ├── products/page.js # Product management
│   │       ├── orders/page.js   # Order management
│   │       ├── users/page.js    # Customer management
│   │       ├── coupons/page.js  # Coupon management
│   │       └── categories/page.js # Category management
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.js        # Sticky navbar + mega menu + mobile
│   │   │   └── Footer.js        # Footer with WhatsApp, links
│   │   ├── product/
│   │   │   └── ProductCard.js   # Product card with wishlist/cart
│   │   └── auth/
│   │       └── AuthProvider.js  # Zustand auth initializer
│   ├── lib/
│   │   ├── store.js             # Zustand stores (auth, cart, wishlist)
│   │   └── api.js               # Axios API helpers + formatPrice
│   └── styles/
│       └── globals.css          # Tailwind + custom luxury styles
│
└── backend/                     # Node.js + Express API
    └── src/
        ├── server.js            # Express app entry point
        ├── config/
        │   ├── db.js            # MongoDB connection
        │   └── cloudinary.js    # Cloudinary + Multer config
        ├── models/
        │   ├── User.js          # User schema (auth, addresses, wishlist)
        │   ├── Product.js       # Product schema (images, flags, SEO)
        │   └── index.js         # Category, Order, Review, Coupon, Cart
        ├── controllers/
        │   ├── authController.js    # Register, login, Google OAuth, OTP
        │   ├── productController.js # CRUD + filtering + home collections
        │   ├── orderController.js   # Orders + Razorpay payment
        │   └── adminController.js   # Dashboard, order mgmt, user mgmt
        ├── routes/
        │   ├── auth.js, products.js, categories.js
        │   ├── cart.js, orders.js, payment.js
        │   ├── wishlist.js, reviews.js, coupons.js
        │   ├── upload.js, admin.js, users.js
        │   └── index.js         # Combined route handlers
        ├── middleware/
        │   └── auth.js          # JWT protect + adminOnly + generateToken
        └── utils/
            ├── email.js         # Nodemailer email utility
            └── seed.js          # Database seeder
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier works)
- Cloudinary account (free tier)
- Razorpay account (test keys)
- Google Cloud Console (OAuth credentials)

---

## 🔧 Backend Setup

### 1. Install dependencies
```bash
cd backend
npm install
```

### 2. Environment variables
```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/svt_db

JWT_SECRET=your_very_long_secret_key_here
JWT_EXPIRES_IN=7d

GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxx

RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=xxxxx

CLOUDINARY_CLOUD_NAME=your_cloud
CLOUDINARY_API_KEY=xxxxx
CLOUDINARY_API_SECRET=xxxxx

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_gmail_app_password

FRONTEND_URL=http://localhost:3000
ADMIN_EMAIL=admin@yourdomain.com
```

### 3. Seed the database
```bash
npm run seed
```
This creates:
- Admin user (email from ADMIN_EMAIL, password: Admin@123)
- 8 product categories
- 8 sample products
- 3 discount coupons (WELCOME10, FESTIVAL500, BRIDAL15)

### 4. Start the server
```bash
npm run dev     # Development with nodemon
npm start       # Production
```

---

## 🎨 Frontend Setup

### 1. Install dependencies
```bash
cd frontend
npm install
```

### 2. Environment variables
```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
NEXT_PUBLIC_RAZORPAY_KEY=rzp_test_xxxxx
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 3. Start development server
```bash
npm run dev
```

Visit: http://localhost:3000

---

## 🌐 Deployment

### Backend → Render.com

1. Push backend to GitHub
2. Create new Web Service on Render
3. Set Build Command: `npm install`
4. Set Start Command: `node src/server.js`
5. Add all environment variables from `.env`
6. Deploy — note the URL (e.g. `https://svt-api.onrender.com`)

### Frontend → Vercel

1. Push frontend to GitHub
2. Import project on Vercel
3. Framework: Next.js (auto-detected)
4. Add environment variables:
   ```
   NEXT_PUBLIC_API_URL=https://svt-api.onrender.com/api
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=xxxxx
   NEXT_PUBLIC_RAZORPAY_KEY=rzp_live_xxxxx
   ```
5. Deploy

### Database → MongoDB Atlas

1. Create free cluster at mongodb.com/cloud/atlas
2. Create database user
3. Whitelist all IPs (0.0.0.0/0) for production
4. Get connection string and set `MONGODB_URI`

---

## 🔑 API Reference

### Authentication
```
POST /api/auth/register       — Register with email/password
POST /api/auth/login          — Login with email/password
POST /api/auth/google         — Google OAuth (credential token)
POST /api/auth/verify-otp     — Verify email OTP
POST /api/auth/forgot-password — Send reset link
PUT  /api/auth/reset-password/:token — Reset password
GET  /api/auth/me             — Get current user (protected)
```

### Products
```
GET    /api/products           — List with filters + pagination
GET    /api/products/home      — Home page collections
GET    /api/products/:slug     — Single product + related
POST   /api/products           — Create (admin)
PUT    /api/products/:id       — Update (admin)
DELETE /api/products/:id       — Soft delete (admin)
```

### Cart
```
GET    /api/cart               — Get user cart
POST   /api/cart/add           — Add item
PUT    /api/cart/item/:id      — Update quantity
DELETE /api/cart/item/:id      — Remove item
DELETE /api/cart/clear         — Clear cart
```

### Orders
```
POST   /api/orders             — Create order
GET    /api/orders             — User's orders
GET    /api/orders/:id         — Single order
PUT    /api/orders/:id/cancel  — Cancel order
```

### Payment
```
POST /api/payment/razorpay/create   — Create Razorpay order
POST /api/payment/razorpay/verify   — Verify payment signature
POST /api/payment/coupon/validate   — Validate coupon code
```

### Admin
```
GET  /api/admin/dashboard         — Stats + charts
GET  /api/admin/orders            — All orders
PUT  /api/admin/orders/:id/status — Update order status
GET  /api/admin/users             — All customers
PUT  /api/admin/users/:id/block   — Block/unblock user
GET  /api/admin/coupons           — All coupons
POST /api/admin/coupons           — Create coupon
PUT  /api/admin/coupons/:id       — Update coupon
DELETE /api/admin/coupons/:id     — Delete coupon
```

---

## 💳 Payment Flow (Razorpay)

```
1. User clicks "Pay ₹X,XXX"
2. POST /api/orders → creates order in DB (status: placed)
3. POST /api/payment/razorpay/create → get Razorpay order_id
4. Razorpay checkout opens (Cards, UPI, NetBanking)
5. User pays → Razorpay calls handler with payment details
6. POST /api/payment/razorpay/verify → HMAC signature check
7. Order status → "confirmed", payment status → "paid"
8. Redirect to order success page
```

### Test Cards (Razorpay)
```
Card:    4111 1111 1111 1111  (any future expiry, any CVV)
UPI:     success@razorpay
Net:     success (any)
```

---

## 🔐 Google OAuth Setup

1. Go to https://console.cloud.google.com
2. Create new project → APIs & Services → Credentials
3. Create OAuth 2.0 Client ID (Web application)
4. Add authorized JavaScript origins:
   ```
   http://localhost:3000
   https://yoursite.vercel.app
   ```
5. Add authorized redirect URIs:
   ```
   http://localhost:3000/auth/login
   https://yoursite.vercel.app/auth/login
   ```
6. Copy Client ID → set in both frontend & backend `.env`
7. Add Google Identity script to your `<head>` in `layout.js`:
   ```html
   <script src="https://accounts.google.com/gsi/client" async defer></script>
   ```

---

## ☁️ Cloudinary Image Upload

Images are uploaded through the admin panel:

1. Admin adds product → enters Cloudinary image URLs
2. Or use Cloudinary Upload Widget:
   ```javascript
   cloudinary.openUploadWidget({
     cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
     uploadPreset: 'svt_products'
   }, (error, result) => { ... });
   ```
3. Create an unsigned upload preset named `svt_products` in Cloudinary dashboard

---

## 🎨 Design System

### Colors
```css
--maroon-800: #7B1C2E    /* Primary brand */
--gold-500:   #C9A84C    /* Accent gold */
--cream:      #FAF6F0    /* Background */
--ivory:      #FDF8F2    /* Card background */
```

### Fonts
- **Headings**: Playfair Display (serif, luxury)
- **Accent**: Cormorant Garamond (decorative)
- **Body**: Inter (clean, modern)

### Utility Classes
```css
.btn-primary     /* Maroon filled button */
.btn-gold        /* Gold filled button */
.btn-outline     /* Maroon outlined button */
.card-luxury     /* White card with luxury shadow */
.input-field     /* Styled form input */
.section-title   /* Large serif heading */
.glass           /* Glassmorphism effect */
```

---

## 🛒 Features Checklist

### Customer Features
- [x] Browse products with advanced filters (category, color, material, price)
- [x] Full-text search
- [x] Sort by price, rating, popularity, newest
- [x] Product detail with image gallery, reviews, ratings
- [x] Add to cart / wishlist (requires login)
- [x] Quantity management in cart
- [x] Coupon code application
- [x] Address management (multiple addresses)
- [x] Razorpay payment (Cards, UPI, NetBanking)
- [x] Cash on Delivery
- [x] Order tracking with visual stepper
- [x] Order cancellation
- [x] Product reviews & ratings
- [x] Email/password & Google OAuth login
- [x] OTP email verification
- [x] Forgot/reset password
- [x] User profile management
- [x] WhatsApp order support

### Admin Features
- [x] Dashboard with revenue charts (Recharts)
- [x] Product CRUD with image URLs + flags
- [x] Order management + status updates
- [x] Customer management + block/unblock
- [x] Coupon CRUD with usage tracking
- [x] Category management

### Technical
- [x] JWT authentication + refresh
- [x] Google OAuth 2.0
- [x] bcrypt password hashing
- [x] Rate limiting (200/15min, 20/15min for auth)
- [x] XSS protection
- [x] Helmet security headers
- [x] CORS configuration
- [x] Input validation
- [x] Razorpay signature verification (HMAC-SHA256)
- [x] Zustand state management (persisted)
- [x] Framer Motion animations
- [x] Responsive mobile-first design
- [x] SEO metadata

---

## 📧 Email Setup (Gmail)

1. Enable 2-Factor Authentication on your Gmail
2. Go to Account → Security → App Passwords
3. Generate app password for "Mail"
4. Use this password as `EMAIL_PASS` in `.env`

Emails sent:
- Welcome + OTP verification
- Password reset link
- Order confirmation (extend `sendEmail` utility)

---

## 🌍 Multi-Language (Extending)

To add Tamil/Hindi support, install next-intl:
```bash
npm install next-intl
```

Add translation files:
```
/messages/en.json
/messages/ta.json   # Tamil
/messages/hi.json   # Hindi
```

---

## 🔧 Extending the Platform

### Add PWA Support
```bash
npm install next-pwa
```
Configure in `next.config.js` (already set up for it).

### Add AI Recommendations
Use `/api/products?category=X&isTrending=true` to build a rule-based recommender, or integrate Google Generative AI:
```javascript
import { GoogleGenerativeAI } from '@google/generative-ai';
const genai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
```

### Add Push Notifications
Integrate Firebase Cloud Messaging (FCM) for order status push notifications.

---

## 📞 Support & WhatsApp Integration

Update the WhatsApp number throughout:
- `Footer.js` → `wa.me/91XXXXXXXXXX`
- `ProductDetail` → WhatsApp order button
- `contact/page.js` → WhatsApp CTA

---

## 🔐 Security Checklist Before Production

- [ ] Change all test API keys to live keys
- [ ] Set `NODE_ENV=production` in backend
- [ ] Generate strong `JWT_SECRET` (32+ chars)
- [ ] Set correct `FRONTEND_URL` in backend CORS
- [ ] Enable MongoDB Atlas IP Whitelist (or use 0.0.0.0/0 carefully)
- [ ] Set up SSL on custom domain
- [ ] Review Razorpay webhook signature verification
- [ ] Remove `console.log` statements from production code
- [ ] Set up error monitoring (Sentry)

---

## 📦 Sample Coupon Codes (Seeded)

| Code         | Type       | Value | Min Order | Max Discount |
|--------------|------------|-------|-----------|--------------|
| WELCOME10    | Percentage | 10%   | ₹1,000    | ₹1,000       |
| FESTIVAL500  | Fixed      | ₹500  | ₹5,000    | —            |
| BRIDAL15     | Percentage | 15%   | ₹10,000   | ₹5,000       |

---

## 🏗️ Tech Stack Summary

| Layer        | Technology                          |
|--------------|-------------------------------------|
| Frontend     | Next.js 14, React 18, Tailwind CSS  |
| Animations   | Framer Motion                       |
| State        | Zustand (persisted)                 |
| HTTP Client  | Axios                               |
| Backend      | Node.js, Express.js                 |
| Database     | MongoDB Atlas + Mongoose            |
| Auth         | JWT + bcrypt + Google OAuth 2.0     |
| Payments     | Razorpay (Cards, UPI, NetBanking)   |
| Images       | Cloudinary                          |
| Email        | Nodemailer + Gmail SMTP             |
| Charts       | Recharts                            |
| Security     | Helmet, XSS-Clean, Rate Limiting    |
| Deployment   | Vercel (frontend) + Render (backend)|

---

*Built with ❤️ for Shree Vijayalakshmi Textiles — Celebrating the art of Indian weaving.*
