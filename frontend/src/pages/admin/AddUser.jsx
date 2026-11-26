import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';
import { validateName, validateEmail, validatePassword, validateAddress } from '../../utils/validate';

export default function AddUser() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '', role: 'user' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handle(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  }

  async function submit(e) {
    e.preventDefault();
    const err =
      validateName(form.name) ||
      validateEmail(form.email) ||
      validatePassword(form.password) ||
      validateAddress(form.address);
    if (err) return setError(err);

    setLoading(true);
    try {
      await api.post('/admin/users', form);
      navigate('/admin/users');
    } catch (ex) {
      setError(ex.response?.data?.error || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="page" style={{ maxWidth: 520 }}>
        <div className="page-header">
          <h1>Add User</h1>
          <Link className="btn btn-secondary btn-sm" to="/admin/users">← Back</Link>
        </div>
        <div className="card">
          <form onSubmit={submit}>
            <div className="form-group">
              <label>Full Name</label>
              <input name="name" value={form.name} onChange={handle} placeholder="At least 20 characters" />
              <span className="form-hint">20–60 characters</span>
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" value={form.email} onChange={handle} placeholder="user@example.com" />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" name="password" value={form.password} onChange={handle} placeholder="••••••••" />
              <span className="form-hint">8–16 chars, one uppercase, one special character</span>
            </div>
            <div className="form-group">
              <label>Address</label>
              <textarea name="address" value={form.address} onChange={handle} placeholder="Max 400 characters" />
            </div>
            <div className="form-group">
              <label>Role</label>
              <select name="role" value={form.role} onChange={handle}>
                <option value="user">Normal User</option>
                <option value="owner">Store Owner</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            {error && <p className="error-msg">{error}</p>}
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button className="btn btn-primary" disabled={loading}>
                {loading ? 'Creating…' : 'Create User'}
              </button>
              <Link className="btn btn-secondary" to="/admin/users">Cancel</Link>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
