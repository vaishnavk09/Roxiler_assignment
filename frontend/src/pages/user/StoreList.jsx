import React, { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import StarRating from '../../components/StarRating';
import api from '../../services/api';

export default function UserStoreList() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sort, setSort] = useState({ field: 'name', order: 'asc' });
  const [ratingModal, setRatingModal] = useState(null); // { storeId, storeName, existing }
  const [selectedRating, setSelectedRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  async function fetchStores() {
    setLoading(true);
    try {
      const { data } = await api.get('/stores', {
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

  function openRating(store) {
    setRatingModal({ storeId: store.id, storeName: store.name, existing: store.user_rating });
    setSelectedRating(store.user_rating || 0);
    setMessage('');
  }

  function closeModal() {
    setRatingModal(null);
    setSelectedRating(0);
  }

  async function submitRating() {
    if (!selectedRating) return setMessage('Please select a rating');
    setSubmitting(true);
    try {
      if (ratingModal.existing) {
        await api.put(`/stores/${ratingModal.storeId}/rating`, { rating: selectedRating });
      } else {
        await api.post(`/stores/${ratingModal.storeId}/rating`, { rating: selectedRating });
      }
      closeModal();
      fetchStores();
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed to submit rating');
    } finally {
      setSubmitting(false);
    }
  }

  function toggleSort(field) {
    setSort((s) =>
      s.field === field
        ? { field, order: s.order === 'asc' ? 'desc' : 'asc' }
        : { field, order: 'asc' }
    );
  }

  return (
    <Layout>
      <div className="page">
        <div className="page-header"><h1>Stores</h1></div>

        <form
          className="filter-bar"
          onSubmit={(e) => { e.preventDefault(); fetchStores(); }}
        >
          <input
            placeholder="Search by name"
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
          />
          <input
            placeholder="Search by address"
            value={filters.address}
            onChange={(e) => setFilters({ ...filters, address: e.target.value })}
          />
          <button className="btn btn-secondary btn-sm" type="submit">Search</button>
          <select
            value={sort.field}
            onChange={(e) => setSort({ ...sort, field: e.target.value })}
          >
            <option value="name">Sort: Name</option>
            <option value="address">Sort: Address</option>
            <option value="avg_rating">Sort: Rating</option>
          </select>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSort({ ...sort, order: sort.order === 'asc' ? 'desc' : 'asc' })}
          >
            {sort.order === 'asc' ? '↑ Asc' : '↓ Desc'}
          </button>
        </form>

        {loading ? (
          <p className="loading">Loading…</p>
        ) : stores.length === 0 ? (
          <p className="empty-state">No stores found</p>
        ) : (
          <div className="store-list">
            {stores.map((store) => (
              <div className="store-card" key={store.id}>
                <div className="store-info">
                  <h3>{store.name}</h3>
                  <p>{store.address || 'No address'}</p>
                </div>
                <div className="store-rating-section">
                  <div>
                    <span className="rating-label">Overall: </span>
                    {store.avg_rating
                      ? <><StarRating value={Math.round(store.avg_rating)} readonly /> ({store.avg_rating})</>
                      : <span style={{ color: '#94a3b8' }}>No ratings yet</span>}
                  </div>
                  <div>
                    <span className="rating-label">Your rating: </span>
                    {store.user_rating
                      ? <StarRating value={store.user_rating} readonly />
                      : <span style={{ color: '#94a3b8' }}>Not rated</span>}
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => openRating(store)}
                  >
                    {store.user_rating ? 'Modify Rating' : 'Rate Store'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {ratingModal && (
        <div style={overlay}>
          <div style={modal}>
            <h3 style={{ marginBottom: 8 }}>
              {ratingModal.existing ? 'Update Rating' : 'Rate Store'}
            </h3>
            <p style={{ color: '#64748b', fontSize: '.9rem', marginBottom: 16 }}>
              {ratingModal.storeName}
            </p>
            <StarRating value={selectedRating} onChange={setSelectedRating} />
            {message && <p className="error-msg" style={{ marginTop: 10 }}>{message}</p>}
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button className="btn btn-primary" onClick={submitRating} disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit'}
              </button>
              <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

const overlay = {
  position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)',
  display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999,
};
const modal = {
  background: '#fff', borderRadius: 12, padding: '28px 32px',
  minWidth: 300, boxShadow: '0 8px 32px rgba(0,0,0,.2)',
};
