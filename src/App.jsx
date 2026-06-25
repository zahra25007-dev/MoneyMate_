import { useState } from 'react';
import './index.css';
import { useLocalStorage } from './lib/useLocalStorage';
import { DEFAULT_BUDGET_PCTS } from './lib/finance';

import Sidebar from './components/Sidebar';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import Goals from './components/Goals';
import Charts from './components/Charts';
import BudgetSettings from './components/BudgetSettings';
import PremiumPage from './components/PremiumPage';

export default function App() {
  const [user, setUser] = useLocalStorage('mm_user_v2', null);
  const [transactions, setTransactions] = useLocalStorage('mm_transactions_v2', []);
  const [goals, setGoals] = useLocalStorage('mm_goals_v2', []);
  const [budgetPcts, setBudgetPcts] = useLocalStorage('mm_budget_v2', DEFAULT_BUDGET_PCTS);
  const [page, setPage] = useState('dashboard');

  // Onboarding
  if (!user) {
    return <Onboarding onComplete={(data) => setUser(data)} />;
  }

  // Transaction handlers
  function handleAddTx(tx) {
    setTransactions(prev => [tx, ...prev]);
  }
  function handleDeleteTx(id) {
    setTransactions(prev => prev.filter(t => t.id !== id));
  }

  // Goal handlers
  function handleAddGoal(goal) {
    setGoals(prev => [...prev, goal]);
  }
  function handleAddSaving(goalId, amount) {
    setGoals(prev => prev.map(g => g.id === goalId ? { ...g, saved: g.saved + amount } : g));
  }
  function handleDeleteGoal(id) {
    setGoals(prev => prev.filter(g => g.id !== id));
  }

  function handleResetIncome() {
    setUser(null);
    setTransactions([]);
    setGoals([]);
    setBudgetPcts(DEFAULT_BUDGET_PCTS);
  }

  function renderPage() {
    switch (page) {
      case 'dashboard':
        return <Dashboard income={user.income} transactions={transactions} goals={goals} budgetPcts={budgetPcts} onNavigate={setPage} />;
      case 'transactions':
        return <Transactions transactions={transactions} onAdd={handleAddTx} onDelete={handleDeleteTx} onNavigate={setPage} />;
      case 'goals':
        return <Goals goals={goals} onAddGoal={handleAddGoal} onAddSaving={handleAddSaving} onDeleteGoal={handleDeleteGoal} onNavigate={setPage} />;
      case 'charts':
        return <Charts transactions={transactions} budgetPcts={budgetPcts} income={user.income} onNavigate={setPage} />;
      case 'settings':
        return <BudgetSettings income={user.income} budgetPcts={budgetPcts} onUpdateBudget={setBudgetPcts} onResetIncome={handleResetIncome} onNavigate={setPage} userName={user.name} />;
      case 'premium':
        return <PremiumPage />;
      default:
        return <Dashboard income={user.income} transactions={transactions} goals={goals} budgetPcts={budgetPcts} onNavigate={setPage} />;
    }
  }

  return (
    <div className="app-shell">
      <Sidebar activePage={page} onNavigate={setPage} />
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}
