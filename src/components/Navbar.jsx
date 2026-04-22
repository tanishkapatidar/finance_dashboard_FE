import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { path: '/dashboard', label: 'Dashboard', icon: '▦' },
  { path: '/records',   label: 'Records',   icon: '⊞',  roles: ['ANALYST','ADMIN'] },
  { path: '/users',     label: 'Users',     icon: '◉',  roles: ['ADMIN'] },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const visible = NAV.filter(n => !n.roles || n.roles.includes(user?.role));

  return (
    <nav style={s.nav}>
      <div style={s.brand}>
        <span style={s.logo}>Z</span>
        <span style={s.brandText}>Finance <em style={s.brandSub}>Dashboard</em></span>
      </div>

      <div style={s.links}>
        {visible.map(n => (
          <Link key={n.path} to={n.path} style={{ ...s.link, ...(location.pathname === n.path ? s.linkActive : {}) }}>
            <span style={s.linkIcon}>{n.icon}</span>
            {n.label}
            {location.pathname === n.path && <span style={s.pill} />}
          </Link>
        ))}
      </div>

      <div style={s.right}>
        <div style={s.userInfo}>
          <span style={s.username}>{user?.username}</span>
          <span style={{ ...s.badge, ...(s.roleBadge[user?.role] || {}) }}>{user?.role}</span>
        </div>
        <button style={s.logout} onClick={handleLogout} title="Logout">
          ⏻
        </button>
      </div>
    </nav>
  );
}

const s = {
  nav: {
    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
    display: 'flex', alignItems: 'center', gap: 0,
    padding: '0 28px', height: 60,
    background: 'rgba(13,15,20,0.85)',
    backdropFilter: 'blur(16px)',
    borderBottom: '1px solid var(--border)',
  },
  brand: { display: 'flex', alignItems: 'center', gap: 10, minWidth: 160 },
  logo: {
    width: 32, height: 32, borderRadius: 8,
    background: 'var(--gold)', color: '#0d0f14',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, flexShrink: 0,
  },
  brandText: { fontFamily: 'var(--font-display)', fontSize: 16, color: 'var(--text-primary)', letterSpacing: '0.02em' },
  brandSub: { fontStyle: 'italic', color: 'var(--gold)', marginLeft: 4 },
  links: { display: 'flex', alignItems: 'center', gap: 4, flex: 1, justifyContent: 'center' },
  link: {
    display: 'flex', alignItems: 'center', gap: 6,
    padding: '6px 14px', borderRadius: 'var(--radius-sm)',
    color: 'var(--text-secondary)', fontSize: 13, fontWeight: 500,
    transition: 'all 0.2s', position: 'relative',
    textDecoration: 'none',
  },
  linkActive: { color: 'var(--gold)', background: 'var(--gold-glow)' },
  linkIcon: { fontSize: 14 },
  pill: {
    position: 'absolute', bottom: -2, left: '50%', transform: 'translateX(-50%)',
    width: 4, height: 4, borderRadius: '50%', background: 'var(--gold)',
  },
  right: { display: 'flex', alignItems: 'center', gap: 12, minWidth: 160, justifyContent: 'flex-end' },
  userInfo: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 },
  username: { fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' },
  badge: { fontSize: 10, fontWeight: 600, padding: '1px 6px', borderRadius: 4, letterSpacing: '0.08em', textTransform: 'uppercase' },
  roleBadge: {
    ADMIN:   { background: 'rgba(201,168,76,0.15)', color: 'var(--gold)' },
    ANALYST: { background: 'rgba(91,156,246,0.15)', color: 'var(--blue)' },
    VIEWER:  { background: 'rgba(138,144,168,0.15)', color: 'var(--text-secondary)' },
  },
  logout: {
    background: 'var(--bg-elevated)', border: '1px solid var(--border)',
    color: 'var(--text-muted)', borderRadius: 'var(--radius-sm)',
    width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 16, cursor: 'pointer', transition: 'all 0.2s',
  },
};
