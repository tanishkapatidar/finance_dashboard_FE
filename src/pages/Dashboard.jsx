import { useState, useEffect } from 'react';
import { dashboardApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts';

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export default function Dashboard() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    dashboardApi.summary()
      .then(r => setData(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={s.center}>
      <span className="spinner" style={{ width: 28, height: 28, borderWidth: 3 }} />
    </div>
  );
  if (error) return <div style={s.center}><p style={{ color: 'var(--red)' }}>{error}</p></div>;
  if (!data)  return null;

  const trends = (data.monthlyTrends || []).map(m => ({
    name: m.monthLabel, income: m.income, expenses: m.expenses, net: m.net
  }));

  const stats = [
    { label: 'Total Income',   value: fmt(data.totalIncome   || 0), color: 'var(--green)', icon: '↑', trend: '+' },
    { label: 'Total Expenses', value: fmt(data.totalExpenses || 0), color: 'var(--red)',   icon: '↓', trend: '-' },
    { label: 'Net Balance',    value: fmt(data.netBalance    || 0), color: 'var(--gold)',  icon: '◈', trend: '' },
    { label: 'Total Records',  value: data.totalRecords || 0,       color: 'var(--blue)',  icon: '⊞', trend: '' },
  ];

  const topExpenses = Object.entries(data.categoryBreakdown?.expenseByCategory || {})
    .sort(([,a],[,b]) => b - a).slice(0, 5);
  const topIncome = Object.entries(data.categoryBreakdown?.incomeByCategory || {})
    .sort(([,a],[,b]) => b - a).slice(0, 5);

  return (
    <div style={s.page} className="fade-in">
      <div style={s.header}>
        <div>
          <h1 style={s.heading}>Dashboard</h1>
          <p style={s.sub}>Good day, <strong>{user?.username}</strong> — here's your financial overview.</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div style={s.statsGrid}>
        {stats.map((st, i) => (
          <div key={i} style={s.statCard} className="fade-in">
            <div style={s.statTop}>
              <span style={s.statLabel}>{st.label}</span>
              <span style={{ ...s.statIcon, color: st.color }}>{st.icon}</span>
            </div>
            <div style={{ ...s.statValue, color: st.color }}>{st.value}</div>
            <div style={s.statBar}>
              <div style={{ ...s.statBarFill, background: st.color, opacity: 0.3, width: '100%' }} />
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={s.chartRow}>
        {/* Monthly Trends */}
        <div style={s.chartCard}>
          <h3 style={s.chartTitle}>Monthly Trends</h3>
          {trends.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={trends}>
                <defs>
                  <linearGradient id="gInc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"   stopColor="#3ecf8e" stopOpacity={0.3} />
                    <stop offset="95%"  stopColor="#3ecf8e" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gExp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#f06860" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f06860" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }}
                  formatter={v => [fmt(v)]} />
                <Area type="monotone" dataKey="income"   stroke="#3ecf8e" fill="url(#gInc)" strokeWidth={2} name="Income" />
                <Area type="monotone" dataKey="expenses" stroke="#f06860" fill="url(#gExp)" strokeWidth={2} name="Expenses" />
              </AreaChart>
            </ResponsiveContainer>
          ) : <p style={s.empty}>No trend data yet</p>}
        </div>

        {/* Category Breakdown */}
        <div style={s.chartCard}>
          <h3 style={s.chartTitle}>Top Categories</h3>
          {(topExpenses.length > 0 || topIncome.length > 0) ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={[
                ...topIncome.map(([cat, val]) => ({ cat, Income: val })),
                ...topExpenses.map(([cat, val]) => ({ cat, Expense: val }))
              ].slice(0,6)}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="cat" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8 }}
                  formatter={v => [fmt(v)]} />
                <Bar dataKey="Income"  fill="#3ecf8e" radius={[4,4,0,0]} />
                <Bar dataKey="Expense" fill="#f06860" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={s.empty}>No category data yet</p>}
        </div>
      </div>

      {/* Recent Activity */}
      <div style={s.section}>
        <h3 style={s.sectionTitle}>Recent Activity</h3>
        {(data.recentActivity || []).length === 0
          ? <p style={s.empty}>No records yet</p>
          : (
            <div style={s.activityList}>
              {(data.recentActivity || []).map((r, i) => (
                <div key={r.id} style={s.activityRow} className="fade-in">
                  <div style={{ ...s.activityDot, background: r.type === 'INCOME' ? 'var(--green)' : 'var(--red)' }} />
                  <div style={s.activityInfo}>
                    <span style={s.activityTitle}>{r.title}</span>
                    <span style={s.activityMeta}>{r.category} · {r.date}</span>
                  </div>
                  <span style={{ ...s.activityAmount, color: r.type === 'INCOME' ? 'var(--green)' : 'var(--red)' }}>
                    {r.type === 'INCOME' ? '+' : '-'}{fmt(r.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}

const s = {
  page:    { padding: '80px 32px 40px', maxWidth: 1200, margin: '0 auto' },
  center:  { display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' },
  header:  { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 32 },
  heading: { fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 400, marginBottom: 6 },
  sub:     { color: 'var(--text-secondary)', fontSize: 14 },

  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 },
  statCard:  { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '20px 22px', position: 'relative', overflow: 'hidden' },
  statTop:   { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  statLabel: { fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' },
  statIcon:  { fontSize: 20, opacity: 0.8 },
  statValue: { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 400 },
  statBar:   { marginTop: 14, height: 2, background: 'var(--border)', borderRadius: 1, overflow: 'hidden' },
  statBarFill: { height: '100%', borderRadius: 1 },

  chartRow:   { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 28 },
  chartCard:  { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '20px 22px' },
  chartTitle: { fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 400, marginBottom: 18, color: 'var(--text-primary)' },

  section:      { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '20px 22px' },
  sectionTitle: { fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 400, marginBottom: 16 },
  activityList: { display: 'flex', flexDirection: 'column', gap: 2 },
  activityRow:  { display: 'flex', alignItems: 'center', gap: 14, padding: '10px 0', borderBottom: '1px solid var(--border)' },
  activityDot:  { width: 8, height: 8, borderRadius: '50%', flexShrink: 0 },
  activityInfo: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2 },
  activityTitle: { fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' },
  activityMeta:  { fontSize: 11, color: 'var(--text-muted)' },
  activityAmount: { fontWeight: 600, fontSize: 14, fontFamily: 'var(--font-display)' },
  empty: { color: 'var(--text-muted)', fontSize: 13, padding: '20px 0', textAlign: 'center' },
};
