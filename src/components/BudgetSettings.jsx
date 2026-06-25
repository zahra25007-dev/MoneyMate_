import { useState } from 'react';
import { CATEGORIES, DEFAULT_BUDGET_PCTS, formatRupiah } from '../lib/finance';
import { getPremiumStatus, TIER_LIMITS, clearPremiumStatus } from '../lib/premium';

export default function BudgetSettings({ income, budgetPcts, onUpdateBudget, onResetIncome, onNavigate, userName }) {
  const { tier } = getPremiumStatus();
  const limits = TIER_LIMITS[tier];

  const [localPcts, setLocalPcts] = useState({ ...budgetPcts });
  const [saved, setSaved] = useState(false);
  const [showReset, setShowReset] = useState(false);

  const total = Object.values(localPcts).reduce((s, v) => s + v, 0);
  const isValid = total === 100;

  function handleSlider(id, val) {
    setLocalPcts(p => ({ ...p, [id]: parseInt(val) }));
    setSaved(false);
  }

  function handleSave() {
    if (!isValid) return;
    onUpdateBudget(localPcts);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleLogout() {
    clearPremiumStatus();
    onResetIncome();
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Pengaturan ⚙️</h1>
        <p className="page-subtitle">Atur alokasi budget dan preferensi akunmu.</p>
      </div>

      {/* User info */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg, #4caf7d, #7c4dff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', color: 'white', fontWeight: 700 }}>
            {userName?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{userName || 'Pengguna'}</div>
            <div style={{ fontSize: '0.85rem', color: '#9eb8a6' }}>
              {tier === 'free' ? 'Paket Free' : tier === 'premium' ? '⭐ Premium aktif' : '💎 Pro aktif'}
            </div>
            <div style={{ fontSize: '0.85rem', color: '#5a7a65' }}>Pemasukan: {formatRupiah(income)}/bulan</div>
          </div>
          <button className="btn btn-outline btn-sm" style={{ marginLeft: 'auto' }} onClick={() => setShowReset(true)}>
            Ganti pemasukan
          </button>
        </div>
      </div>

      {/* Budget allocation */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Alokasi Budget</h2>
            <p style={{ fontSize: '0.82rem', color: '#9eb8a6', marginTop: 2 }}>Total harus tepat 100%</p>
          </div>
          {!limits.customBudget && (
            <button className="btn btn-sm btn-accent" onClick={() => onNavigate('premium')}>✨ Unlock (Premium)</button>
          )}
        </div>

        {!limits.customBudget ? (
          <div className="alert alert-info">
            Custom budget allocation tersedia di paket Premium dan Pro. Upgrade untuk mengatur sendiri persentase tiap kategori!
          </div>
        ) : (
          <>
            {CATEGORIES.map(cat => (
              <div key={cat.id} className="slider-row">
                <div className="slider-label">{cat.icon} {cat.label}</div>
                <input
                  type="range" min={0} max={100} step={1}
                  value={localPcts[cat.id] ?? 0}
                  onChange={e => handleSlider(cat.id, e.target.value)}
                  className="slider-input"
                />
                <div className="slider-value">{localPcts[cat.id] ?? 0}%</div>
                <div style={{ width: 80, fontSize: '0.8rem', color: '#9eb8a6', textAlign: 'right' }}>
                  {formatRupiah(income * ((localPcts[cat.id] ?? 0) / 100))}
                </div>
              </div>
            ))}

            <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 8, background: isValid ? '#e8f5ee' : '#fef2f2', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, fontSize: '0.9rem', color: isValid ? '#388a5e' : '#b91c1c' }}>
                Total: {total}% {!isValid && `(kurang ${100 - total}%)`}
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-outline btn-sm" onClick={() => { setLocalPcts({ ...DEFAULT_BUDGET_PCTS }); setSaved(false); }}>Reset default</button>
                <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={!isValid}>
                  {saved ? '✓ Tersimpan' : 'Simpan'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Danger zone */}
      <div className="card" style={{ borderColor: '#fecaca' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#b91c1c', marginBottom: 12 }}>Zona Berbahaya 🚨</h2>
        <p style={{ fontSize: '0.88rem', color: '#5a7a65', marginBottom: 16 }}>Reset akan menghapus semua data dan kembali ke layar awal.</p>
        <button className="btn btn-sm" style={{ background: '#fef2f2', color: '#b91c1c', border: '1.5px solid #fecaca' }} onClick={handleLogout}>
          🔄 Reset & Mulai Ulang
        </button>
      </div>

      {/* Reset income modal */}
      {showReset && (
        <div className="modal-overlay" onClick={() => setShowReset(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Ganti Pemasukan</div>
            <p style={{ color: '#5a7a65', marginBottom: 20 }}>Ini akan mengubah pemasukan bulanan dan menghitung ulang budget.</p>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowReset(false)}>Batal</button>
              <button className="btn btn-primary" onClick={() => { setShowReset(false); onResetIncome(); }}>Lanjut</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
