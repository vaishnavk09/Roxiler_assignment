import React, { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import StarRating from '../../components/StarRating';
import api from '../../services/api';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState({ field: 'name', order: 'asc' });

  useEffect(() => {
    api.get('/owner/dashboard')
      .then(({ data }) => setData(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  function toggleSort(field) {
    setSort((s) =>
      s.field === field
        ? { field, order: s.order === 'asc' ? 'desc' : 'asc' }
        : { field, order: 'asc' }
    );
  }

  function sortIcon(field) {
    if (sort.field !== field) return ' ↕';
    return sort.order === 'asc' ? ' ↑' : ' ↓';
  }

  const sortedRaters = data?.raters ? [...data.raters].sort((a, b) => {
    const dir = sort.order === 'asc' ? 1 : -1;
    if (sort.field === 'rating') return (a.rating - b.rating) * dir;
    return a[sort.field].localeCompare(b[sort.field]) * dir;
  }) : [];

  if (loading) return <Layout><p className="loading">Loading…</p></Layout>;

  return (
    <Layout>
      <div className="page">
        <div className="page-header"><h1>My Store</h1></div>

        {!data?.store ? (
          <div className="card">
            <p className="empty-state">No store assigned to your account yet. Contact admin.</p>
          </div>
        ) : (
          <>
            <div className="card" style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 12 }}>
                {data.store.name}
              </h2>
              <div className="detail-row"><strong>Address</strong> <span>{data.store.address || '—'}</span></div>
              <div className="detail-row">
                <strong>Avg Rating</strong>
                <span>
                  {data.store.avg_rating
                    ? <><StarRating value={Math.round(data.store.avg_rating)} readonly /> ({data.store.avg_rating})</>
                    : 'No ratings yet'}
                </span>
              </div>
              <div className="detail-row">
                <strong>Total Ratings</strong>
                <span>{data.raters.length}</span>
              </div>
            </div>

            <div className="card" style={{ padding: 0 }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9' }}>
                <h3 style={{ fontWeight: 700 }}>Users who rated this store</h3>
              </div>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th className="sortable" onClick={() => toggleSort('name')}>Name{sortIcon('name')}</th>
                      <th className="sortable" onClick={() => toggleSort('email')}>Email{sortIcon('email')}</th>
                      <th className="sortable" onClick={() => toggleSort('rating')}>Rating{sortIcon('rating')}</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedRaters.length === 0 ? (
                      <tr><td colSpan={4} className="empty-state">No ratings yet</td></tr>
                    ) : sortedRaters.map((r, i) => (
                      <tr key={i}>
                        <td>{r.name}</td>
                        <td>{r.email}</td>
                        <td><StarRating value={r.rating} readonly /> ({r.rating})</td>
                        <td>{new Date(r.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
