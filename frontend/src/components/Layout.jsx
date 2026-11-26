import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <>
      <nav className="navbar">
        <span className="navbar-brand">Store Rating</span>
        <div className="navbar-nav">
          {user?.role === 'admin' && (
            <>
              <NavLink className="nav-link" to="/admin/dashboard">Dashboard</NavLink>
              <NavLink className="nav-link" to="/admin/users">Users</NavLink>
              <NavLink className="nav-link" to="/admin/stores">Stores</NavLink>
            </>
          )}
          {user?.role === 'user' && (
            <NavLink className="nav-link" to="/stores">Stores</NavLink>
          )}
          {user?.role === 'owner' && (
            <NavLink className="nav-link" to="/owner/dashboard">My Store</NavLink>
          )}
          {(user?.role === 'user' || user?.role === 'owner') && (
            <NavLink className="nav-link" to="/change-password">Password</NavLink>
          )}
          <button className="nav-btn-logout" onClick={handleLogout}>Logout</button>
        </div>
      </nav>
      <main>{children}</main>
    </>
  );
}
