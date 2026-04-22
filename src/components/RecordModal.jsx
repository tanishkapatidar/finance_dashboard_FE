import { useState, useEffect } from 'react';
import { recordsApi } from '../api/client';
import { useToast } from './Toast';

const CATEGORIES = ['SALARY','FREELANCE','INVESTMENT','BUSINESS','RENT','UTILITIES',
  'GROCERIES','TRANSPORT','HEALTHCARE','ENTERTAINMENT','EDUCATION','INSURANCE','SAVINGS','OTHER'];

const EMPTY = { amount: '', type: 'INCOME', category: 'SALARY', date: '', title: '', notes: '' };

export default function RecordModal({ record, onClose, onSaved }) {
  const [form, setForm]     = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const { push } = useToast();

  useEffect(() => {
    if (record) setForm({ ...record, amount: String(record.amount) });
    else setForm(EMPTY);
  }, [record]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = { ...form, amount: parseFloat(form.amount) };
      if (record?.id) await recordsApi.update(record.id, body);
      else            await recordsApi.create(body);
      push(record?.id ? 'Record updated.' : 'Record created.', 'success');
      onSaved();
    } catch (err) {
      push(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={s.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={s.modal} className="fade-in">
        <div style={s.header}>
          <h2 style={s.title}>{record?.id ? 'Edit Record' : 'New Record'}</h2>
          <button style={s.x} onClick={onClose}>✕</button>
        </div>

        <form onSubmit={save} style={s.form}>
          <div style={s.row}>
            <div className="field">
              <label>Type</label>
              <select className="input" value={form.type} onChange={e => set('type', e.target.value)}>
                <option value="INCOME">INCOME</option>
                <option value="EXPENSE">EXPENSE</option>
              </select>
            </div>
            <div className="field">
              <label>Category</label>
              <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="field">
            <label>Title</label>
            <input className="input" required value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. April Salary" />
          </div>

          <div style={s.row}>
            <div className="field">
              <label>Amount (₹)</label>
              <input className="input" type="number" required min="0.01" step="0.01"
                value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="0.00" />
            </div>
            <div className="field">
              <label>Date</label>
              <input className="input" type="date" required
                value={form.date} onChange={e => set('date', e.target.value)}
                max={new Date().toISOString().split('T')[0]} />
            </div>
          </div>

          <div className="field">
            <label>Notes <span style={{ color: 'var(--text-muted)', textTransform: 'none' }}>(optional)</span></label>
            <textarea className="input" rows={3} value={form.notes} onChange={e => set('notes', e.target.value)}
              placeholder="Additional details..." style={{ resize: 'vertical' }} />
          </div>

          <div style={s.actions}>
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <span className="spinner" /> : (record?.id ? 'Update' : 'Create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const s = {
  overlay: {
    position: 'fixed', inset: 0, zIndex: 200,
    background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 24,
  },
  modal: {
    background: 'var(--bg-surface)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: 520,
    boxShadow: 'var(--shadow-lg)',
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '20px 24px 0',
  },
  title: { fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 400 },
  x: {
    background: 'none', border: 'none', color: 'var(--text-muted)',
    fontSize: 16, cursor: 'pointer', padding: 4,
  },
  form: { padding: 24, display: 'flex', flexDirection: 'column', gap: 16 },
  row:  { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  actions: { display: 'flex', gap: 12, justifyContent: 'flex-end', paddingTop: 8 },
};
