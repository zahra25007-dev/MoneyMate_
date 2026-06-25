export const CATEGORIES = [
  { id: 'kos', label: 'Kos/Kontrakan', icon: '🏠', color: '#a78bfa' },
  { id: 'makan', label: 'Makan & Minum', icon: '🍱', color: '#34d399' },
  { id: 'transport', label: 'Transport', icon: '🚌', color: '#60a5fa' },
  { id: 'kuliah', label: 'Keperluan Kuliah', icon: '📚', color: '#f59e0b' },
  { id: 'hiburan', label: 'Hiburan', icon: '🎮', color: '#f87171' },
  { id: 'lainnya', label: 'Lainnya', icon: '📦', color: '#94a3b8' },
];

export const DEFAULT_BUDGET_PCTS = {
  kos: 35,
  makan: 25,
  transport: 15,
  kuliah: 10,
  hiburan: 10,
  lainnya: 5,
};

export function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getCategoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[5];
}

export function buildDonutData(transactions, budgetPcts, income) {
  return CATEGORIES.map((cat) => {
    const spent = transactions
      .filter((t) => t.type === 'expense' && t.category === cat.id)
      .reduce((sum, t) => sum + t.amount, 0);
    const budget = income * ((budgetPcts[cat.id] || 0) / 100);
    return { ...cat, spent, budget };
  });
}

export function buildBarData(transactions) {
  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
    months.push({ key, label, pemasukan: 0, pengeluaran: 0 });
  }
  transactions.forEach((t) => {
    const d = new Date(t.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const m = months.find((mo) => mo.key === key);
    if (m) {
      if (t.type === 'income') m.pemasukan += t.amount;
      else m.pengeluaran += t.amount;
    }
  });
  return months;
}

export function exportCSV(transactions) {
  const header = 'Tanggal,Tipe,Kategori,Jumlah,Catatan\n';
  const rows = transactions
    .map((t) => {
      const cat = getCategoryById(t.category);
      return `${t.date},${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'},${cat.label},${t.amount},"${t.note || ''}"`;
    })
    .join('\n');
  const blob = new Blob([header + rows], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `moneymate-export-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
