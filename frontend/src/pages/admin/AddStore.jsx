import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { validateName, validateEmail, validateAddress } from '../../utils/validate';

export default function AddStore() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [owners, setOwners] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/admin/owners').then(({ data }) => setOwners(data)).catch(() => {});
  }, []);

  function handle(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  }

  async function submit(e) {
    e.preventDefault();
    const err =
      validateName(form.name) ||
      (form.email ? validateEmail(form.email) : null) ||
      validateAddress(form.address);
    if (err) return setError(err);

    setLoading(true);
    try {
      await api.post('/admin/stores', {
        ...form,
        ownerId: form.ownerId || null,
      });
      navigate('/admin/stores');
    } catch (ex) {
      setError(ex.response?.data?.error || 'Failed to create store');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="page" style={{ maxWidth: 520 }}>
        <div className="page-header">
          <h1>Add Store</h1>
          <Link className="btn btn-secondary btn-sm" to="/admin/stores">← Back</Link>
        </div>
        <div className="card">
          <form onSubmit={submit}>
            <div className="form-group">
              <label>Store Name</label>
              <input name="name" value={form.name} onChange={handle} placeholder="At least 20 characters" />
              <span className="form-hint">20–60 characters</span>
            </div>
            <div className="form-group">
              <label>Email (optional)</label>
              <input type="email" name="email" value={form.email} onChange={handle} placeholder="store@example.com" />
            </div>
            <div className="form-group">
              <label>Address</label>
              <textarea name="address" value={form.address} onChange={handle} placeholder="Max 400 characters" />
            </div>
            <div className="form-group">
              <label>Assign Owner (optional)</label>
              <select name="ownerId" value={form.ownerId} onChange={handle}>
                <option value="">— No owner —</option>
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>{o.name} ({o.email})</option>
                ))}
              </select>
              <span className="form-hint">Only users with the "owner" role are shown</span>
            </div>
            {error && <p className="error-msg">{error}</p>}
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button className="btn btn-primary" disabled={loading}>
                {loading ? 'Creating…' : 'Create Store'}
              </button>
              <Link className="btn btn-secondary" to="/admin/stores">Cancel</Link>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
