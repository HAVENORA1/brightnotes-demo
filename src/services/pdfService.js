import { generateStudyNotePdfBlob } from '../utils/pdfGenerator';
import { blobStore } from './blobStore';
import { sanitizeSlug } from '../utils/formatters';

/**
 * Access-controlled PDF service.
 * Never exposes public URLs to paid PDF files.
 * Production replacement: Cloudflare Worker streams private R2 objects after
 * verifying signed session cookie + D1 `entitlements` row.
 */

export function canAccessFullNote(user, noteId, orders = []) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  return orders.some(
    (order) => order.studentId === user.id && order.noteId === noteId && order.status === 'approved'
  );
}

export async function getSamplePreviewPdfBlob(note) {
  return generateStudyNotePdfBlob(note, {
    isSample: true,
    buyerName: 'Sample Preview',
  });
}

export async function getAuthorizedFullPdfBlob(note, user, orders) {
  if (!canAccessFullNote(user, note.id, orders)) {
    throw new Error('Access denied: this study note is not unlocked for your account yet.');
  }

  // If an admin uploaded a real PDF in demo mode, serve it from IndexedDB opaque key
  if (note.hasUploadedPdf && note.r2Key) {
    const storedBlob = await blobStore.get(note.r2Key);
    if (storedBlob) {
      return storedBlob;
    }
  }

  return generateStudyNotePdfBlob(note, {
    isSample: false,
    buyerName: user.name || user.email,
  });
}

export function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function openBlobInNewTab(blob) {
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank', 'noopener,noreferrer');
  if (!win) {
    // Fallback if pop-up blocked: download directly
    triggerBlobDownload(blob, 'brightnotes-preview.pdf');
  }
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function makeNoteDownloadFilename(note, isSample = false) {
  const slug = sanitizeSlug(note.title);
  return isSample ? `${slug}-sample-preview.pdf` : `${slug}-brightnotes-full.pdf`;
}
