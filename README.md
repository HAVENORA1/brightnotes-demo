# BrightNotes — Paid Notes Management System (Demo)

A modern, mobile-first interactive demo web application for teachers who sell paid study notes to students via WhatsApp communities.

> **Demo Disclaimer:** This prototype uses browser `localStorage` and `IndexedDB` for persistence and clearly labeled simulated payments (`DEMO ONLY`). Do **not** treat demo authentication or client-side storage as production-secure, and never transfer real money using the placeholder UPI details.

## Tech Stack

- React 19 + Vite 6
- Tailwind CSS v4
- React Router v7
- Lucide Icons
- Zero-dependency pure-JS PDF 1.4 generator (`src/utils/pdfGenerator.js`) for genuine downloadable sample & licensed PDFs

## Setup & Run

```bash
pnpm install
pnpm dev       # Starts dev server on http://localhost:5173
pnpm build     # Builds production bundle into dist/
pnpm preview   # Serves dist/ locally on http://localhost:4173
```

## Demo Login Credentials

| Role | Email | Password |
| --- | --- | --- |
| **Admin / Teacher** | `admin@demo.com` | `Demo12345` |
| **Student** | `student@demo.com` | `Demo12345` |

## Key Features

### Student Panel
- Home page with search, subject filter chips, Featured, Popular, and Latest notes sections.
- Full Catalog (`/notes`) with live search, subject filters, price cap filter, and sorting.
- Note Details (`/notes/:id`) with chapter overview, file info, interactive multi-page sample preview, real Sample PDF download, and access-aware CTA.
- Simulated Checkout (`/checkout/:id`) with order summary, non-scannable **DEMO ONLY** QR placeholder, fake placeholder UPI ID (`demo.teacher@exampleupi`), screenshot upload, and one-tap **Quick Fill Demo TXN & Receipt**.
- Student Dashboard (`/student`): My Purchased Notes (download unlocked PDFs), Pending/Rejected Orders (with rejection reason & resubmit), Payment History (receipt preview), Download History, and Profile Editor.

### Admin Panel (`/admin/*`, separated route guard)
- Overview dashboard with all 7 KPIs and interactive charts (7-day demo revenue bar chart, payment status donut chart, subject revenue bar chart).
- Payment Verification Queue (`/admin/payments`): screenshot lightbox, order details modal, **Approve & Unlock** (immediately unlocks note for student), and **Reject** with custom reason.
- Notes Management (`/admin/notes`): add/edit/delete notes, upload real PDFs (stored in IndexedDB under opaque R2-style keys), toggle Enable/Disable visibility.
- Order Management (`/admin/orders`): search, status/subject filters, and CSV export.
- Student Management (`/admin/students`): search registered students and inspect purchase/download history.
- Architecture & Demo Controls (`/admin/settings`): demo reset button and Cloudflare migration overview.

## Future Cloudflare Production Blueprint

- [`docs/CLOUDFLARE_MIGRATION.md`](docs/CLOUDFLARE_MIGRATION.md) — Pages, Workers, D1, R2 private bucket delivery & Razorpay webhook flow.
- [`docs/schema.sql`](docs/schema.sql) — Ready-to-adapt Cloudflare D1 SQL schema.
- `public/_redirects` — SPA routing rule for Cloudflare Pages.
