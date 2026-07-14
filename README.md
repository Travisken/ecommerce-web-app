# Maison — Premium E-commerce (Next.js + TypeScript + Firebase)

A full storefront rebuilt on Next.js 14 (App Router) + TypeScript, with:

- **Auth**: Firebase Authentication (email/password + Google), plus an `admin` custom claim for staff access
- **Database**: Firestore, accessed through Next.js API routes (`app/api/**`) using the Firebase Admin SDK — the browser never talks to Firestore directly
- **Payments**: user chooses **Paystack** or **Flutterwave** at checkout; both use hosted checkout redirect + server-side verification
- **Cart & Wishlist**: synced across devices — signed-in users' cart/wishlist live in Firestore (`carts/{uid}`, `wishlists/{uid}`) and are merged with anything added as a guest on the current device the moment they sign in. Guests still get instant `localStorage` persistence with no account required.
- **Admin dashboard** (`/admin`): manage products (create/edit/delete) and users (promote/demote admin, enable/disable accounts)
- **Animation**: Framer Motion for micro-interactions, GSAP + ScrollTrigger for scroll reveals (`components/AnimatedSection.tsx`)
- **Styling**: Tailwind CSS with a premium plum/ink/sand/gold palette

## 1. Install

```bash
npm install
```

## 2. Configure environment

```bash
cp .env.local.example .env.local
```

Fill in Firebase client + admin keys and your Paystack/Flutterwave secret keys (see the file for where to find each one). Enable **Authentication → Email/Password** and **Google** in the Firebase Console, and create a **Firestore database**.

## 3. Make yourself an admin

```bash
node scripts/setAdmin.mjs you@example.com
```

Sign out and back in on the site — you'll now see `/admin` unlock. Run the same script with `--revoke` to remove admin access from an account.

## 4. Seed sample products (optional)

```bash
node scripts/seedProducts.mjs
```

Or just use `/admin/products/new` once you're an admin.

## 5. Run

```bash
npm run dev
```

Visit `http://localhost:3000`. Admin dashboard is at `/admin`.

## Suggested Firestore security rules

All reads/writes to `products`, `carts`, `wishlists`, and `orders` go through server-side API routes using the Admin SDK (which bypasses security rules entirely), so the rules below simply lock the client SDK out — defense in depth in case Firestore is ever queried directly from the browser in the future.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false; // everything goes through Admin SDK API routes
    }
  }
}
```

## How the admin dashboard is secured

`/admin/*` pages check `isAdmin` (derived from the Firebase ID token's `admin` custom claim) client-side purely for UX — redirecting non-admins immediately instead of flashing the dashboard. **The actual enforcement happens server-side**: every `/api/admin/*` route independently calls `requireAdmin()`, which re-verifies the ID token and checks the custom claim before touching Firestore or Firebase Auth. A user cannot get admin access by manipulating client state.

## How cart/wishlist sync works

1. Guests: read/write `localStorage` only (`guestCartItems`, `guestWishlist`).
2. On sign-in: the client fetches `/api/cart` and `/api/wishlist` (their Firestore-backed state from any other device), merges in whatever was in `localStorage` on *this* device (summing quantities for matching product/color/size), writes the merged result back, then clears the local guest keys.
3. Every subsequent change updates React state immediately (instant UI) and debounces a `PUT` to `/api/cart` / `/api/wishlist` (800ms) so rapid clicks don't spam Firestore writes.
4. Opening the site on a second device while signed in fetches the same Firestore-backed cart — that's the cross-device sync.

## How checkout works

1. `app/checkout/page.tsx` collects a shipping address and payment provider choice.
2. It calls `POST /api/orders` (authenticated via Firebase ID token) to create a `pending` order in Firestore.
3. It calls `POST /api/payment/{provider}/initiate`, which asks Paystack/Flutterwave for a hosted checkout URL, then redirects the browser there.
4. After payment, the provider redirects back to `/checkout?provider=...&orderId=...&reference=...` (Paystack) or `...&transaction_id=...` (Flutterwave).
5. The checkout page calls `GET /api/payment/{provider}/verify`, which re-confirms the transaction directly with the provider's API (never trusts the redirect alone) and updates the order status in Firestore.

## What's intentionally left for you to extend

- **Product images**: sample data and the admin product form point at URLs/`/public/placeholder.jpeg` — wire up real uploads (Firebase Storage or Cloudinary) instead of pasting URLs.
- **Order management UI in admin**: `GET /api/orders` exists for customers; an `/admin/orders` view (list, update status, refunds) isn't built yet.
- **Webhooks**: for production robustness, add Paystack/Flutterwave webhook endpoints as a second source of truth alongside the redirect-based verification already implemented.
- **Order history page for customers**: `GET /api/orders` is ready; wire up a `/account/orders` page whenever you're ready.
- **Reviews**: the `Product.review` field and types are in place but not yet surfaced in the UI.
- **Landing page sections**: added Categories, Trusted-By, Testimonials, and FAQ this pass — the original brief listed many more (Flash Sales countdown, Instagram gallery, blog preview, etc.); happy to add specific ones on request.

