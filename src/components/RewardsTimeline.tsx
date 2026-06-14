import { useState, useMemo } from 'react';
import { Trophy, Sparkles, X } from 'lucide-react';
import type { AppSettings, Language, Expense } from '../types';
import { formatCurrency } from '../utils/currency';
import { getNextMilestone, MILESTONES, getCategoryBudgetStatuses } from '../utils/budget';
import { cn } from '../utils/cn';

interface RewardsTimelineProps {
  settings: AppSettings;
  expenses: Expense[];
  refreshKey: number;
  onClose?: () => void;
  inline?: boolean;
}

export function RewardsTimeline({ settings, expenses, refreshKey, onClose, inline }: RewardsTimelineProps) {
  void ({} as Language); // language reserved for future translations
  const [celebrated, setCelebrated] = useState<Set<number>>(new Set());
  const [showCelebration, setShowCelebration] = useState<{ amount: number; emoji: string; reward: string } | null>(null);

  const month = new Date().toISOString().slice(0, 7);
  const monthExpenses = expenses.filter(e => e.type === 'expense' && e.date.startsWith(month));
  const monthIncome = expenses.filter(e => e.type === 'income' && e.date.startsWith(month));
  const totalSpent = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const totalIncome = monthIncome.reduce((s, e) => s + e.amount, 0);

  // Savings = income - spent, or budget - spent if no income
  const totalBudget = MILESTONES.length > 0 ? getCategoryBudgetStatuses().reduce((s, x) => s + x.budget, 0) : 0;
  const savings = totalIncome > 0
    ? Math.max(0, totalIncome - totalSpent)
    : Math.max(0, totalBudget - totalSpent);

  const next = getNextMilestone(savings);

  // Check if we just crossed a milestone (only show celebration once)
  useMemo(() => {
    void refreshKey;
    for (const m of MILESTONES) {
      if (savings >= m.amount && !celebrated.has(m.amount)) {
        setShowCelebration({ amount: m.amount, emoji: m.emoji, reward: m.reward });
        setCelebrated(prev => new Set(prev).add(m.amount));
        break;
      }
    }
  }, [savings]);

  const content = (
    <div className="bg-white rounded-2xl border border-slate-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
            <Trophy size={16} className="text-[#0F172A]" />
          </div>
          <div>
            <h3 className="font-bold text-[#0F172A] text-sm">Savings Milestones</h3>
            <p className="text-[10px] text-slate-500">Save to unlock rewards up to ₹1 Lakh</p>
          </div>
        </div>
        {!inline && onClose && (
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X size={16}/>
          </button>
        )}
      </div>

      {/* Current savings */}
      <div className="bg-[#0F172A] text-white rounded-xl p-3 mb-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-white/60 font-bold">Saved this month</div>
            <div className="text-2xl font-extrabold tabular-nums">{formatCurrency(savings, settings.currency)}</div>
          </div>
          <div className="text-3xl">{next.emoji}</div>
        </div>
        {!next.achieved && (
          <div className="mt-2">
            <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full transition-all" style={{ width: `${Math.min(100, next.progress * 100)}%` }}/>
            </div>
            <div className="text-[10px] text-white/60 mt-1 flex justify-between">
              <span>Next: {next.reward}</span>
              <span>{Math.round(next.progress * 100)}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Milestones timeline */}
      <div className="relative">
        <div className="absolute left-3 top-0 bottom-0 w-px bg-slate-200"/>
        <div className="space-y-2">
          {MILESTONES.map((m, i) => {
            const achieved = savings >= m.amount;
            const isNext = !achieved && m.amount === next.amount;
            return (
              <div key={i} className="flex items-center gap-3 relative">
                <div className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center text-sm shrink-0 z-10",
                  achieved ? "bg-[#0F172A] text-white" :
                  isNext ? "bg-amber-400 text-white ring-4 ring-amber-100" :
                  "bg-slate-200 text-slate-500"
                )}>
                  {achieved ? '✓' : m.emoji}
                </div>
                <div className={cn("flex-1 flex items-center justify-between p-2 rounded-lg",
                  achieved ? "bg-slate-50" : isNext ? "bg-amber-50" : "")}>
                  <div>
                    <div className={cn("text-xs font-bold", achieved ? "text-[#0F172A]" : isNext ? "text-amber-900" : "text-slate-500")}>
                      {m.reward}
                    </div>
                    <div className="text-[10px] text-slate-500">At ₹{m.amount.toLocaleString('en-IN')}</div>
                  </div>
                  {achieved && <Trophy size={12} className="text-amber-500"/>}
                  {isNext && <Sparkles size={12} className="text-amber-500"/>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Celebration modal */}
      {showCelebration && (
        <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center anim-fade-in p-4" onClick={() => setShowCelebration(null)}>
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center anim-pop" onClick={e => e.stopPropagation()}>
            <div className="text-6xl mb-3 anim-pop">{showCelebration.emoji}</div>
            <div className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-1">Milestone reached!</div>
            <h2 className="text-2xl font-extrabold text-[#0F172A] mb-2">You saved {formatCurrency(showCelebration.amount, settings.currency)}!</h2>
            <p className="text-slate-600 mb-5">{showCelebration.reward}</p>
            <button onClick={() => setShowCelebration(null)} className="w-full py-3 rounded-xl bg-[#0F172A] text-white font-bold">
              🎉 Treat yourself!
            </button>
          </div>
        </div>
      )}
    </div>
  );

  if (inline) return content;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto anim-slide-up" onClick={e => e.stopPropagation()}>
        {content}
      </div>
    </div>
  );
}
