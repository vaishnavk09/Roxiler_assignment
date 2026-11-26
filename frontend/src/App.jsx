import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login          from './pages/Login';
import Register       from './pages/Register';
import ChangePassword from './pages/ChangePassword';

import AdminDashboard from './pages/admin/Dashboard';
import UserList       from './pages/admin/UserList';
import UserDetail     from './pages/admin/UserDetail';
import StoreList      from './pages/admin/StoreList';
import AddUser        from './pages/admin/AddUser';
import AddStore       from './pages/admin/AddStore';

import UserStoreList  from './pages/user/StoreList';
import OwnerDashboard from './pages/owner/Dashboard';

function roleHome(role) {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'owner') return '/owner/dashboard';
  return '/stores';
}

function PrivateRoute({ children, allowedRoles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={roleHome(user.role)} replace />;
  }
  return children;
}

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={roleHome(user.role)} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Home redirect */}
          <Route path="/" element={<HomeRedirect />} />

          {/* Admin */}
          <Route path="/admin/dashboard" element={
            <PrivateRoute allowedRoles={['admin']}><AdminDashboard /></PrivateRoute>
          } />
          <Route path="/admin/users" element={
            <PrivateRoute allowedRoles={['admin']}><UserList /></PrivateRoute>
          } />
          <Route path="/admin/users/add" element={
            <PrivateRoute allowedRoles={['admin']}><AddUser /></PrivateRoute>
          } />
          <Route path="/admin/users/:id" element={
            <PrivateRoute allowedRoles={['admin']}><UserDetail /></PrivateRoute>
          } />
          <Route path="/admin/stores" element={
            <PrivateRoute allowedRoles={['admin']}><StoreList /></PrivateRoute>
          } />
          <Route path="/admin/stores/add" element={
            <PrivateRoute allowedRoles={['admin']}><AddStore /></PrivateRoute>
          } />

          {/* Normal user */}
          <Route path="/stores" element={
            <PrivateRoute allowedRoles={['user']}><UserStoreList /></PrivateRoute>
          } />

          {/* Store owner */}
          <Route path="/owner/dashboard" element={
            <PrivateRoute allowedRoles={['owner']}><OwnerDashboard /></PrivateRoute>
          } />

          {/* Shared */}
          <Route path="/change-password" element={
            <PrivateRoute allowedRoles={['user', 'owner']}><ChangePassword /></PrivateRoute>
          } />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
