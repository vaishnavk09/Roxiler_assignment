import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { validateName, validateEmail, validatePassword, validateAddress } from '../utils/validate';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '' });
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
      await api.post('/auth/register', form);
      navigate('/login', { state: { message: 'Registration successful! Please log in.' } });
    } catch (ex) {
      setError(ex.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1>Create account</h1>
        <p>Register as a normal user</p>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handle}
              placeholder="At least 20 characters"
            />
            <span className="form-hint">20–60 characters</span>
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handle}
              placeholder="you@example.com"
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handle}
              placeholder="••••••••"
            />
            <span className="form-hint">8–16 chars, one uppercase, one special character</span>
          </div>
          <div className="form-group">
            <label>Address</label>
            <textarea
              name="address"
              value={form.address}
              onChange={handle}
              placeholder="Your address (optional, max 400 chars)"
            />
          </div>
          {error && <p className="error-msg">{error}</p>}
          <button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
            {loading ? 'Creating account…' : 'Register'}
          </button>
        </form>
        <p style={{ marginTop: 20, fontSize: '.9rem', color: '#64748b', textAlign: 'center' }}>
          Already have an account?{' '}
          <Link to="/login" className="auth-link">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
