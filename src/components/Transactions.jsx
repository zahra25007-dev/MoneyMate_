import { useState } from 'react';
import { formatRupiah, CATEGORIES } from '../lib/finance';
import { getPremiumStatus, TIER_LIMITS } from '../lib/premium';
import { Plus, Trash2 } from 'lucide-react';

export default function Transactions({ transactions, onAdd, onDelete, onNavigate }) {
  const { tier } = getPremiumStatus();
  const limits = TIER_LIMITS[tier];

  const [form, setForm] = useState({
    type: 'expense', category: 'makan', amount: '', note: '',
    date: new Date().toISOString().slice(0, 10),
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterType, setFilterType] = useState('all');

  function handleAdd() {
    const amount = parseInt(form.amount.replace(/\D/g, ''), 10);
    if (!amount || amount < 1) { setError('Jumlah tidak valid'); return; }
    if (transactions.length >= limits.maxTransactions) {
      setError(`Batas transaksi Free (${limits.maxTransactions}) tercapai. Upgrade ke Premium untuk unlimited!`);
      return;
    }
    onAdd({ ...form, amount, id: Date.now().toString(), date: form.date });
    setForm(f => ({ ...f, amount: '', note: '' }));
    setError('');
    setSuccess('Transaksi berhasil ditambahkan! 🎉');
    setTimeout(() => setSuccess(''), 2500);
  }

  const filtered = [...transactions]
    .filter(t => filterType === 'all' || t.type === filterType)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Transaksi</h1>
        <p className="page-subtitle">
          Catat setiap pemasukan & pengeluaranmu.{' '}
          {tier === 'free' && (
            <span style={{ color: '#f59e0b', fontWeight: 700 }}>
              {transactions.length}/{limits.maxTransactions} transaksi (Free).{' '}
              <button style={{ background: 'none', border: 'none', color: '#7c4dff', fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem' }} onClick={() => onNavigate('premium')}>
                Upgrade →
              </button>
            </span>
          )}
        </p>
      </div>

      {/* Form tambah */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 18 }}>Tambah Transaksi</h2>
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="grid-2" style={{ marginBottom: 14 }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Tipe</label>
            <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              <option value="expense">Pengeluaran</option>
              <option value="income">Pemasukan</option>
            </select>
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Kategori</label>
            <select className="form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              {CATEGORIES.map(c => (
                <option key={c.id} value={c.id}>{c.icon} {c.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 14 }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Jumlah (Rp)</label>
            <input
              className="form-input"
              placeholder="Misal: 25.000"
              value={form.amount}
              onChange={e => {
                const d = e.target.value.replace(/\D/g, '');
                setForm(f => ({ ...f, amount: d ? parseInt(d).toLocaleString('id-ID') : '' }));
              }}
              inputMode="numeric"
            />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Tanggal</label>
            <input
              className="form-input"
              type="date"
              value={form.date}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Catatan (opsional)</label>
          <input
            className="form-input"
            placeholder="Misal: makan siang bareng temen"
            value={form.note}
            onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
            maxLength={60}
          />
        </div>

        <button className="btn btn-primary" onClick={handleAdd}>
          <Plus size={16} /> Tambah Transaksi
        </button>
      </div>

      {/* List */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Riwayat ({filtered.length})</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            {['all', 'income', 'expense'].map(t => (
              <button
                key={t}
                className={`btn btn-sm ${filterType === t ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFilterType(t)}
              >
                {t === 'all' ? 'Semua' : t === 'income' ? 'Pemasukan' : 'Pengeluaran'}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <div className="empty-state-text">Belum ada transaksi</div>
          </div>
        ) : (
          filtered.map(tx => {
            const cat = CATEGORIES.find(c => c.id === tx.category) || CATEGORIES[5];
            return (
              <div key={tx.id} className="transaction-item">
                <div className="transaction-icon" style={{ background: cat.color + '22' }}>{cat.icon}</div>
                <div className="transaction-info">
                  <div className="transaction-name">{tx.note || cat.label}</div>
                  <div className="transaction-meta">
                    {cat.label} · {new Date(tx.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
                <div className={`transaction-amount ${tx.type}`}>
                  {tx.type === 'income' ? '+' : '-'}{formatRupiah(tx.amount)}
                </div>
                <button
                  onClick={() => onDelete(tx.id)}
                  style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: '4px' }}
                  title="Hapus"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
