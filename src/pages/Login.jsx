import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const { login, loading } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    try {
      await login(form.username, form.password);
      push('Welcome back!', 'success');
      navigate('/dashboard');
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
            <div style={s.brandTagline}>Capital Intelligence Platform</div>
          </div>
        </div>

        <div style={s.divider} />

        <h1 style={s.heading}>Sign in to your account</h1>
        <p style={s.sub}>Access your financial dashboard</p>

        <form onSubmit={submit} style={s.form}>
          <div className="field">
            <label>Username</label>
            <input className="input" required autoFocus
              value={form.username} onChange={e => set('username', e.target.value)}
              placeholder="admin" autoComplete="username" />
          </div>
          <div className="field">
            <label>Password</label>
            <input className="input" type="password" required
              value={form.password} onChange={e => set('password', e.target.value)}
              placeholder="••••••••" autoComplete="current-password" />
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading} style={s.submitBtn}>
            {loading ? <span className="spinner" /> : 'Sign In'}
          </button>
        </form>

        <p style={s.footer}>
          Don't have an account?{' '}
          <Link to="/register" style={s.link}>Register</Link>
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
    background: 'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(201,168,76,0.06) 0%, transparent 60%), radial-gradient(ellipse 40% 40% at 80% 80%, rgba(91,156,246,0.04) 0%, transparent 60%)',
  },
  card: {
    position: 'relative', zIndex: 1,
    width: '100%', maxWidth: 420,
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '36px 40px',
    boxShadow: '0 0 0 1px rgba(201,168,76,0.05), var(--shadow-lg)',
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
  sub: { color: 'var(--text-secondary)', fontSize: 13, marginBottom: 28 },
  form: { display: 'flex', flexDirection: 'column', gap: 18 },
  submitBtn: { marginTop: 8, height: 44, fontSize: 15 },
  footer: { textAlign: 'center', marginTop: 24, fontSize: 13, color: 'var(--text-secondary)' },
  link: { color: 'var(--gold)', fontWeight: 500 },
};
