import { Trophy, Sparkles, X, TrendingDown, TrendingUp } from 'lucide-react';
import type { AppSettings, Expense, CategoryBudget } from '../types';
import { formatCurrency } from '../utils/currency';
import { DEFAULT_CATEGORIES, getCategoryName } from '../types';
import { BudgetRing } from './BudgetRing';

interface SpotlightModalProps {
  settings: AppSettings;
  expenses: Expense[];
  categoryBudgets: CategoryBudget[];
  onClose: () => void;
}

export function SpotlightModal({ settings, expenses, categoryBudgets, onClose }: SpotlightModalProps) {
  const now = new Date();
  const month = now.toISOString().slice(0, 7);
  const monthExpenses = expenses.filter(e => e.date.startsWith(month) && e.type === 'expense');
  const monthTotal = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const monthIncome = expenses.filter(e => e.date.startsWith(month) && e.type === 'income').reduce((s, e) => s + e.amount, 0);
  const saved = Math.max(0, monthIncome - monthTotal);
  const savingsRate = monthIncome > 0 ? (saved / monthIncome) * 100 : 0;

  // Top 3 categories
  const byCat: Record<string, number> = {};
  monthExpenses.forEach(e => { byCat[e.category] = (byCat[e.category] || 0) + e.amount; });
  const topCats = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 3);

  // Budget performance
  const budgetPerformances = categoryBudgets.map(b => {
    const spent = monthExpenses.filter(e => e.category === b.categoryId).reduce((s, e) => s + e.amount, 0);
    return { ...b, spent, pct: b.amount > 0 ? (spent / b.amount) * 100 : 0 };
  }).sort((a, b) => b.pct - a.pct);

  const onTrack = budgetPerformances.filter(b => b.pct < 80).length;
  const overBudget = budgetPerformances.filter(b => b.pct >= 100).length;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <div className="flex items-center gap-2">
            <Trophy className="text-amber-500" size={24}/>
            <div>
              <h2 className="text-xl font-extrabold">Month in Spotlight</h2>
              <p className="text-xs text-slate-500">{now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100"><X size={20}/></button>
        </div>

        <div className="p-5 space-y-4">
          {/* Hero stat */}
          <div className="text-center">
            <BudgetRing
              percentage={Math.min(100, savingsRate)}
              size={160}
              strokeWidth={14}
              color={savingsRate >= 20 ? '#10B981' : savingsRate >= 10 ? '#F59E0B' : '#EF4444'}
              label={`${Math.round(savingsRate)}%`}
              sublabel="savings rate"
            />
            <p className="text-sm text-slate-600 mt-3">
              You saved <span className="font-extrabold text-emerald-600">{formatCurrency(saved, settings.currency)}</span> this month
            </p>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3">
              <div className="flex items-center gap-1 text-[10px] font-bold text-rose-700 uppercase">
                <TrendingDown size={10}/> Spent
              </div>
              <div className="text-lg font-extrabold text-rose-900 mt-1">{formatCurrency(monthTotal, settings.currency)}</div>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3">
              <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 uppercase">
                <TrendingUp size={10}/> Earned
              </div>
              <div className="text-lg font-extrabold text-emerald-900 mt-1">{formatCurrency(monthIncome, settings.currency)}</div>
            </div>
          </div>

          {/* Top categories */}
          {topCats.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <h3 className="font-bold mb-3 text-sm">Where the money went</h3>
              <div className="space-y-2">
                {topCats.map(([catId, amt], i) => {
                  const cat = DEFAULT_CATEGORIES.find(c => c.id === catId);
                  const pct = monthTotal > 0 ? (amt / monthTotal) * 100 : 0;
                  return (
                    <div key={catId}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{cat?.icon}</span>
                          <span className="font-semibold">{cat ? getCategoryName(cat, settings.language) : catId}</span>
                          {i === 0 && <span className="text-[10px] px-1.5 py-0.5 bg-amber-100 text-amber-700 rounded-full font-bold">#1</span>}
                        </div>
                        <span className="font-bold tabular-nums">{formatCurrency(amt, settings.currency)}</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: cat?.color || '#94a3b8' }}/>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Budget snapshot */}
          {budgetPerformances.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <h3 className="font-bold mb-2 text-sm">Budget Health</h3>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-emerald-50 rounded-xl p-2">
                  <div className="text-2xl font-extrabold text-emerald-600">{onTrack}</div>
                  <div className="text-[10px] text-emerald-700 font-semibold">On track</div>
                </div>
                <div className="bg-amber-50 rounded-xl p-2">
                  <div className="text-2xl font-extrabold text-amber-600">{budgetPerformances.length - onTrack - overBudget}</div>
                  <div className="text-[10px] text-amber-700 font-semibold">Watch</div>
                </div>
                <div className="bg-rose-50 rounded-xl p-2">
                  <div className="text-2xl font-extrabold text-rose-600">{overBudget}</div>
                  <div className="text-[10px] text-rose-700 font-semibold">Over</div>
                </div>
              </div>
            </div>
          )}

          <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-4 text-center">
            <Sparkles className="mx-auto mb-2 text-amber-500" size={28}/>
            <p className="text-sm font-semibold text-amber-900">Keep going!</p>
            <p className="text-xs text-amber-700 mt-1">A new month awaits. Make it count.</p>
          </div>

          <button onClick={onClose} className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold">
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
}
