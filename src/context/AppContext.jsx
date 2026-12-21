import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { authApi, notesApi, ordersApi, systemApi } from '../services/api';
import {
  canAccessFullNote,
  getSamplePreviewPdfBlob,
  getAuthorizedFullPdfBlob,
  triggerBlobDownload,
  openBlobInNewTab,
  makeNoteDownloadFilename,
} from '../services/pdfService';
import { generateId } from '../utils/formatters';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [store, setStore] = useState(() => systemApi.getStore());
  const [currentUser, setCurrentUser] = useState(() => authApi.getCurrentUser());
  const [toasts, setToasts] = useState([]);

  // Sync changes if user opens Student & Admin tabs side-by-side
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'brightnotes_demo_store_v1') {
        setStore(systemApi.getStore());
      }
      if (e.key === 'brightnotes_demo_session_v1') {
        setCurrentUser(authApi.getCurrentUser());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const showToast = useCallback((message, type = 'info') => {
    const id = generateId('tst');
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshStore = useCallback(() => {
    setStore(systemApi.getStore());
  }, []);

  // Auth Actions
  const login = useCallback(
    (email, password) => {
      const user = authApi.login({ email, password });
      setCurrentUser(user);
      setStore(systemApi.getStore());
      showToast(`Welcome back, ${user.name.split(' ')[0]}!`, 'success');
      return user;
    },
    [showToast]
  );

  const register = useCallback(
    (payload) => {
      const user = authApi.register(payload);
      setCurrentUser(user);
      setStore(systemApi.getStore());
      showToast('Account created! Welcome to BrightNotes.', 'success');
      return user;
    },
    [showToast]
  );

  const logout = useCallback(() => {
    authApi.logout();
    setCurrentUser(null);
    showToast('Signed out of demo session.', 'info');
  }, [showToast]);

  const updateProfile = useCallback(
    (patch) => {
      if (!currentUser) return null;
      const updated = authApi.updateProfile(currentUser.id, patch);
      setCurrentUser(updated);
      setStore(systemApi.getStore());
      showToast('Profile information updated.', 'success');
      return updated;
    },
    [currentUser, showToast]
  );

  // Student Purchase & Note Status Helpers
  const getNoteAccessState = useCallback(
    (noteId) => {
      if (!currentUser) return 'guest';
      if (currentUser.role === 'admin') return 'admin';
      const userOrders = store.orders
        .filter((o) => o.studentId === currentUser.id && o.noteId === noteId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      if (userOrders.some((o) => o.status === 'approved')) return 'approved';
      if (userOrders[0]?.status === 'pending') return 'pending';
      if (userOrders[0]?.status === 'rejected') return 'rejected';
      return 'none';
    },
    [currentUser, store.orders]
  );

  const submitDemoPayment = useCallback(
    (payload) => {
      if (!currentUser) {
        throw new Error('Please sign in to submit a payment request.');
      }
      const note = store.notes.find((n) => n.id === payload.noteId);
      if (!note) throw new Error('Selected study note was not found.');
      const res = ordersApi.submitDemoPayment({
        ...payload,
        student: currentUser,
        note,
      });
      setStore(res.store);
      showToast('Demo payment submitted! Status: Pending Verification.', 'success');
      return res;
    },
    [currentUser, store.notes, showToast]
  );

  // PDF Actions
  const downloadSamplePdf = useCallback(
    async (note, openInTab = false) => {
      try {
        const blob = await getSamplePreviewPdfBlob(note);
        if (openInTab) {
          openBlobInNewTab(blob);
        } else {
          triggerBlobDownload(blob, makeNoteDownloadFilename(note, true));
          showToast('Sample preview PDF downloaded.', 'success');
        }
      } catch (err) {
        showToast(err.message || 'Could not generate sample PDF.', 'error');
      }
    },
    [showToast]
  );

  const downloadFullPdf = useCallback(
    async (note, openInTab = false) => {
      try {
        if (!canAccessFullNote(currentUser, note.id, store.orders)) {
          showToast('Complete payment & admin verification to unlock this PDF.', 'error');
          return;
        }
        const blob = await getAuthorizedFullPdfBlob(note, currentUser, store.orders);
        if (openInTab) {
          openBlobInNewTab(blob);
        } else {
          triggerBlobDownload(blob, makeNoteDownloadFilename(note, false));
          showToast(`Downloaded "${note.title}" PDF.`, 'success');
        }
        if (currentUser.role === 'student') {
          const updated = ordersApi.logDownload({ studentId: currentUser.id, note });
          setStore(updated);
        }
      } catch (err) {
        showToast(err.message || 'Unable to access PDF right now.', 'error');
      }
    },
    [currentUser, store.orders, showToast]
  );

  // Admin Actions
  const approvePayment = useCallback(
    (paymentId) => {
      if (currentUser?.role !== 'admin') {
        showToast('Only admins can approve payments.', 'error');
        return;
      }
      const updated = ordersApi.approvePayment(paymentId, currentUser.id);
      setStore(updated);
      showToast('Payment approved! Study note unlocked automatically for student.', 'success');
    },
    [currentUser, showToast]
  );

  const rejectPayment = useCallback(
    (paymentId, reason) => {
      if (currentUser?.role !== 'admin') {
        showToast('Only admins can reject payments.', 'error');
        return;
      }
      const updated = ordersApi.rejectPayment(paymentId, currentUser.id, reason);
      setStore(updated);
      showToast('Payment rejected. Student has been notified in their dashboard.', 'info');
    },
    [currentUser, showToast]
  );

  const saveNote = useCallback(
    async (payload, pdfFile = null) => {
      if (currentUser?.role !== 'admin') {
        throw new Error('Admin access required.');
      }
      const { record, notes } = await notesApi.saveNote(payload, pdfFile);
      setStore((prev) => ({ ...prev, notes }));
      showToast(payload.id ? 'Note updated successfully.' : 'New study note published!', 'success');
      return record;
    },
    [currentUser, showToast]
  );

  const toggleNoteEnabled = useCallback(
    (noteId) => {
      if (currentUser?.role !== 'admin') return;
      const notes = notesApi.toggleEnabled(noteId);
      setStore((prev) => ({ ...prev, notes }));
      const target = notes.find((n) => n.id === noteId);
      showToast(
        target?.isEnabled ? 'Note enabled and visible to students.' : 'Note disabled and hidden from catalog.',
        'info'
      );
    },
    [currentUser, showToast]
  );

  const deleteNote = useCallback(
    async (noteId) => {
      if (currentUser?.role !== 'admin') return;
      const notes = await notesApi.deleteNote(noteId);
      setStore((prev) => ({ ...prev, notes }));
      showToast('Study note deleted.', 'info');
    },
    [currentUser, showToast]
  );

  const resetDemoData = useCallback(async () => {
    const fresh = await systemApi.resetDemoData();
    setStore(fresh);
    // Keep current user valid after reset
    if (currentUser) {
      const match = fresh.users.find((u) => u.email.toLowerCase() === currentUser.email.toLowerCase());
      if (match) {
        const { password: _unused, ...safe } = match;
        setCurrentUser(safe);
      } else {
        authApi.logout();
        setCurrentUser(null);
      }
    }
    showToast('Demo data restored to initial sample state.', 'success');
  }, [currentUser, showToast]);

  const students = useMemo(
    () => systemApi.getSafeUsers(store.users.filter((u) => u.role === 'student')),
    [store.users]
  );

  const safeUsers = useMemo(() => systemApi.getSafeUsers(store.users), [store.users]);

  const enabledNotes = useMemo(
    () => store.notes.filter((n) => n.isEnabled),
    [store.notes]
  );

  const pendingPaymentsCount = useMemo(
    () => store.payments.filter((p) => p.status === 'pending').length,
    [store.payments]
  );

  const value = useMemo(
    () => ({
      store,
      notes: store.notes,
      enabledNotes,
      orders: store.orders,
      payments: store.payments,
      downloadLogs: store.downloadLogs,
      students,
      users: safeUsers,
      currentUser,
      pendingPaymentsCount,
      toasts,
      showToast,
      dismissToast,
      refreshStore,
      login,
      register,
      logout,
      updateProfile,
      getNoteAccessState,
      submitDemoPayment,
      downloadSamplePdf,
      downloadFullPdf,
      approvePayment,
      rejectPayment,
      saveNote,
      toggleNoteEnabled,
      deleteNote,
      resetDemoData,
    }),
    [
      store,
      enabledNotes,
      students,
      safeUsers,
      currentUser,
      pendingPaymentsCount,
      toasts,
      showToast,
      dismissToast,
      refreshStore,
      login,
      register,
      logout,
      updateProfile,
      getNoteAccessState,
      submitDemoPayment,
      downloadSamplePdf,
      downloadFullPdf,
      approvePayment,
      rejectPayment,
      saveNote,
      toggleNoteEnabled,
      deleteNote,
      resetDemoData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
