import { loadStore, saveStore, resetStore, loadSession, saveSession } from './storage';
import { blobStore } from './blobStore';
import { generateId, sanitizeSlug } from '../utils/formatters';

/**
 * Unified async repository layer.
 * In demo mode this operates on browser localStorage + IndexedDB.
 * Swap each method body with `fetch('/api/...')` calls when connecting to
 * Cloudflare Workers + D1 + R2 (see docs/CLOUDFLARE_MIGRATION.md).
 */

function stripPassword(user) {
  if (!user) return null;
  const { password: _unused, ...safe } = user;
  return safe;
}

function getStoreSnapshot() {
  return loadStore();
}

export const authApi = {
  getCurrentUser() {
    const session = loadSession();
    if (!session?.userId) return null;
    const store = getStoreSnapshot();
    const user = store.users.find((u) => u.id === session.userId);
    return user ? stripPassword(user) : null;
  },

  login({ email, password }) {
    const store = getStoreSnapshot();
    const normalized = String(email || '').trim().toLowerCase();
    const user = store.users.find((u) => u.email.toLowerCase() === normalized);
    if (!user || user.password !== password) {
      throw new Error('Invalid email or password. Try the demo credentials shown below.');
    }
    saveSession(user.id);
    return stripPassword(user);
  },

  register({ name, email, phone, password, examTarget }) {
    const store = getStoreSnapshot();
    const normalized = String(email || '').trim().toLowerCase();
    if (!name?.trim()) throw new Error('Full name is required.');
    if (!normalized || !normalized.includes('@')) throw new Error('Enter a valid email address.');
    if (!phone?.trim()) throw new Error('WhatsApp / phone number is required.');
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    if (store.users.some((u) => u.email.toLowerCase() === normalized)) {
      throw new Error('An account with this email already exists. Please sign in.');
    }

    const newUser = {
      id: generateId('usr'),
      name: name.trim(),
      email: normalized,
      phone: phone.trim(),
      examTarget: examTarget?.trim() || 'Self Study',
      role: 'student',
      password,
      createdAt: new Date().toISOString(),
    };
    const updated = { ...store, users: [...store.users, newUser] };
    saveStore(updated);
    saveSession(newUser.id);
    return stripPassword(newUser);
  },

  updateProfile(userId, patch) {
    const store = getStoreSnapshot();
    const users = store.users.map((u) =>
      u.id === userId
        ? {
            ...u,
            name: patch.name?.trim() || u.name,
            phone: patch.phone?.trim() || u.phone,
            examTarget: patch.examTarget !== undefined ? patch.examTarget.trim() : u.examTarget,
          }
        : u
    );
    saveStore({ ...store, users });
    const updated = users.find((u) => u.id === userId);
    return stripPassword(updated);
  },

  logout() {
    saveSession(null);
  },
};

