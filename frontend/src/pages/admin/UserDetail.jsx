import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import StarRating from '../../components/StarRating';
import api from '../../services/api';

export default function UserDetail() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/admin/users/${id}`)
      .then(({ data }) => setUser(data))
      .catch(() => setError('User not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Layout><p className="loading">Loading…</p></Layout>;
  if (error)   return <Layout><div className="page"><p className="error-msg">{error}</p></div></Layout>;

  return (
    <Layout>
      <div className="page" style={{ maxWidth: 560 }}>
        <div className="page-header">
          <h1>User Details</h1>
          <Link className="btn btn-secondary btn-sm" to="/admin/users">← Back</Link>
        </div>
        <div className="card">
          <div className="detail-row"><strong>Name</strong>    <span>{user.name}</span></div>
          <div className="detail-row"><strong>Email</strong>   <span>{user.email}</span></div>
          <div className="detail-row"><strong>Address</strong> <span>{user.address || '—'}</span></div>
          <div className="detail-row">
            <strong>Role</strong>
            <span><span className={`badge badge-${user.role}`}>{user.role}</span></span>
          </div>
          {user.role === 'owner' && (
            <div className="detail-row">
              <strong>Store Rating</strong>
              <span>
                {user.averageRating
                  ? <><StarRating value={Math.round(user.averageRating)} readonly /> &nbsp;({user.averageRating})</>
                  : 'No ratings yet'}
              </span>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
