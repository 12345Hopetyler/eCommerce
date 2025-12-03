# nextjs-app (eCommerce starter)

This project is a minimal demo eCommerce app (Next.js + Prisma + SQLite) showcasing a small online store flow: products, cart, checkout (Stripe), admin, and analytics.

## Quick start

1. Install dependencies

```powershell
cd nextjs-app
npm install
```

2. Copy or edit `.env` and set keys (example provided in `.env`)

Required for local test:

- DATABASE_URL=file:./prisma/dev.db
- NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY (optional for Stripe UI)
- STRIPE_SECRET_KEY (optional)
- ADMIN_KEY (used by admin UI)

3. Generate Prisma client, apply migrations and seed DB

```powershell
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
```

4. Run dev server

```powershell
npm run dev
```

5. Smoke test the database to make sure seed ran

```powershell
npm run smoke
```

## API overview

- GET /api/products — list products
- GET /api/products/:slug — product detail
- GET /api/cart?sessionId=... — get a cart
- POST /api/cart — add item to cart (body: sessionId, productId, variantId?, quantity)
- POST /api/checkout — create order + optional Stripe Checkout session
- POST /api/webhooks/stripe — stripe webhook handler (demo only, no signature verification)
- Admin endpoints (require header `x-admin-key` matching ADMIN_KEY):
  - GET /api/admin/products
  - POST /api/admin/products
  - GET/PATCH/DELETE /api/admin/products/:id
  - GET /api/admin/analytics

## Notes

- This is a demo starter app. For production, add proper authentication, webhook signature verification, transactional handling, file/image uploads, HTTPS, and background job/email delivery.
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
