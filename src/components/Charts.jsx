import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { buildDonutData, buildBarData, CATEGORIES, formatRupiah } from '../lib/finance';
import { getPremiumStatus, TIER_LIMITS } from '../lib/premium';

const formatY = (v) => {
  if (v >= 1000000) return `${(v / 1000000).toFixed(1)}jt`;
  if (v >= 1000) return `${(v / 1000).toFixed(0)}rb`;
  return v;
};

export default function Charts({ transactions, budgetPcts, income, onNavigate }) {
  const { tier } = getPremiumStatus();
  const limits = TIER_LIMITS[tier];

  if (!limits.charts) {
    return (
      <div>
        <div className="page-header">
          <h1 className="page-title">Grafik & Chart 📊</h1>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>📊</div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>Fitur Premium</h2>
          <p style={{ color: '#5a7a65', marginBottom: 24, maxWidth: 340, margin: '0 auto 24px' }}>
            Grafik & chart tersedia di paket Premium dan Pro. Upgrade untuk melihat tren keuanganmu!
          </p>
          <button className="btn btn-accent btn-lg" onClick={() => onNavigate('premium')}>
            ⭐ Upgrade Sekarang
          </button>
        </div>
      </div>
    );
  }

  const donutData = buildDonutData(transactions, budgetPcts, income).filter(c => c.spent > 0);
  const barData = buildBarData(transactions);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Grafik & Chart 📊</h1>
        <p className="page-subtitle">Visualisasi keuanganmu dalam satu tempat.</p>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Donut */}
        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20 }}>Pengeluaran per Kategori</h2>
          {donutData.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">🥧</div><div className="empty-state-text">Belum ada data pengeluaran</div></div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={donutData} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                    dataKey="spent" nameKey="label" paddingAngle={3}>
                    {donutData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip formatter={(v) => formatRupiah(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                {donutData.map(c => (
                  <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem' }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: c.color }} />
                    {c.icon} {c.label}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Bar */}
        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20 }}>Tren 6 Bulan Terakhir</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef2f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={formatY} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => formatRupiah(v)} />
              <Legend wrapperStyle={{ fontSize: '0.82rem' }} />
              <Bar dataKey="pemasukan" fill="#4caf7d" radius={[4, 4, 0, 0]} name="Pemasukan" />
              <Bar dataKey="pengeluaran" fill="#f87171" radius={[4, 4, 0, 0]} name="Pengeluaran" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary */}
      <div className="card">
        <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 18 }}>Ringkasan per Kategori</h2>
        <div style={{ overflowX: 'auto' }}>
          <table className="compare-table">
            <thead>
              <tr>
                <th>Kategori</th>
                <th style={{ textAlign: 'right' }}>Budget</th>
                <th style={{ textAlign: 'right' }}>Terpakai</th>
                <th style={{ textAlign: 'right' }}>Sisa</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {buildDonutData(transactions, budgetPcts, income).map(c => {
                const sisa = c.budget - c.spent;
                const over = sisa < 0;
                return (
                  <tr key={c.id}>
                    <td>{c.icon} {c.label}</td>
                    <td style={{ textAlign: 'right' }}>{formatRupiah(c.budget)}</td>
                    <td style={{ textAlign: 'right', color: over ? '#ef4444' : '#1a2e22' }}>{formatRupiah(c.spent)}</td>
                    <td style={{ textAlign: 'right', color: over ? '#ef4444' : '#4caf7d', fontWeight: 700 }}>{formatRupiah(Math.abs(sisa))}{over ? ' lebih' : ''}</td>
                    <td><span style={{ fontSize: '0.8rem' }}>{over ? '🔴 Over budget' : c.spent === 0 ? '⚪ Belum ada' : '🟢 Aman'}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
