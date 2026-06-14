import { useMemo } from 'react';
import { Plus, Receipt, ArrowUpRight, ArrowDownRight, TrendingUp, AlertTriangle, X } from 'lucide-react';
import type { AppSettings, Expense, DailySummary, MonthlySummary, Language, CategoryBudget } from '../types';
import { DEFAULT_CATEGORIES, getCategoryName } from '../types';
import { formatCurrency } from '../utils/currency';
import { BudgetCard } from './BudgetCard';
import { RewardsTimeline } from './RewardsTimeline';
import { getCategoryBudgetStatuses, getTotalCategoryBudget } from '../utils/budget';
import { OnboardingHint } from './OnboardingHint';
import { cn } from '../utils/cn';

interface DashboardProps {
  settings: AppSettings;
  dailySummary: DailySummary;
  monthlySummary: MonthlySummary;
  expenses: Expense[];
  refreshKey: number;
  categoryBudgets?: CategoryBudget[];
  onAddClick: () => void;
  onSeeAll: () => void;
  onAddBudget?: () => void;
  onDismissAlert?: (categoryId: string) => void;
  dismissedAlerts?: Set<string>;
  onViewOvershot?: (categoryId: string, categoryName: string, budget: number) => void;
}

export function Dashboard({ settings, dailySummary, monthlySummary, expenses, refreshKey, categoryBudgets, onAddClick, onSeeAll, onAddBudget, onDismissAlert, dismissedAlerts, onViewOvershot }: DashboardProps) {
  const lang: Language = settings.language;
  const currencyCode = settings.currency;

  // Auto-calculated budget = sum of all category budgets
  const autoBudget = useMemo(() => getTotalCategoryBudget(), [refreshKey]);

  const topCategories = useMemo(() => {
    return Object.entries(monthlySummary.byCategory)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5);
  }, [monthlySummary.byCategory]);

  const recent = useMemo(() => {
    return expenses.slice().sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);
  }, [expenses]);

  // Overshot categories (with possible dismissed state)
  const overshot = useMemo(() => {
    return getCategoryBudgetStatuses()
      .filter(s => s.isOver)
      .filter(s => !dismissedAlerts?.has(s.categoryId))
      .slice(0, 3);
  }, [refreshKey, dismissedAlerts]);

  // Sub-budgets preview
  const budgetsWithSpend = useMemo(() => {
    if (!categoryBudgets) return [];
    const month = new Date().toISOString().slice(0, 7);
    return categoryBudgets.slice(0, 3).map(b => {
      const cat = DEFAULT_CATEGORIES.find(c => c.id === b.categoryId);
      const spent = expenses.filter(e => e.type === 'expense' && e.category === b.categoryId && e.date.startsWith(month)).reduce((s, e) => s + e.amount, 0);
      return { ...b, cat, spent, pct: b.amount > 0 ? Math.min(100, (spent / b.amount) * 100) : 0 };
    });
  }, [categoryBudgets, expenses]);

  const daysPassed = Math.max(1, new Date().getDate());

  const greeting = (() => {
    const h = new Date().getHours();
    if (lang === 'ta') return h < 12 ? 'காலை வணக்கம்' : h < 17 ? 'மதிய வணக்கம்' : 'மாலை வணக்கம்';
    if (lang === 'hi') return h < 12 ? 'सुप्रभात' : h < 17 ? 'नमस्कार' : 'शुभ संध्या';
    if (lang === 'te') return 'శుభోదయం';
    if (lang === 'kn') return 'ಶುಭೋದಯ';
    if (lang === 'ml') return 'സ്വാഗതം';
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  })();

  return (
    <div className="space-y-4">
      <OnboardingHint
        storageKey="first-home-visit"
        emoji="👋"
        title="Welcome to RUVA!"
        description="Add your first expense, set a budget, or explore the More tab. Tap the 🔔 bell for alerts, 🎤 in Add for voice input."
      />
      {/* Greeting */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
            {greeting}{settings.userName ? `, ${settings.userName}` : ''}!
          </h1>
          <p className="text-sm text-slate-500">
            {new Date().toLocaleDateString(lang === 'en' ? 'en-IN' : lang, { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
      </div>

      {/* OVERSHOOT ALERTS — Navy/white with category color icon */}
      {overshot.length > 0 && (
        <div className="space-y-2">
          {overshot.map(s => (
            <div key={s.categoryId} className="bg-[#0F172A] text-white rounded-2xl p-4 shadow-lg anim-fade-in">
              <div className="flex items-start gap-3">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 border-2 border-white/20"
                  style={{ backgroundColor: (s.category?.color || '#94a3b8') + '30' }}
                >
                  {s.category?.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <AlertTriangle size={14} className="text-rose-400"/>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rose-300">Budget Exceeded</span>
                  </div>
                  <div className="font-bold text-sm">
                    {s.category ? getCategoryName(s.category, lang) : s.categoryId} overshot by <span className="text-rose-300 tabular-nums">{formatCurrency(s.overshotBy, currencyCode)}</span>
                  </div>
                  <div className="text-[10px] text-white/60 mt-0.5">
                    Spent {formatCurrency(s.spent, currencyCode)} of {formatCurrency(s.budget, currencyCode)} ({s.percent.toFixed(0)}%)
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  {onViewOvershot && (
                    <button
                      onClick={() => onViewOvershot(s.categoryId, s.category ? getCategoryName(s.category, lang) : s.categoryId, s.budget)}
                      className="text-[10px] font-bold text-white border border-white/30 rounded-full px-2 py-0.5 hover:bg-white/10 transition-colors"
                    >
                      View
                    </button>
                  )}
                  {onDismissAlert && (
                    <button onClick={() => onDismissAlert(s.categoryId)} className="p-1 text-white/40 hover:text-white" title="Dismiss for today">
                      <X size={14}/>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Hero Budget Card (now uses auto-calculated budget) */}
      <BudgetCard
        dailySummary={dailySummary}
        monthlySummary={monthlySummary}
        language={lang}
        currencyCode={currencyCode}
        monthlyBudget={autoBudget}
      />

      {/* Quick stats - navy/white */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon={<Receipt size={16} className="text-slate-500" />}
          label="Today Spent"
          value={formatCurrency(dailySummary.total, currencyCode)}
          sub={`${dailySummary.count} entries`}
        />
        <StatCard
          icon={<ArrowUpRight size={16} className="text-slate-700" />}
          label="Today Income"
          value={formatCurrency(dailySummary.income || 0, currencyCode)}
          sub={`Net: ${dailySummary.net >= 0 ? '+' : ''}${formatCurrency(dailySummary.net || 0, currencyCode)}`}
          valueClass={dailySummary.net >= 0 ? 'text-[#0F172A]' : 'text-slate-500'}
        />
        <StatCard
          icon={<ArrowDownRight size={16} className="text-slate-700" />}
          label="Month Spent"
          value={formatCurrency(monthlySummary.total, currencyCode)}
          sub={`${monthlySummary.count} entries`}
        />
        <StatCard
          icon={<TrendingUp size={16} className="text-slate-700" />}
          label="Daily Average"
          value={formatCurrency(monthlySummary.dailyAverage, currencyCode)}
          sub={`${daysPassed} days`}
        />
      </div>

      {/* Savings Milestone — rewards timeline (inline) */}
      <RewardsTimeline settings={settings} expenses={expenses} refreshKey={refreshKey} inline />

      {/* Top Categories — navy/white with colored icons */}
      {topCategories.length > 0 && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-bold text-[#0F172A]">Top Categories</h3>
              <p className="text-[11px] text-slate-500">Where your money went this month</p>
            </div>
          </div>
          <div className="space-y-2.5">
            {topCategories.map(([categoryId, amount]) => {
              const category = DEFAULT_CATEGORIES.find(c => c.id === categoryId);
              const percentage = monthlySummary.total > 0 ? (amount / monthlySummary.total) * 100 : 0;
              const pctNum = parseFloat(percentage.toFixed(1));
              return (
                <div key={categoryId}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-base shrink-0"
                        style={{ backgroundColor: (category?.color || '#94a3b8') + '25' }}
                      >
                        {category?.icon || '📦'}
                      </div>
                      <span className="text-sm font-semibold text-[#0F172A] truncate">{category ? getCategoryName(category, lang) : categoryId}</span>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="text-sm font-bold text-[#0F172A] tabular-nums">{formatCurrency(amount, currencyCode)}</span>
                      <span className="text-[10px] text-slate-400 ml-1.5">{pctNum}%</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all bg-[#0F172A]" style={{ width: `${pctNum}%` }}/>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Payment Methods — navy/white */}
      {Object.keys(monthlySummary.byPaymentMethod).length > 0 && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200">
          <h3 className="font-bold text-[#0F172A] mb-3">Payment Methods</h3>
          <div className="space-y-2">
            {Object.entries(monthlySummary.byPaymentMethod)
              .sort((a, b) => b[1] - a[1])
              .map(([method, amount]) => {
                const pct = monthlySummary.total > 0 ? Math.round((amount / monthlySummary.total) * 100) : 0;
                return (
                  <div key={method} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
                    <div className="flex items-center gap-2">
                      <span className="text-lg capitalize font-semibold text-sm text-[#0F172A]">{method}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-[#0F172A] tabular-nums">{formatCurrency(amount, currencyCode)}</p>
                      <p className="text-[10px] text-slate-500">{pct}% of total</p>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Sub-budgets preview — navy */}
      {budgetsWithSpend.length > 0 && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-bold text-[#0F172A]">Sub-budgets</h3>
              <p className="text-[11px] text-slate-500">Auto-sums to your monthly budget</p>
            </div>
            {onAddBudget && (
              <button onClick={onAddBudget} className="text-xs font-bold text-[#0F172A] hover:underline">
                + Add
              </button>
            )}
          </div>
          <div className="space-y-2.5">
            {budgetsWithSpend.map(b => {
              const status = b.spent > b.amount ? 'over' : b.pct >= 80 ? 'warning' : 'safe';
              return (
                <div key={b.categoryId}>
                  <div className="flex items-center justify-between mb-1 text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-base shrink-0"
                        style={{ backgroundColor: (b.cat?.color || '#94a3b8') + '25' }}
                      >
                        {b.cat?.icon}
                      </div>
                      <span className="font-semibold text-[#0F172A] truncate">{b.cat ? getCategoryName(b.cat, lang) : b.categoryId}</span>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="text-sm font-bold text-[#0F172A] tabular-nums">{formatCurrency(b.spent, currencyCode)}</span>
                      <span className="text-[10px] text-slate-400 ml-1.5">/ {formatCurrency(b.amount, currencyCode)}</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={cn("h-full transition-all",
                        status === 'over' ? "bg-rose-500" :
                        status === 'warning' ? "bg-amber-500" : "bg-[#0F172A]"
                      )}
                      style={{ width: `${Math.min(100, b.pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          {autoBudget > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-100 text-[10px] text-slate-500 text-center">
              Total monthly budget: <span className="font-bold text-[#0F172A]">{formatCurrency(autoBudget, currencyCode)}</span>
            </div>
          )}
        </div>
      )}

      {/* Quick add button (visible if no expenses) */}
      {expenses.length === 0 && (
        <button
          onClick={onAddClick}
          className="w-full p-6 border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center gap-2 hover:border-[#0F172A] hover:bg-slate-50 transition-all group"
        >
          <div className="w-14 h-14 rounded-full bg-[#0F172A] text-white flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
            <Plus size={28} />
          </div>
          <p className="font-bold text-[#0F172A]">Add your first expense</p>
          <p className="text-xs text-slate-500">Quick and easy</p>
        </button>
      )}

      {/* Recent Transactions — navy/white */}
      {recent.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-slate-100">
            <h3 className="font-bold text-[#0F172A]">Recent</h3>
            <button onClick={onSeeAll} className="text-xs font-semibold text-[#0F172A] hover:underline">See all →</button>
          </div>
          <div className="divide-y divide-slate-100">
            {recent.map(e => {
              const cat = DEFAULT_CATEGORIES.find(c => c.id === e.category);
              return (
                <div key={e.id} className="p-3 flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                    style={{ backgroundColor: (cat?.color || '#94a3b8') + '25' }}
                  >
                    {cat?.icon || '📦'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-[#0F172A] truncate">{e.description || cat?.name}</p>
                    <p className="text-xs text-slate-500">{cat ? getCategoryName(cat, lang) : e.category} · {new Date(e.date).toLocaleDateString(lang === 'en' ? 'en-IN' : lang, { day: 'numeric', month: 'short' })}</p>
                  </div>
                  <p className={cn("font-bold text-sm tabular-nums shrink-0", e.type === 'income' ? "text-emerald-700" : "text-[#0F172A]")}>
                    {e.type === 'income' ? '+' : '-'}{formatCurrency(e.amount, currencyCode)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, sub, valueClass }: { icon: React.ReactNode; label: string; value: string; sub: string; valueClass?: string }) {
  return (
    <div className="bg-white rounded-2xl p-3 border border-slate-200">
      <div className="flex items-center gap-1.5 mb-1">
        {icon}
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{label}</span>
      </div>
      <p className={cn("text-lg font-extrabold tabular-nums", valueClass || "text-[#0F172A]")}>{value}</p>
      <p className="text-[10px] text-slate-400 mt-0.5">{sub}</p>
    </div>
  );
}
