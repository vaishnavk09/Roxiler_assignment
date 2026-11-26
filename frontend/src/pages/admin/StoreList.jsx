import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import StarRating from '../../components/StarRating';
import api from '../../services/api';

const SORT_FIELDS = ['name', 'email', 'address', 'avg_rating'];

export default function StoreList() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sort, setSort] = useState({ field: 'name', order: 'asc' });

  async function fetchStores() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/stores', {
        params: { ...filters, sortBy: sort.field, sortOrder: sort.order },
      });
      setStores(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchStores(); }, [sort]);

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

  return (
    <Layout>
      <div className="page">
        <div className="page-header">
          <h1>Stores</h1>
          <Link className="btn btn-primary btn-sm" to="/admin/stores/add">+ Add Store</Link>
        </div>

        <form className="filter-bar" onSubmit={(e) => { e.preventDefault(); fetchStores(); }}>
          <input
            placeholder="Filter by name"
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
          />
          <input
            placeholder="Filter by email"
            value={filters.email}
            onChange={(e) => setFilters({ ...filters, email: e.target.value })}
          />
          <input
            placeholder="Filter by address"
            value={filters.address}
            onChange={(e) => setFilters({ ...filters, address: e.target.value })}
          />
          <button className="btn btn-secondary btn-sm" type="submit">Search</button>
        </form>

        {loading ? (
          <p className="loading">Loading…</p>
        ) : (
          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    {SORT_FIELDS.map((f) => (
                      <th key={f} className="sortable" onClick={() => toggleSort(f)}>
                        {f === 'avg_rating' ? 'Rating' : f.charAt(0).toUpperCase() + f.slice(1)}
                        {sortIcon(f)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {stores.length === 0 ? (
                    <tr><td colSpan={4} className="empty-state">No stores found</td></tr>
                  ) : stores.map((s) => (
                    <tr key={s.id}>
                      <td>{s.name}</td>
                      <td>{s.email || '—'}</td>
                      <td>{s.address || '—'}</td>
                      <td>
                        {s.avg_rating
                          ? <><StarRating value={Math.round(s.avg_rating)} readonly /> ({s.avg_rating})</>
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