export const notesApi = {
  async saveNote(payload, pdfFile = null) {
    const store = getStoreSnapshot();
    const isEdit = Boolean(payload.id);
    const now = new Date().toISOString();
    const id = isEdit ? payload.id : generateId('note');
    let existing = isEdit ? store.notes.find((n) => n.id === id) : null;

    let r2Key = existing?.r2Key || `private-notes/${id}/${sanitizeSlug(payload.title)}.pdf`;
    let hasUploadedPdf = existing?.hasUploadedPdf || false;
    let uploadedFileName = existing?.uploadedFileName || null;
    let fileSizeBytes = Number(payload.fileSizeBytes) || existing?.fileSizeBytes || 2400000;

    if (pdfFile) {
      r2Key = `private-notes/${id}/${Date.now()}-${sanitizeSlug(pdfFile.name)}.pdf`;
      await blobStore.put(r2Key, pdfFile);
      hasUploadedPdf = true;
      uploadedFileName = pdfFile.name;
      fileSizeBytes = pdfFile.size || fileSizeBytes;
    }

    const chapters = Array.isArray(payload.chapters)
      ? payload.chapters.map((c) => c.trim()).filter(Boolean)
      : String(payload.chapters || '')
          .split('\n')
          .map((c) => c.trim())
          .filter(Boolean);

    const tags = Array.isArray(payload.tags)
      ? payload.tags.map((t) => t.trim()).filter(Boolean)
      : String(payload.tags || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);

    const record = {
      id,
      title: payload.title.trim(),
      slug: sanitizeSlug(payload.title),
      subject: payload.subject,
      examLevel: payload.examLevel?.trim() || 'Boards / Competitive',
      shortDescription:
        payload.shortDescription?.trim() ||
        payload.description.trim().slice(0, 110),
      description: payload.description.trim(),
      price: Math.max(0, Number(payload.price) || 0),
      mrp: Math.max(Number(payload.price) || 0, Number(payload.mrp) || Number(payload.price) || 0),
      pages: Math.max(1, Number(payload.pages) || existing?.pages || 24),
      fileSizeBytes,
      language: payload.language?.trim() || existing?.language || 'English',
      edition: payload.edition?.trim() || existing?.edition || '2026-27',
      author: payload.author?.trim() || existing?.author || 'Prof. Ananya Sharma',
      tags: tags.length ? tags : [payload.subject, 'Study Notes'],
      chapters: chapters.length
        ? chapters
        : ['Core Concept Summary', 'Key Formulas & Rules', 'Solved Examples', 'Quick Revision Sheet'],
      previewContent: existing?.previewContent || [
        {
          heading: '1. Chapter Highlights & Summary',
          body: payload.description.trim(),
          formula: 'Read -> Understand -> Practice -> Revise',
          bullets: (chapters.length ? chapters : ['Structured revision module prepared by educator.']).slice(0, 3),
        },
      ],
      r2Key,
      hasUploadedPdf,
      uploadedFileName,
      isFeatured: Boolean(payload.isFeatured),
      isPopular: Boolean(payload.isPopular ?? existing?.isPopular ?? false),
      isEnabled: payload.isEnabled !== undefined ? Boolean(payload.isEnabled) : true,
      rating: existing?.rating || 4.8,
      salesCount: existing?.salesCount || 0,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    const notes = isEdit
      ? store.notes.map((n) => (n.id === id ? record : n))
      : [record, ...store.notes];
    saveStore({ ...store, notes });
    return { record, notes };
  },

  toggleEnabled(noteId) {
    const store = getStoreSnapshot();
    const notes = store.notes.map((n) =>
      n.id === noteId ? { ...n, isEnabled: !n.isEnabled, updatedAt: new Date().toISOString() } : n
    );
    saveStore({ ...store, notes });
    return notes;
  },

  async deleteNote(noteId) {
    const store = getStoreSnapshot();
    const target = store.notes.find((n) => n.id === noteId);
    if (target?.hasUploadedPdf && target.r2Key) {
      await blobStore.remove(target.r2Key);
    }
    const notes = store.notes.filter((n) => n.id !== noteId);
    saveStore({ ...store, notes });
    return notes;
  },
};

export const ordersApi = {
  submitDemoPayment({
    student,
    note,
    transactionId,
    contactPhone,
    contactEmail,
    studentNote,
    screenshotUrl,
    screenshotFileName,
  }) {
    const store = getStoreSnapshot();
    const now = new Date().toISOString();
    const orderId = generateId('ORD');
    const paymentId = generateId('PAY');

    const alreadyOwned = store.orders.some(
      (o) => o.studentId === student.id && o.noteId === note.id && o.status === 'approved'
    );
    if (alreadyOwned) {
      throw new Error('You already own this note. Open My Library to download it.');
    }

    const order = {
      id: orderId,
      studentId: student.id,
      noteId: note.id,
      amount: note.price,
      paymentProvider: 'demo_upi_manual',
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };

    const payment = {
      id: paymentId,
      orderId,
      studentId: student.id,
      noteId: note.id,
      amount: note.price,
      transactionId: transactionId.trim(),
      screenshotUrl,
      screenshotFileName: screenshotFileName || 'demo-payment-proof.png',
      screenshotBlobKey: null,
      contactPhone: contactPhone.trim(),
      contactEmail: contactEmail.trim(),
      studentNote: (studentNote || '').trim(),
      status: 'pending',
      rejectionReason: '',
      submittedAt: now,
      verifiedAt: null,
      verifiedBy: null,
    };

    const updated = {
      ...store,
      orders: [order, ...store.orders],
      payments: [payment, ...store.payments],
    };
    saveStore(updated);
    return { order, payment, store: updated };
  },

  approvePayment(paymentId, adminId) {
    const store = getStoreSnapshot();
    const target = store.payments.find((p) => p.id === paymentId);
    if (!target) throw new Error('Payment submission not found.');
    if (target.status === 'approved') return store;

    const now = new Date().toISOString();
    const payments = store.payments.map((p) =>
      p.id === paymentId
        ? { ...p, status: 'approved', verifiedAt: now, verifiedBy: adminId, rejectionReason: '' }
        : p
    );
    const orders = store.orders.map((o) =>
      o.id === target.orderId ? { ...o, status: 'approved', updatedAt: now } : o
    );
    const notes = store.notes.map((n) =>
      n.id === target.noteId ? { ...n, salesCount: (n.salesCount || 0) + 1 } : n
    );

    const updated = { ...store, payments, orders, notes };
    saveStore(updated);
    return updated;
  },

  rejectPayment(paymentId, adminId, reason) {
    const store = getStoreSnapshot();
    const target = store.payments.find((p) => p.id === paymentId);
    if (!target) throw new Error('Payment submission not found.');

    const now = new Date().toISOString();
    const finalReason =
      String(reason || '').trim() ||
      'Payment could not be verified. Please check the transaction ID and resubmit a clear screenshot.';

    const payments = store.payments.map((p) =>
      p.id === paymentId
        ? { ...p, status: 'rejected', verifiedAt: now, verifiedBy: adminId, rejectionReason: finalReason }
        : p
    );
    const orders = store.orders.map((o) =>
      o.id === target.orderId ? { ...o, status: 'rejected', updatedAt: now } : o
    );

    const updated = { ...store, payments, orders };
    saveStore(updated);
    return updated;
  },

  logDownload({ studentId, note }) {
    const store = getStoreSnapshot();
    const entry = {
      id: generateId('DWN'),
      studentId,
      noteId: note.id,
      noteTitle: note.title,
      fileVersion: note.edition || '2026-27',
      fileSizeBytes: note.fileSizeBytes || 0,
      downloadedAt: new Date().toISOString(),
    };
    const updated = { ...store, downloadLogs: [entry, ...store.downloadLogs] };
    saveStore(updated);
    return updated;
  },
};

export const systemApi = {
  getStore: getStoreSnapshot,
  async resetDemoData() {
    await blobStore.clearAll();
    return resetStore();
  },
  getSafeUsers(users = []) {
    return users.map(stripPassword);
  },
};
