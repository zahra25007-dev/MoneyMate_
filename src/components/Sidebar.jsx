import { LayoutDashboard, ArrowLeftRight, Target, BarChart2, Settings, Crown } from 'lucide-react';
import { getPremiumStatus } from '../lib/premium';

const navItems = [
  { id: 'dashboard', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transaksi', icon: ArrowLeftRight },
  { id: 'goals', label: 'Target Nabung', icon: Target },
  { id: 'charts', label: 'Grafik', icon: BarChart2 },
  { id: 'settings', label: 'Pengaturan', icon: Settings },
  { id: 'premium', label: 'Paket Harga', icon: Crown },
];

export default function Sidebar({ activePage, onNavigate }) {
  const { tier } = getPremiumStatus();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <img src="/logo_moneymate.png" alt="MoneyMate logo" />
        <div className="sidebar-logo-text">
          <span className="sidebar-logo-name">MoneyMate</span>
          <span className="sidebar-logo-tagline">your financial mate, every step of the way</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-item${activePage === id ? ' active' : ''}`}
            onClick={() => onNavigate(id)}
          >
            <Icon />
            {label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        {tier === 'free' ? (
          <button className="btn btn-primary btn-sm btn-block" onClick={() => onNavigate('premium')}>
            ✨ Upgrade ke Premium
          </button>
        ) : (
          <div style={{ textAlign: 'center', padding: '4px 0' }}>
            <span className={`badge badge-${tier}`}>
              {tier === 'premium' ? '⭐' : '💎'} {tier === 'premium' ? 'Premium' : 'Pro'} aktif
            </span>
          </div>
        )}
        <p className="sidebar-tagline-footer">Dicatat baik-baik,<br/>dibelanjakan dengan tenang.</p>
      </div>
    </aside>
  );
}
