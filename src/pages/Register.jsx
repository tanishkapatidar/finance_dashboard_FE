import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function Register() {
  const [form, setForm] = useState({ username:'', email:'', password:'', fullName:'', role:'VIEWER' });
  const { register, loading } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    try {
      await register(form);
      push('Account created! Please log in.', 'success');
      navigate('/login');
    } catch (err) {
      push(err.message, 'error');
    }
  };

  return (
    <div style={s.page}>
      <div style={s.bg} />
      <div style={s.card} className="fade-in">
        <div style={s.brand}>
          <span style={s.logo}>Z</span>
          <div>
            <div style={s.brandName}> Finance Dashboard</div>
            <div style={s.brandTagline}>Create your account</div>
          </div>
        </div>

        <div style={s.divider} />

        <h1 style={s.heading}>Create an account</h1>
        <p style={s.sub}>Join the finance dashboard</p>

        <form onSubmit={submit} style={s.form}>
          <div className="field">
            <label>Full Name</label>
            <input className="input" required value={form.fullName}
              onChange={e => set('fullName', e.target.value)} placeholder="John Smith" />
          </div>
          <div style={s.row}>
            <div className="field">
              <label>Username</label>
              <input className="input" required value={form.username}
                onChange={e => set('username', e.target.value)} placeholder="jsmith" />
            </div>
            <div className="field">
              <label>Role</label>
              <select className="input" value={form.role} onChange={e => set('role', e.target.value)}>
                <option value="VIEWER">VIEWER</option>
                <option value="ANALYST">ANALYST</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label>Email</label>
            <input className="input" type="email" required value={form.email}
              onChange={e => set('email', e.target.value)} placeholder="you@company.com" />
          </div>
          <div className="field">
            <label>Password</label>
            <input className="input" type="password" required minLength={6}
              value={form.password} onChange={e => set('password', e.target.value)}
              placeholder="At least 6 characters" />
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading} style={s.submitBtn}>
            {loading ? <span className="spinner" /> : 'Create Account'}
          </button>
        </form>

        <p style={s.footer}>
          Already have an account?{' '}
          <Link to="/login" style={s.link}>Sign in</Link>
        </p>

        <p style={s.note}>
          ℹ Admin accounts can only be created by an existing Admin.
        </p>
      </div>
    </div>
  );
}

const s = {
  page: {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 24, position: 'relative', overflow: 'hidden',
  },
  bg: {
    position: 'absolute', inset: 0, zIndex: 0,
    background: 'radial-gradient(ellipse 60% 50% at 50% 100%, rgba(91,156,246,0.05) 0%, transparent 60%)',
  },
  card: {
    position: 'relative', zIndex: 1,
    width: '100%', maxWidth: 460,
    background: 'var(--bg-surface)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)', padding: '36px 40px',
    boxShadow: 'var(--shadow-lg)',
  },
  brand: { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 },
  logo: {
    width: 44, height: 44, borderRadius: 12,
    background: 'var(--gold)', color: '#0d0f14',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, flexShrink: 0,
  },
  brandName:    { fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--text-primary)' },
  brandTagline: { fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: 2 },
  divider: { height: 1, background: 'var(--border)', marginBottom: 28 },
  heading: { fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 400, marginBottom: 6 },
  sub:  { color: 'var(--text-secondary)', fontSize: 13, marginBottom: 28 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  row:  { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  submitBtn: { marginTop: 4, height: 44, fontSize: 15 },
  footer: { textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--text-secondary)' },
  link: { color: 'var(--gold)', fontWeight: 500 },
  note: { marginTop: 16, fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.5 },
};
