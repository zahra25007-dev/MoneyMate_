import { useState } from 'react';
import { formatRupiah } from '../lib/finance';

export default function Onboarding({ onComplete }) {
  const [income, setIncome] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  function handleSubmit() {
    const val = parseInt(income.replace(/\D/g, ''), 10);
    if (!name.trim()) { setError('Isi nama kamu dulu ya!'); return; }
    if (!val || val < 10000) { setError('Masukkan pemasukan yang valid (min Rp10.000)'); return; }
    onComplete({ name: name.trim(), income: val });
  }

  function handleIncomeInput(e) {
    const digits = e.target.value.replace(/\D/g, '');
    setIncome(digits ? parseInt(digits, 10).toLocaleString('id-ID') : '');
  }

  return (
    <div className="onboarding-wrap">
      <div className="onboarding-card">
        <img src="/logo_moneymate.png" alt="MoneyMate" className="onboarding-logo" />
        <h1 className="onboarding-title">MoneyMate</h1>
        <p className="onboarding-tagline">your financial mate, every step of the way</p>

        <p style={{ fontSize: '0.95rem', color: '#5a7a65', marginBottom: 28 }}>
          Hei! Yuk mulai catat keuangan kamu biar lebih teratur 🐻
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-group" style={{ textAlign: 'left' }}>
          <label className="form-label">Nama kamu</label>
          <input
            className="form-input"
            placeholder="Misal: Reva"
            value={name}
            onChange={e => setName(e.target.value)}
            maxLength={30}
          />
        </div>

        <div className="form-group" style={{ textAlign: 'left' }}>
          <label className="form-label">Pemasukan bulanan (Rp)</label>
          <input
            className="form-input"
            placeholder="Misal: 1.500.000"
            value={income}
            onChange={handleIncomeInput}
            inputMode="numeric"
          />
          {income && (
            <p style={{ fontSize: '0.82rem', color: '#4caf7d', marginTop: 4 }}>
              = {formatRupiah(parseInt(income.replace(/\D/g, '') || '0', 10))} per bulan
            </p>
          )}
        </div>

        <button className="btn btn-primary btn-block btn-lg" onClick={handleSubmit}>
          Mulai sekarang 🚀
        </button>
      </div>
    </div>
  );
}
