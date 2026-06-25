import { useState } from 'react';
import {
  getValidCodes, validateCode, savePremiumStatus, getPremiumStatus,
  clearPremiumStatus, getCurrentPeriod, TIER_LIMITS
} from '../lib/premium';

const WA_NUMBER = '6282195689688';

function buildWAMessage(plan) {
  const planLabel = plan === 'premium' ? 'Premium (Rp5.000/2 bulan)' : 'Premium Pro (Rp10.000/2 bulan)';
  return encodeURIComponent(
    `Halo Admin MoneyMate! 👋\n\nSaya ingin membeli paket *${planLabel}*.\n\nMohon info pembayaran via QRIS dan kode aktivasinya ya. Terima kasih! 🐻`
  );
}

export default function PremiumPage() {
  const { tier: currentTier, expired } = getPremiumStatus();
  const [activeCode, setActiveCode] = useState('');
  const [codeResult, setCodeResult] = useState(null);
  const [showActivation, setShowActivation] = useState(null); // 'premium' | 'pro'

  function handleBuyWA(plan) {
    window.open(`https://wa.me/${WA_NUMBER}?text=${buildWAMessage(plan)}`, '_blank');
  }

  function handleActivate() {
    const result = validateCode(activeCode);
    if (result.valid) {
      savePremiumStatus(result.tier, getCurrentPeriod());
      setCodeResult({ success: true, tier: result.tier });
      setTimeout(() => window.location.reload(), 1500);
    } else {
      setCodeResult({ success: false });
    }
  }

  const period = getCurrentPeriod();
  const [year, p] = period.split('-P');
  const months = [['Jan–Feb', 'Mar–Apr', 'Mei–Jun', 'Jul–Ags', 'Sep–Okt', 'Nov–Des'][parseInt(p) - 1]];
  const periodLabel = `${months[0]} ${year}`;

  const featureRows = [
    { label: 'Catat transaksi', free: 'Maks. 30', premium: 'Unlimited', pro: 'Unlimited' },
    { label: 'Alokasi budget custom (slider)', free: false, premium: true, pro: true },
    { label: 'Tema tampilan (8 pilihan)', free: false, premium: true, pro: true },
    { label: 'Target tabungan', free: 'Maks. 1', premium: 'Maks. 5', pro: 'Unlimited' },
    { label: 'Grafik & chart', free: false, premium: true, pro: true },
    { label: 'Export data CSV', free: false, premium: false, pro: true },
    { label: 'Badge eksklusif', free: false, premium: '⭐ Premium', pro: '💎 Pro' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Paket Harga 👑</h1>
        <p className="page-subtitle">Pilih paket yang sesuai buat kamu, terjangkau & student-friendly!</p>
      </div>

      {expired && (
        <div className="alert alert-warn" style={{ marginBottom: 20 }}>
          ⏰ Paket premiummu sudah expired (periode sebelumnya). Aktifkan lagi dengan kode baru untuk periode ini.
        </div>
      )}

      {currentTier !== 'free' && !expired && (
        <div className="alert alert-success" style={{ marginBottom: 20 }}>
          {currentTier === 'premium' ? '⭐' : '💎'} Kamu sedang menggunakan paket <strong>{currentTier === 'premium' ? 'Premium' : 'Pro'}</strong> aktif untuk periode {periodLabel}.
        </div>
      )}

      {/* Pricing cards */}
      <div className="pricing-grid">
        {/* Free */}
        <div className="pricing-card">
          <div className="pricing-card-label">
            Free
            {currentTier === 'free' && !expired && <span className="badge badge-free">Plan kamu</span>}
          </div>
          <div className="pricing-price">Gratis</div>
          <div className="pricing-desc">selamanya</div>
          <div className="pricing-current">
            {currentTier === 'free' && !expired ? 'Sedang dipakai' : 'Paket dasar'}
          </div>
        </div>

        {/* Premium */}
        <div className="pricing-card popular">
          <div className="pricing-card-label">
            ⭐ Premium
            <span className="badge badge-popular">Populer</span>
          </div>
          <div className="pricing-price">Rp5.000</div>
          <div className="pricing-desc">untuk 2 bulan (Rp2.500/bulan)</div>
          {currentTier === 'premium' && !expired ? (
            <div className="pricing-current" style={{ marginBottom: 10, color: '#388a5e', borderColor: '#a7d9b8', background: '#e8f5ee' }}>✓ Aktif — {periodLabel}</div>
          ) : (
            <button className="btn btn-accent btn-block" style={{ marginBottom: 10 }} onClick={() => handleBuyWA('premium')}>
              ✨ Beli Sekarang
            </button>
          )}
          <button
            className="btn btn-outline btn-block btn-sm"
            onClick={() => setShowActivation(showActivation === 'premium' ? null : 'premium')}
          >
            🔑 Punya kode aktivasi?
          </button>
          {showActivation === 'premium' && <ActivationBox activeCode={activeCode} setActiveCode={setActiveCode} codeResult={codeResult} onActivate={handleActivate} />}
        </div>

        {/* Pro */}
        <div className="pricing-card pro-card">
          <div className="pricing-card-label">
            💎 Premium Pro
          </div>
          <div className="pricing-price">Rp10.000</div>
          <div className="pricing-desc">untuk 2 bulan (Rp5.000/bulan)</div>
          {currentTier === 'pro' && !expired ? (
            <div className="pricing-current" style={{ marginBottom: 10, color: '#5b21b6', borderColor: '#c4b5fd', background: '#ede7ff' }}>✓ Aktif — {periodLabel}</div>
          ) : (
            <button className="btn btn-block" style={{ marginBottom: 10, background: 'linear-gradient(135deg, #7c4dff, #f48fb1)', color: 'white', border: 'none', borderRadius: 8, padding: '12px', fontWeight: 700, cursor: 'pointer' }} onClick={() => handleBuyWA('pro')}>
              ⚡ Beli Sekarang
            </button>
          )}
          <button
            className="btn btn-outline btn-block btn-sm"
            onClick={() => setShowActivation(showActivation === 'pro' ? null : 'pro')}
          >
            🔑 Punya kode aktivasi?
          </button>
          {showActivation === 'pro' && <ActivationBox activeCode={activeCode} setActiveCode={setActiveCode} codeResult={codeResult} onActivate={handleActivate} />}
        </div>
      </div>

      {/* How it works */}
      <div className="card" style={{ marginBottom: 24, background: 'linear-gradient(135deg, #f0faf4, #ede7ff)' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 14 }}>💡 Cara Upgrade</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { step: '1', text: 'Klik "Beli Sekarang" — kamu langsung diarahkan ke WhatsApp Admin' },
            { step: '2', text: 'Bayar via QRIS yang dikirim Admin, lalu minta kode aktivasi' },
            { step: '3', text: 'Masukkan kode di sini — aktif langsung untuk periode ini!' },
            { step: '4', text: `Kode berlaku 2 bulan (periode ${periodLabel}). Perlu perpanjang? Hubungi Admin lagi.` },
          ].map(({ step, text }) => (
            <div key={step} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div style={{ width: 26, height: 26, borderRadius: '50%', background: '#4caf7d', color: 'white', fontWeight: 700, fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{step}</div>
              <span style={{ fontSize: '0.9rem', color: '#1a2e22', paddingTop: 2 }}>{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Feature comparison */}
      <div className="card">
        <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20 }}>Perbandingan Fitur</h2>
        <div style={{ overflowX: 'auto' }}>
          <table className="compare-table">
            <thead>
              <tr>
                <th>Fitur</th>
                <th>Free</th>
                <th style={{ color: '#b45309' }}>⭐ Premium</th>
                <th style={{ color: '#5b21b6' }}>💎 Pro</th>
              </tr>
            </thead>
            <tbody>
              {featureRows.map((row, i) => (
                <tr key={i}>
                  <td>{row.label}</td>
                  {[row.free, row.premium, row.pro].map((val, j) => (
                    <td key={j} style={{ textAlign: 'center' }}>
                      {val === true ? <span className="check-yes">✓</span>
                       : val === false ? <span className="check-no">✕</span>
                       : <span style={{ fontSize: '0.85rem' }}>{val}</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ActivationBox({ activeCode, setActiveCode, codeResult, onActivate }) {
  return (
    <div className="activation-box" style={{ marginTop: 14 }}>
      <label className="form-label">Kode Aktivasi</label>
      <input
        className="form-input"
        placeholder="Contoh: ABCD-1234"
        value={activeCode}
        onChange={e => setActiveCode(e.target.value.toUpperCase())}
        maxLength={9}
        style={{ marginBottom: 10 }}
      />
      {codeResult && (
        <div className={`alert ${codeResult.success ? 'alert-success' : 'alert-error'}`} style={{ marginBottom: 10 }}>
          {codeResult.success ? `🎉 Berhasil! Paket ${codeResult.tier} aktif!` : '❌ Kode tidak valid atau sudah expired.'}
        </div>
      )}
      <button className="btn btn-primary btn-block btn-sm" onClick={onActivate}>
        Aktifkan
      </button>
    </div>
  );
}
