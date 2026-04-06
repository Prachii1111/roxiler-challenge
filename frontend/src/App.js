import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/SignUp';
import AdminDashboard from './pages/AdminDashboard';
import UserStores from './pages/UserStores';
import OwnerDashboard from './pages/OwnerDashboard';

// Protected route - redirects to login if not logged in
const ProtectedRoute = ({ children, allowedRole }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (allowedRole && user.role !== allowedRole) return <Navigate to="/login" />;
  return children;
};

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/admin/dashboard" element={
        <ProtectedRoute allowedRole="admin"><AdminDashboard /></ProtectedRoute>
      } />
      <Route path="/stores" element={
        <ProtectedRoute allowedRole="user"><UserStores /></ProtectedRoute>
      } />
      <Route path="/owner/dashboard" element={
        <ProtectedRoute allowedRole="store_owner"><OwnerDashboard /></ProtectedRoute>
      } />
      <Route path="*" element={
        user ? (
          user.role === 'admin' ? <Navigate to="/admin/dashboard" /> :
          user.role === 'store_owner' ? <Navigate to="/owner/dashboard" /> :
          <Navigate to="/stores" />
        ) : <Navigate to="/login" />
      } />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}