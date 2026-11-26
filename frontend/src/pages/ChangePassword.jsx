import React, { useState } from 'react';
import Layout from '../components/Layout';
import api from '../services/api';
import { validatePassword } from '../utils/validate';

export default function ChangePassword() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  function handle(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
    setSuccess('');
  }

  async function submit(e) {
    e.preventDefault();

    if (!form.currentPassword) return setError('Enter your current password');

    const passErr = validatePassword(form.newPassword);
    if (passErr) return setError(passErr);

    if (form.newPassword !== form.confirmPassword) return setError('Passwords do not match');

    setLoading(true);
    try {
      await api.put('/auth/change-password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setSuccess('Password updated successfully');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="page" style={{ maxWidth: 480 }}>
        <div className="card">
          <h2 className="form-title">Change Password</h2>
          <form onSubmit={submit}>
            <div className="form-group">
              <label>Current Password</label>
              <input
                type="password"
                name="currentPassword"
                value={form.currentPassword}
                onChange={handle}
                placeholder="••••••••"
              />
            </div>
            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                name="newPassword"
                value={form.newPassword}
                onChange={handle}
                placeholder="••••••••"
              />
              <span className="form-hint">8–16 chars, one uppercase, one special character</span>
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handle}
                placeholder="••••••••"
              />
            </div>
            {error   && <p className="error-msg">{error}</p>}
            {success && <p className="success-msg">{success}</p>}
            <button className="btn btn-primary" style={{ marginTop: 8 }} disabled={loading}>
              {loading ? 'Updating…' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
