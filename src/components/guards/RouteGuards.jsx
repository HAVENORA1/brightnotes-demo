import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

export function ProtectedRoute({ children }) {
  const { currentUser } = useApp();
  const location = useLocation();
  if (!currentUser) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }
  return children;
}

export function AdminRoute({ children }) {
  const { currentUser } = useApp();
  const location = useLocation();
  if (!currentUser) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}&role=admin`} replace />;
  }
  if (currentUser.role !== 'admin') {
    return <Navigate to="/student" replace />;
  }
  return children;
}
