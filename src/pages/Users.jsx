import { useState, useEffect, useCallback } from 'react';
import { usersApi } from '../api/client';
import { useToast } from '../components/Toast';

const ROLES = ['VIEWER','ANALYST','ADMIN'];

export default function Users() {
  const { push } = useToast();
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(false);
  const [editUser, setEdit]   = useState(null);
  const [deleting, setDel]    = useState(null);
  const [filters, setFilters] = useState({ role: '', status: '' });
  const setF = (k, v) => setFilters(f => ({ ...f, [k]: v }));

  const [form, setForm] = useState({ username:'', email:'', password:'', fullName:'', role:'VIEWER' });
  const setFm = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    usersApi.list(filters)
      .then(r => setUsers(r.data?.content || r.data || []))
      .catch(e => push(e.message, 'error'))
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEdit(null); setForm({ username:'', email:'', password:'', fullName:'', role:'VIEWER' }); setModal(true); };
  const openEdit   = (u) => { setEdit(u); setForm({ username: u.username, email: u.email, password:'', fullName: u.fullName, role: u.role }); setModal(true); };
  const closeModal = () => { setModal(false); setEdit(null); };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = { ...form };
      if (editUser?.id && !body.password) delete body.password;
      if (editUser?.id) await usersApi.update(editUser.id, body);
      else              await usersApi.create(body);
      push(editUser?.id ? 'User updated.' : 'User created.', 'success');
      closeModal(); load();
    } catch (e) {
      push(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    setDel(id);
    try {
      await usersApi.delete(id);
      push('User deleted.', 'success');
      load();
    } catch (e) {
      push(e.message, 'error');
    } finally {
      setDel(null);
    }
  };

  const roleColor = { ADMIN: { bg: 'rgba(201,168,76,0.12)', color: '#c9a84c' }, ANALYST: { bg: 'rgba(91,156,246,0.12)', color: '#5b9cf6' }, VIEWER: { bg: 'rgba(138,144,168,0.12)', color: '#8a90a8' } };
  const statusColor = { ACTIVE: { bg: 'rgba(62,207,142,0.12)', color: '#3ecf8e' }, INACTIVE: { bg: 'rgba(240,104,96,0.12)', color: '#f06860' } };

  return (
    <div style={s.page} className="fade-in">
      <div style={s.header}>
        <div>
          <h1 style={s.heading}>User Management</h1>
          <p style={s.sub}>{users.length} user{users.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>＋ New User</button>
      </div>

      <div style={s.filterBar}>
        <select className="input" style={{ maxWidth: 160 }} value={filters.role} onChange={e => setF('role', e.target.value)}>
          <option value="">All roles</option>
          {ROLES.map(r => <option key={r}>{r}</option>)}
        </select>
        <select className="input" style={{ maxWidth: 160 }} value={filters.status} onChange={e => setF('status', e.target.value)}>
          <option value="">All statuses</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="INACTIVE">INACTIVE</option>
        </select>
      </div>

      <div style={s.tableWrap}>
        <table style={s.table}>
          <thead>
            <tr>
              {['Name', 'Username', 'Email', 'Role', 'Status', 'Actions'].map(h => (
                <th key={h} style={s.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={s.loadingCell}><span className="spinner" style={{ width: 22, height: 22 }} /></td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={6} style={s.emptyCell}>No users found</td></tr>
            ) : users.map(u => (
              <tr key={u.id} style={s.tr}>
                <td style={s.td}><span style={s.name}>{u.fullName}</span></td>
                <td style={s.td}><span style={s.username}>@{u.username}</span></td>
                <td style={s.td}><span style={s.email}>{u.email}</span></td>
                <td style={s.td}><span style={{ ...s.badge, ...roleColor[u.role] }}>{u.role}</span></td>
                <td style={s.td}><span style={{ ...s.badge, ...statusColor[u.status] }}>{u.status}</span></td>
                <td style={s.td}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(u)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteUser(u.id)} disabled={deleting === u.id}>
                      {deleting === u.id ? <span className="spinner" style={{ width: 12, height: 12 }} /> : 'Del'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && closeModal()}>
          <div style={s.modal} className="fade-in">
            <div style={s.modalHeader}>
              <h2 style={s.modalTitle}>{editUser ? 'Edit User' : 'New User'}</h2>
              <button style={s.x} onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={save} style={s.form}>
              <div style={s.row}>
                <div className="field">
                  <label>Full Name</label>
                  <input className="input" required value={form.fullName} onChange={e => setFm('fullName', e.target.value)} />
                </div>
                <div className="field">
                  <label>Username</label>
                  <input className="input" required value={form.username} onChange={e => setFm('username', e.target.value)} disabled={!!editUser} />
                </div>
              </div>
              <div className="field">
                <label>Email</label>
                <input className="input" type="email" required value={form.email} onChange={e => setFm('email', e.target.value)} />
              </div>
              <div style={s.row}>
                <div className="field">
                  <label>Password {editUser && <span style={{ color: 'var(--text-muted)', textTransform: 'none' }}>(leave blank to keep)</span>}</label>
                  <input className="input" type="password" required={!editUser} value={form.password} onChange={e => setFm('password', e.target.value)} placeholder={editUser ? '(unchanged)' : 'Min 6 chars'} />
                </div>
                <div className="field">
                  <label>Role</label>
                  <select className="input" value={form.role} onChange={e => setFm('role', e.target.value)}>
                    {ROLES.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
              </div>
              <div style={s.actions}>
                <button type="button" className="btn btn-ghost" onClick={closeModal} disabled={saving}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <span className="spinner" /> : (editUser ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  page:    { padding: '80px 32px 40px', maxWidth: 1100, margin: '0 auto' },
  header:  { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 },
  heading: { fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 400, marginBottom: 6 },
  sub:     { color: 'var(--text-secondary)', fontSize: 14 },
  filterBar: { display: 'flex', gap: 10, marginBottom: 20 },
  tableWrap: { border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' },
  table:     { width: '100%', borderCollapse: 'collapse' },
  th:  { padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' },
  tr:  { borderBottom: '1px solid var(--border)' },
  td:  { padding: '12px 16px', verticalAlign: 'middle', background: 'var(--bg-base)' },
  name: { fontSize: 13, fontWeight: 500 },
  username: { fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'monospace' },
  email: { fontSize: 12, color: 'var(--text-muted)' },
  badge: { fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 4, letterSpacing: '0.06em' },
  loadingCell: { padding: 40, textAlign: 'center', background: 'var(--bg-base)' },
  emptyCell:   { padding: 48, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, background: 'var(--bg-base)' },
  overlay: { position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 },
  modal:   { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: 520, boxShadow: 'var(--shadow-lg)' },
  modalHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px 0' },
  modalTitle:  { fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 400 },
  x:       { background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 16, cursor: 'pointer', padding: 4 },
  form:    { padding: 24, display: 'flex', flexDirection: 'column', gap: 16 },
  row:     { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  actions: { display: 'flex', gap: 12, justifyContent: 'flex-end', paddingTop: 8 },
};
