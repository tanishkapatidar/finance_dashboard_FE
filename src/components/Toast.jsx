import { useState, useCallback, useEffect, createContext, useContext } from 'react';

const ToastCtx = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const push = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  }, []);

  const remove = (id) => setToasts(t => t.filter(x => x.id !== id));

  return (
    <ToastCtx.Provider value={{ push }}>
      {children}
      <div style={styles.container}>
        {toasts.map((t, i) => (
          <div key={t.id} style={{ ...styles.toast, ...styles[t.type], animationDelay: `${i * 0.05}s` }} className="slide-in">
            <span style={styles.icon}>{icons[t.type]}</span>
            <span style={styles.msg}>{t.message}</span>
            <button style={styles.close} onClick={() => remove(t.id)}>✕</button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);

const icons = { success: '✓', error: '✕', info: 'i', warning: '⚠' };

const styles = {
  container: {
    position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
    display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 380,
  },
  toast: {
    display: 'flex', alignItems: 'flex-start', gap: 12,
    padding: '12px 16px', borderRadius: 8,
    border: '1px solid', fontSize: 13, fontWeight: 500,
    backdropFilter: 'blur(10px)',
    boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
  },
  success: { background: 'rgba(62,207,142,0.12)', borderColor: 'rgba(62,207,142,0.3)', color: '#3ecf8e' },
  error:   { background: 'rgba(240,104,96,0.12)', borderColor: 'rgba(240,104,96,0.3)', color: '#f06860' },
  info:    { background: 'rgba(91,156,246,0.12)', borderColor: 'rgba(91,156,246,0.3)', color: '#5b9cf6' },
  warning: { background: 'rgba(201,168,76,0.12)', borderColor: 'rgba(201,168,76,0.3)', color: '#c9a84c' },
  icon:    { fontWeight: 700, flexShrink: 0, marginTop: 1 },
  msg:     { flex: 1, lineHeight: 1.5, color: 'var(--text-primary)' },
  close:   { background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 11, padding: '0 0 0 4px', cursor: 'pointer', flexShrink: 0 },
};
