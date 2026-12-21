# Cloudflare Production Migration Guide

> **Important Security Notice:** The current application is an interactive **DEMO**. It stores accounts, orders, and notes in browser `localStorage` and `IndexedDB`. Do **not** treat demo authentication or client-side payment verification as production-secure.

## Target Production Stack

- **Frontend Hosting:** Cloudflare Pages (deploy `dist/`, `public/_redirects` is already included for SPA routing)
- **Backend API:** Cloudflare Workers (Hono or native Fetch router)
- **Database:** Cloudflare D1 using [`docs/schema.sql`](./schema.sql)
- **Private PDF & Screenshot Storage:** Cloudflare R2 (private bucket — **zero public access**)
- **Payments:** Razorpay Checkout + Server-verified Webhooks (keeping optional manual UPI review as fallback if desired)

## Mapping Demo Services → Worker Endpoints

| Demo Service (`src/services/api.js`) | Production Worker Route | Auth Requirement |
| --- | --- | --- |
| `authApi.login` / `register` | `POST /api/auth/login`, `POST /api/auth/register` | Public (returns HttpOnly signed cookie / JWT) |
| `notesApi.listEnabled` | `GET /api/notes` | Public |
| `notesApi.getById` | `GET /api/notes/:id` | Public (omits `r2_private_key`) |
| `ordersApi.createDemoOrder` | `POST /api/orders` | Student |
| `paymentsApi.submit` | `POST /api/payments/proof` | Student (uploads receipt to R2 private key) |
| `pdfService.getAuthorizedNotePdf` | `GET /api/notes/:id/download` | Student with row in `entitlements` (or Admin) |
| `paymentsApi.approve` / `reject` | `POST /api/admin/payments/:id/approve` / `reject` | Admin only |
| `notesApi.create` / `update` / `delete` | `POST/PATCH/DELETE /api/admin/notes` | Admin only |
| `studentsApi.list` | `GET /api/admin/students` | Admin only |
| `analyticsApi.getOverview` | `GET /api/admin/analytics` | Admin only |

## Razorpay Webhook Integration Plan (`src/services/payment.js`)

1. Student clicks **Buy Now** → Worker calls Razorpay Orders API using secret stored in Wrangler secrets (`RAZORPAY_KEY_SECRET`), creates `orders` row with `status = 'pending'`.
2. Browser opens Razorpay Checkout modal using the public `RAZORPAY_KEY_ID`.
3. Razorpay calls `POST /api/webhooks/razorpay` with `x-razorpay-signature`.
4. Worker verifies HMAC-SHA256 signature against `RAZORPAY_WEBHOOK_SECRET`, checks idempotency (`razorpay_payment_id`), updates `orders` & `payments` to `approved`, and inserts into `entitlements`.
5. Never unlock paid notes solely from a client callback without server-side signature verification.

## Secure Private PDF Delivery (Cloudflare R2)

- Upload full PDFs to a private R2 bucket under opaque keys: `private-notes/{noteId}/{uuid}.pdf`.
- Serve downloads through a Worker endpoint that:
  1. Verifies the caller's session cookie/JWT.
  2. Checks `SELECT 1 FROM entitlements WHERE student_id = ? AND note_id = ?` (or admin role).
  3. Streams the R2 object with `Content-Disposition: attachment` and logs into `download_logs`.
- Optionally stamp each downloaded PDF with buyer email/order ID to deter unauthorized sharing.
