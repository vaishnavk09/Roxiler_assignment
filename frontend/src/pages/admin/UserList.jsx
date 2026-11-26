import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../services/api';

const SORT_FIELDS = ['name', 'email', 'address', 'role'];

export default function UserList() {
  const [users, setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sort, setSort] = useState({ field: 'name', order: 'asc' });

  async function fetchUsers() {
    setLoading(true);
    try {
      const params = {
        ...filters,
        sortBy: sort.field,
        sortOrder: sort.order,
      };
      const { data } = await api.get('/admin/users', { params });
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchUsers(); }, [sort]);

  function handleFilterChange(e) {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  }

  function handleFilterSubmit(e) {
    e.preventDefault();
    fetchUsers();
  }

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
          <h1>Users</h1>
          <Link className="btn btn-primary btn-sm" to="/admin/users/add">+ Add User</Link>
        </div>

        <form className="filter-bar" onSubmit={handleFilterSubmit}>
          <input name="name"    placeholder="Filter by name"    value={filters.name}    onChange={handleFilterChange} />
          <input name="email"   placeholder="Filter by email"   value={filters.email}   onChange={handleFilterChange} />
          <input name="address" placeholder="Filter by address" value={filters.address} onChange={handleFilterChange} />
          <select name="role" value={filters.role} onChange={handleFilterChange}>
            <option value="">All roles</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
            <option value="owner">Owner</option>
          </select>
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
                        {f.charAt(0).toUpperCase() + f.slice(1)}{sortIcon(f)}
                      </th>
                    ))}
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr><td colSpan={5} className="empty-state">No users found</td></tr>
                  ) : users.map((u) => (
                    <tr key={u.id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.address || '—'}</td>
                      <td>
                        <span className={`badge badge-${u.role}`}>{u.role}</span>
                      </td>
                      <td>
                        <Link className="btn btn-secondary btn-sm" to={`/admin/users/${u.id}`}>
                          View
                        </Link>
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
