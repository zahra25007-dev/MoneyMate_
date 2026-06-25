import { useState } from 'react';
import { formatRupiah } from '../lib/finance';
import { getPremiumStatus, TIER_LIMITS } from '../lib/premium';
import { Plus, Trash2, PlusCircle } from 'lucide-react';

const EMOJIS = ['🎯', '✈️', '💻', '👗', '📱', '🏠', '🚗', '📚', '💍', '🎸', '🌴', '💰'];

export default function Goals({ goals, onAddGoal, onAddSaving, onDeleteGoal, onNavigate }) {
  const { tier } = getPremiumStatus();
  const limits = TIER_LIMITS[tier];

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', target: '', emoji: '🎯', deadline: '' });
  const [savingModal, setSavingModal] = useState(null); // goal id
  const [savingAmount, setSavingAmount] = useState('');
  const [error, setError] = useState('');

  function handleAdd() {
    const target = parseInt(form.target.replace(/\D/g, ''), 10);
    if (!form.name.trim()) { setError('Nama target tidak boleh kosong'); return; }
    if (!target || target < 1000) { setError('Target minimal Rp1.000'); return; }
    if (goals.length >= limits.maxGoals) {
      setError(`Batas ${limits.maxGoals === 1 ? '1 target (Free)' : `${limits.maxGoals} target (Premium)`}. Upgrade untuk lebih banyak!`);
      return;
    }
    onAddGoal({ id: Date.now().toString(), name: form.name.trim(), target, emoji: form.emoji, deadline: form.deadline, saved: 0 });
    setForm({ name: '', target: '', emoji: '🎯', deadline: '' });
    setShowForm(false);
    setError('');
  }

  function handleAddSaving() {
    const amount = parseInt(savingAmount.replace(/\D/g, ''), 10);
    if (!amount || amount < 1) return;
    onAddSaving(savingModal, amount);
    setSavingModal(null);
    setSavingAmount('');
  }

  const canAdd = goals.length < limits.maxGoals;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Target Nabung 🎯</h1>
        <p className="page-subtitle">
          Tetapkan tujuan, dan kejar satu per satu!
          {tier === 'free' && <span style={{ color: '#f59e0b', fontWeight: 700 }}> (Free: maks. 1 target)</span>}
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Add button */}
      {canAdd ? (
        <button className="btn btn-primary" style={{ marginBottom: 24 }} onClick={() => setShowForm(!showForm)}>
          <Plus size={16} /> Tambah Target
        </button>
      ) : (
        <div className="alert alert-warn" style={{ marginBottom: 24 }}>
          Batas target tercapai.{' '}
          <button style={{ background: 'none', border: 'none', color: '#7c4dff', fontWeight: 700, cursor: 'pointer' }} onClick={() => onNavigate('premium')}>
            Upgrade untuk lebih banyak →
          </button>
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 18 }}>Target Baru</h2>
          <div style={{ marginBottom: 14 }}>
            <label className="form-label">Pilih emoji</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {EMOJIS.map(e => (
                <button
                  key={e}
                  onClick={() => setForm(f => ({ ...f, emoji: e }))}
                  style={{
                    fontSize: '1.4rem', padding: '6px 10px', borderRadius: 10,
                    border: form.emoji === e ? '2px solid #4caf7d' : '2px solid transparent',
                    background: form.emoji === e ? '#e8f5ee' : '#f7faf8',
                    cursor: 'pointer'
                  }}
                >{e}</button>
              ))}
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Nama target</label>
              <input className="form-input" placeholder="Misal: Laptop baru" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} maxLength={40} />
            </div>
            <div className="form-group">
              <label className="form-label">Target (Rp)</label>
              <input className="form-input" placeholder="Misal: 5.000.000" value={form.target}
                onChange={e => { const d = e.target.value.replace(/\D/g, ''); setForm(f => ({ ...f, target: d ? parseInt(d).toLocaleString('id-ID') : '' })); }}
                inputMode="numeric" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Deadline (opsional)</label>
            <input className="form-input" type="date" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" onClick={handleAdd}><Plus size={16} /> Simpan</button>
            <button className="btn btn-outline" onClick={() => { setShowForm(false); setError(''); }}>Batal</button>
          </div>
        </div>
      )}

      {/* Goals grid */}
      {goals.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">🎯</div>
            <div className="empty-state-text">Belum ada target. Buat target pertamamu!</div>
          </div>
        </div>
      ) : (
        <div className="grid-3">
          {goals.map(g => {
            const pct = g.target > 0 ? Math.min((g.saved / g.target) * 100, 100) : 0;
            const done = pct >= 100;
            return (
              <div key={g.id} className="goal-card">
                <div className="goal-header">
                  <div>
                    <div className="goal-title">{g.name}</div>
                    {g.deadline && (
                      <div style={{ fontSize: '0.75rem', color: '#9eb8a6', marginTop: 2 }}>
                        📅 {new Date(g.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    )}
                  </div>
                  <span className="goal-emoji">{done ? '🏆' : g.emoji}</span>
                </div>

                <div style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#5a7a65', marginBottom: 6 }}>
                    <span>{formatRupiah(g.saved)}</span>
                    <span style={{ fontWeight: 700 }}>{Math.round(pct)}%</span>
                    <span>{formatRupiah(g.target)}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${pct}%`, background: done ? 'linear-gradient(90deg, #fbbf24, #f59e0b)' : undefined }} />
                  </div>
                </div>

                {!done && (
                  <div style={{ fontSize: '0.8rem', color: '#9eb8a6', marginBottom: 12 }}>
                    Sisa: {formatRupiah(g.target - g.saved)}
                  </div>
                )}
                {done && <div className="alert alert-success" style={{ padding: '6px 12px', marginBottom: 12 }}>🎉 Target tercapai!</div>}

                <div style={{ display: 'flex', gap: 8 }}>
                  {!done && (
                    <button className="btn btn-primary btn-sm" onClick={() => setSavingModal(g.id)}>
                      <PlusCircle size={14} /> Tambah
                    </button>
                  )}
                  <button className="btn btn-outline btn-sm" onClick={() => onDeleteGoal(g.id)} style={{ color: '#ef4444', borderColor: '#fecaca' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Saving Modal */}
      {savingModal && (
        <div className="modal-overlay" onClick={() => setSavingModal(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Tambah Tabungan</div>
            <div className="form-group">
              <label className="form-label">Jumlah (Rp)</label>
              <input className="form-input" placeholder="Misal: 50.000" value={savingAmount}
                onChange={e => { const d = e.target.value.replace(/\D/g, ''); setSavingAmount(d ? parseInt(d).toLocaleString('id-ID') : ''); }}
                inputMode="numeric" autoFocus />
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setSavingModal(null)}>Batal</button>
              <button className="btn btn-primary" onClick={handleAddSaving}>Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
