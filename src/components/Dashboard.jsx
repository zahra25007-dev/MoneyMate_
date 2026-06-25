import { formatRupiah, CATEGORIES, buildDonutData } from '../lib/finance';
import { getPremiumStatus, TIER_LIMITS } from '../lib/premium';
import { TrendingUp, TrendingDown, Wallet, PiggyBank } from 'lucide-react';

export default function Dashboard({ income, transactions, goals, budgetPcts, onNavigate }) {
  const { tier } = getPremiumStatus();
  const limits = TIER_LIMITS[tier];

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0);
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0) + income;
  const balance = totalIncome - totalExpense;
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);

  const donutData = buildDonutData(transactions, budgetPcts, income);
  const recentTx = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Ringkasan Keuangan 💚</h1>
        <p className="page-subtitle">Semua dalam satu pandangan, biar kamu tetap on track.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card" style={{ borderLeft: '4px solid #4caf7d' }}>
          <div className="stat-card-label">Saldo Tersisa</div>
          <div className="stat-card-value" style={{ color: balance >= 0 ? '#388a5e' : '#ef4444' }}>
            {formatRupiah(balance)}
          </div>
          <div className="stat-card-sub">bulan ini</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #60a5fa' }}>
          <div className="stat-card-label">Pemasukan</div>
          <div className="stat-card-value">{formatRupiah(totalIncome)}</div>
          <div className="stat-card-sub">total masuk</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #f87171' }}>
          <div className="stat-card-label">Pengeluaran</div>
          <div className="stat-card-value" style={{ color: '#ef4444' }}>{formatRupiah(totalExpense)}</div>
          <div className="stat-card-sub">total keluar</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid #a78bfa' }}>
          <div className="stat-card-label">Total Tabungan</div>
          <div className="stat-card-value" style={{ color: '#7c4dff' }}>{formatRupiah(totalSaved)}</div>
          <div className="stat-card-sub">dari {goals.length} target</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Budget per Kategori */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Budget per Kategori</h2>
            {!limits.customBudget && (
              <button className="btn btn-sm btn-accent" onClick={() => onNavigate('premium')}>
                ✨ Upgrade
              </button>
            )}
          </div>
          {donutData.map(cat => {
            const pct = cat.budget > 0 ? Math.min((cat.spent / cat.budget) * 100, 100) : 0;
            const over = cat.spent > cat.budget && cat.budget > 0;
            return (
              <div key={cat.id} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.85rem' }}>
                  <span>{cat.icon} {cat.label}</span>
                  <span style={{ color: over ? '#ef4444' : '#5a7a65', fontWeight: 600 }}>
                    {formatRupiah(cat.spent)} / {formatRupiah(cat.budget)}
                  </span>
                </div>
                <div className="progress-bar">
                  <div className={`progress-fill${over ? ' over' : ''}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Transaksi Terbaru */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Transaksi Terbaru</h2>
            <button className="btn btn-sm btn-outline" onClick={() => onNavigate('transactions')}>Lihat semua</button>
          </div>
          {recentTx.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📋</div>
              <div className="empty-state-text">Belum ada transaksi. Yuk catat!</div>
            </div>
          ) : (
            recentTx.map(tx => {
              const cat = CATEGORIES.find(c => c.id === tx.category) || CATEGORIES[5];
              return (
                <div key={tx.id} className="transaction-item">
                  <div className="transaction-icon" style={{ background: cat.color + '22' }}>
                    {cat.icon}
                  </div>
                  <div className="transaction-info">
                    <div className="transaction-name">{tx.note || cat.label}</div>
                    <div className="transaction-meta">{new Date(tx.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</div>
                  </div>
                  <div className={`transaction-amount ${tx.type}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatRupiah(tx.amount)}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Goals preview */}
      {goals.length > 0 && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Target Tabungan</h2>
            <button className="btn btn-sm btn-outline" onClick={() => onNavigate('goals')}>Kelola target</button>
          </div>
          <div className="grid-3">
            {goals.slice(0, 3).map(g => {
              const pct = g.target > 0 ? Math.min((g.saved / g.target) * 100, 100) : 0;
              return (
                <div key={g.id} className="goal-card">
                  <div className="goal-header">
                    <div>
                      <div className="goal-title">{g.name}</div>
                      <div style={{ fontSize: '0.8rem', color: '#9eb8a6', marginTop: 2 }}>{Math.round(pct)}% tercapai</div>
                    </div>
                    <span className="goal-emoji">{g.emoji || '🎯'}</span>
                  </div>
                  <div className="progress-bar" style={{ marginBottom: 8 }}>
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#5a7a65' }}>
                    <span>{formatRupiah(g.saved)}</span>
                    <span>{formatRupiah(g.target)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
