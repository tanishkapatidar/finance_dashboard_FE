import { useState, useEffect, useCallback } from 'react';
import { recordsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import RecordModal from '../components/RecordModal';

const fmt  = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
const CATS = ['','SALARY','FREELANCE','INVESTMENT','BUSINESS','RENT','UTILITIES','GROCERIES',
              'TRANSPORT','HEALTHCARE','ENTERTAINMENT','EDUCATION','INSURANCE','SAVINGS','OTHER'];

export default function Records() {
  const { isAdmin, isAnalyst } = useAuth();
  const { push } = useToast();

  const [records, setRecords] = useState([]);
  const [page, setPage]       = useState(0);
  const [total, setTotal]     = useState(0);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModal] = useState(false);
  const [editRecord, setEdit] = useState(null);
  const [deleting, setDel]    = useState(null);

  const [filters, setFilters] = useState({ type: '', category: '', search: '', startDate: '', endDate: '' });
  const setF = (k, v) => { setFilters(f => ({ ...f, [k]: v })); setPage(0); };

  const load = useCallback(() => {
    setLoading(true);
    recordsApi.list({ ...filters, page, size: 15 })
      .then(r => { setRecords(r.data?.content || r.data || []); setTotal(r.data?.totalElements || 0); })
      .catch(e => push(e.message, 'error'))
      .finally(() => setLoading(false));
  }, [filters, page]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEdit(null); setModal(true); };
  const openEdit   = (r) => { setEdit(r);   setModal(true); };
  const closeModal = () => { setModal(false); setEdit(null); };
  const onSaved    = () => { closeModal(); load(); };

  const deleteRecord = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    setDel(id);
    try {
      await recordsApi.delete(id);
      push('Record deleted.', 'success');
      load();
    } catch (e) {
      push(e.message, 'error');
    } finally {
      setDel(null);
    }
  };

  const totalPages = Math.ceil(total / 15);

  return (
    <div style={s.page} className="fade-in">
      <div style={s.header}>
        <div>
          <h1 style={s.heading}>Financial Records</h1>
          <p style={s.sub}>{total} record{total !== 1 ? 's' : ''} total</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={openCreate} style={{ gap: 8 }}>
            ＋ New Record
          </button>
        )}
      </div>

      {/* Filters */}
      <div style={s.filterBar}>
        <input className="input" style={{ maxWidth: 220 }} placeholder="🔍 Search title or notes…"
          value={filters.search} onChange={e => setF('search', e.target.value)} />
        <select className="input" style={{ maxWidth: 130 }} value={filters.type} onChange={e => setF('type', e.target.value)}>
          <option value="">All types</option>
          <option value="INCOME">INCOME</option>
          <option value="EXPENSE">EXPENSE</option>
        </select>
        <select className="input" style={{ maxWidth: 160 }} value={filters.category} onChange={e => setF('category', e.target.value)}>
          {CATS.map(c => <option key={c} value={c}>{c || 'All categories'}</option>)}
        </select>
        <input className="input" type="date" style={{ maxWidth: 160 }}
          value={filters.startDate} onChange={e => setF('startDate', e.target.value)} />
        <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>→</span>
        <input className="input" type="date" style={{ maxWidth: 160 }}
          value={filters.endDate} onChange={e => setF('endDate', e.target.value)} />
        {Object.values(filters).some(Boolean) && (
          <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ type:'', category:'', search:'', startDate:'', endDate:'' })}>
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div style={s.tableWrap}>
        <table style={s.table}>
          <thead>
            <tr>
              {['Date','Title','Type','Category','Amount','Notes', isAdmin ? 'Actions' : ''].filter(Boolean).map(h => (
                <th key={h} style={{ ...s.th, ...(h === 'Amount' ? { textAlign: 'right' } : {}) }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={isAdmin ? 7 : 6} style={s.loadingCell}>
                <span className="spinner" style={{ width: 22, height: 22 }} />
              </td></tr>
            ) : records.length === 0 ? (
              <tr><td colSpan={isAdmin ? 7 : 6} style={s.emptyCell}>No records found</td></tr>
            ) : records.map((r) => (
              <tr key={r.id} style={s.tr}>
                <td style={s.td}><span style={s.date}>{r.date}</span></td>
                <td style={s.td}><span style={s.titleCell}>{r.title}</span></td>
                <td style={s.td}>
                  <span style={{ ...s.typeBadge, ...(r.type === 'INCOME' ? s.income : s.expense) }}>
                    {r.type === 'INCOME' ? '↑' : '↓'} {r.type}
                  </span>
                </td>
                <td style={s.td}><span style={s.catBadge}>{r.category}</span></td>
                <td style={{ ...s.td, textAlign: 'right' }}>
                  <span style={{ color: r.type === 'INCOME' ? 'var(--green)' : 'var(--red)', fontWeight: 600, fontFamily: 'var(--font-display)' }}>
                    {r.type === 'INCOME' ? '+' : '-'}{fmt(r.amount)}
                  </span>
                </td>
                <td style={{ ...s.td, maxWidth: 160 }}>
                  <span style={s.notes} title={r.notes}>{r.notes || '—'}</span>
                </td>
                {isAdmin && (
                  <td style={s.td}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(r)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteRecord(r.id)}
                        disabled={deleting === r.id}>
                        {deleting === r.id ? <span className="spinner" style={{ width: 12, height: 12 }} /> : 'Del'}
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={s.pagination}>
          <button className="btn btn-ghost btn-sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Prev</button>
          <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Page {page + 1} / {totalPages}</span>
          <button className="btn btn-ghost btn-sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}

      {modalOpen && <RecordModal record={editRecord} onClose={closeModal} onSaved={onSaved} />}
    </div>
  );
}

const s = {
  page:    { padding: '80px 32px 40px', maxWidth: 1200, margin: '0 auto' },
  header:  { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 },
  heading: { fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 400, marginBottom: 6 },
  sub:     { color: 'var(--text-secondary)', fontSize: 14 },

  filterBar: { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 20 },

  tableWrap: { border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' },
  table:    { width: '100%', borderCollapse: 'collapse' },
  th:       { padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' },
  tr:       { borderBottom: '1px solid var(--border)', transition: 'background 0.15s' },
  td:       { padding: '12px 16px', verticalAlign: 'middle', background: 'var(--bg-base)' },

  date:      { fontSize: 12, color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' },
  titleCell: { fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' },
  typeBadge: { fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 4, letterSpacing: '0.05em' },
  income:    { background: 'var(--green-dim)', color: 'var(--green)' },
  expense:   { background: 'var(--red-dim)',   color: 'var(--red)' },
  catBadge:  { fontSize: 11, padding: '3px 8px', borderRadius: 4, background: 'var(--bg-elevated)', color: 'var(--text-secondary)', fontWeight: 500 },
  notes:     { fontSize: 12, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block', maxWidth: 140 },

  loadingCell: { padding: 40, textAlign: 'center', background: 'var(--bg-base)' },
  emptyCell:   { padding: 48, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, background: 'var(--bg-base)' },

  pagination: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginTop: 20 },
};
