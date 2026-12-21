import { formatINR, formatDateTime } from './formatters';

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates an unmistakably labeled DEMO payment receipt graphic (SVG data URI).
 * Never mimics real banking/UPI apps and contains zero real UPI credentials.
 */
export function generateDemoReceiptDataUrl({
  orderId = 'ORD-DEMO',
  transactionId = 'DEMO-UTR-000000',
  amount = 249,
  studentName = 'Demo Student',
  noteTitle = 'Study Notes Pack',
  submittedAt = new Date().toISOString(),
  statusLabel = 'DEMO SUBMITTED',
}) {
  const safeOrder = escapeXml(orderId);
  const safeTxn = escapeXml(transactionId);
  const safeAmount = escapeXml(formatINR(amount));
  const safeName = escapeXml(studentName.slice(0, 28));
  const safeTitle = escapeXml(noteTitle.length > 34 ? `${noteTitle.slice(0, 31)}...` : noteTitle);
  const safeTime = escapeXml(formatDateTime(submittedAt));
  const safeStatus = escapeXml(statusLabel);

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="440" height="600" viewBox="0 0 440 600">
  <defs>
    <linearGradient id="hdr" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1E3A8A"/>
      <stop offset="100%" stop-color="#254EDB"/>
    </linearGradient>
    <pattern id="wm" width="190" height="120" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
      <text x="8" y="64" fill="#DC2626" fill-opacity="0.09" font-family="Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="2">DEMO ONLY</text>
    </pattern>
  </defs>

  <rect width="440" height="600" fill="#F1F5F9"/>
  <rect x="20" y="20" width="400" height="560" rx="22" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>

  <path d="M20 42 Q20 20 42 20 L398 20 Q420 20 420 42 L420 144 L20 144 Z" fill="url(#hdr)"/>
  <rect x="122" y="38" width="196" height="24" rx="12" fill="#F59E0B"/>
  <text x="220" y="54" text-anchor="middle" fill="#1E293B" font-family="Arial, sans-serif" font-size="10.5" font-weight="800" letter-spacing="1.2">SIMULATED DEMO RECEIPT</text>

  <text x="220" y="98" text-anchor="middle" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="34" font-weight="800">${safeAmount}</text>
  <text x="220" y="122" text-anchor="middle" fill="#DBEAFE" font-family="Arial, sans-serif" font-size="12" font-weight="600">${safeStatus} • NO REAL MONEY TRANSFERRED</text>

  <rect x="20" y="144" width="400" height="436" fill="url(#wm)"/>

  <rect x="44" y="168" width="352" height="46" rx="10" fill="#FEF3C7" stroke="#FCD34D"/>
  <text x="220" y="188" text-anchor="middle" fill="#92400E" font-family="Arial, sans-serif" font-size="11" font-weight="700">NOT A REAL PAYMENT PROOF</text>
  <text x="220" y="204" text-anchor="middle" fill="#B45309" font-family="Arial, sans-serif" font-size="10">Generated locally for BrightNotes demo testing</text>

  <g font-family="Arial, sans-serif">
    <text x="48" y="252" fill="#64748B" font-size="11" font-weight="600">ORDER ID</text>
    <text x="392" y="252" text-anchor="end" fill="#0F172A" font-size="12.5" font-weight="700">${safeOrder}</text>
    <line x1="48" y1="268" x2="392" y2="268" stroke="#E2E8F0"/>

    <text x="48" y="298" fill="#64748B" font-size="11" font-weight="600">DEMO TRANSACTION ID</text>
    <text x="392" y="298" text-anchor="end" fill="#1D4ED8" font-size="12" font-weight="700">${safeTxn}</text>
    <line x1="48" y1="314" x2="392" y2="314" stroke="#E2E8F0"/>

    <text x="48" y="344" fill="#64748B" font-size="11" font-weight="600">STUDENT</text>
    <text x="392" y="344" text-anchor="end" fill="#0F172A" font-size="12.5" font-weight="600">${safeName}</text>
    <line x1="48" y1="360" x2="392" y2="360" stroke="#E2E8F0"/>

    <text x="48" y="390" fill="#64748B" font-size="11" font-weight="600">STUDY NOTE</text>
    <text x="392" y="390" text-anchor="end" fill="#0F172A" font-size="12" font-weight="600">${safeTitle}</text>
    <line x1="48" y1="406" x2="392" y2="406" stroke="#E2E8F0"/>

    <text x="48" y="436" fill="#64748B" font-size="11" font-weight="600">PAID TO (PLACEHOLDER)</text>
    <text x="392" y="436" text-anchor="end" fill="#475569" font-size="12" font-weight="600">demo.teacher@exampleupi</text>
    <line x1="48" y1="452" x2="392" y2="452" stroke="#E2E8F0"/>

    <text x="48" y="482" fill="#64748B" font-size="11" font-weight="600">SUBMITTED AT</text>
    <text x="392" y="482" text-anchor="end" fill="#0F172A" font-size="11.5" font-weight="600">${safeTime}</text>
  </g>

  <g transform="translate(152, 508)">
    <rect width="136" height="44" rx="8" fill="#FFFFFF" stroke="#DC2626" stroke-width="2" stroke-dasharray="5 3"/>
    <text x="68" y="20" text-anchor="middle" fill="#DC2626" font-family="Arial, sans-serif" font-size="12" font-weight="800" letter-spacing="1.4">DEMO SAMPLE</text>
    <text x="68" y="35" text-anchor="middle" fill="#EF4444" font-family="Arial, sans-serif" font-size="8.5" font-weight="700">ZERO REAL VALUE</text>
  </g>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Compresses an uploaded image file to a lightweight JPEG data URL for thumbnail preview
 * while keeping full files optional in IndexedDB.
 */
export function readAndCompressImage(file, maxWidth = 960, quality = 0.78) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const dataUrl = reader.result;
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = Math.min(1, maxWidth / (img.width || maxWidth));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        try {
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
