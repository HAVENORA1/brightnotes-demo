/**
 * Payment Provider Abstraction
 * Active in Demo: `demo_upi_manual` (simulated manual UPI proof submission)
 * Planned for Production: `razorpay` (server-side order creation + HMAC webhook verification)
 */

export const DEMO_PAYMENT_CONFIG = {
  provider: 'demo_upi_manual',
  displayName: 'DEMO UPI Payment (Simulated)',
  demoUpiId: 'demo.teacher@exampleupi', // Fake placeholder — NOT a real UPI ID
  payeeName: 'BrightNotes Demo Account',
  isDemo: true,
};

export const PAYMENT_PROVIDERS = {
  demo_upi_manual: {
    id: 'demo_upi_manual',
    label: 'Demo Manual UPI Verification',
    status: 'active_demo',
    description: 'Students submit a fake demo transaction ID and receipt image for admin verification.',
  },
  razorpay: {
    id: 'razorpay',
    label: 'Razorpay Checkout & Webhook',
    status: 'planned',
    description: 'Server creates Razorpay order, verifies HMAC-SHA256 webhook signature on Cloudflare Worker, and unlocks note automatically.',
    requiredSecrets: ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'RAZORPAY_WEBHOOK_SECRET'],
  },
};

/**
 * Future Razorpay adapter stub. Throws intentionally if invoked before backend setup.
 */
export async function initiateRazorpayCheckout() {
  throw new Error(
    'Razorpay is not configured in Demo Mode. Deploy the Cloudflare Worker endpoints (see docs/CLOUDFLARE_MIGRATION.md) to enable live payments.'
  );
}
