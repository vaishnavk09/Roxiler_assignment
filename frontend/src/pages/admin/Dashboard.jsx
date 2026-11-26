import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(({ data }) => setStats(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <div className="page">
        <div className="page-header">
          <h1>Admin Dashboard</h1>
        </div>

        {loading ? (
          <p className="loading">Loading…</p>
        ) : (
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-num">{stats?.totalUsers ?? 0}</div>
              <div className="stat-label">Total Users</div>
            </div>
            <div className="stat-card">
              <div className="stat-num">{stats?.totalStores ?? 0}</div>
              <div className="stat-label">Total Stores</div>
            </div>
            <div className="stat-card">
              <div className="stat-num">{stats?.totalRatings ?? 0}</div>
              <div className="stat-label">Total Ratings</div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link className="btn btn-primary" to="/admin/users">View Users</Link>
          <Link className="btn btn-secondary" to="/admin/stores">View Stores</Link>
          <Link className="btn btn-secondary" to="/admin/users/add">Add User</Link>
          <Link className="btn btn-secondary" to="/admin/stores/add">Add Store</Link>
        </div>
      </div>
    </Layout>
  );
}
