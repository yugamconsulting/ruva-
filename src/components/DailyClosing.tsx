import { useState, useMemo } from 'react';
import { X, Lock, TrendingUp, TrendingDown, Check, Calendar } from 'lucide-react';
import type { AppSettings, Expense } from '../types';
import { formatCurrency } from '../utils/currency';
import { cn } from '../utils/cn';

interface DailyClosingProps {
  settings: AppSettings;
  expenses: Expense[];
  onClose: () => void;
  onSaved: () => void;
}

interface DailyClose {
  id: string;
  date: string;
  totalIncome: number;
  totalExpense: number;
  netCash: number;
  transactionCount: number;
  closedAt: number;
}

const CLOSES_KEY = 'ruva_daily_closings';

function getCloses(): DailyClose[] {
  try { return JSON.parse(localStorage.getItem(CLOSES_KEY) || '[]'); }
  catch { return []; }
}

export function DailyClosing({ settings, expenses, onClose, onSaved }: DailyClosingProps) {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [closed, setClosed] = useState(false);

  const dayExpenses = useMemo(() => expenses.filter(e => e.date === date), [expenses, date]);
  const dayIncome = dayExpenses.filter(e => e.type === 'income');
  const dayExpense = dayExpenses.filter(e => e.type === 'expense');
  const totalIncome = dayIncome.reduce((s, e) => s + e.amount, 0);
  const totalExpense = dayExpense.reduce((s, e) => s + e.amount, 0);
  const netCash = totalIncome - totalExpense;
  const existingCloses = getCloses();
  const alreadyClosed = existingCloses.find(c => c.date === date);

  const byCategory: Record<string, number> = {};
  dayExpense.forEach(e => { byCategory[e.category] = (byCategory[e.category] || 0) + e.amount; });
  const topCategories = Object.entries(byCategory).sort(([, a], [, b]) => b - a).slice(0, 5);

  const handleClose = () => {
    if (alreadyClosed) {
      alert(`Day already closed at ${new Date(alreadyClosed.closedAt).toLocaleTimeString()}.`);
      return;
    }
    if (!confirm(`Close ${date}?\n\nIncome: ${formatCurrency(totalIncome, settings.currency)}\nExpenses: ${formatCurrency(totalExpense, settings.currency)}\nNet: ${formatCurrency(netCash, settings.currency)}\n\nThis marks today as closed in your records.`)) return;
    const close: DailyClose = {
      id: Date.now().toString(),
      date,
      totalIncome,
      totalExpense,
      netCash,
      transactionCount: dayExpenses.length,
      closedAt: Date.now(),
    };
    localStorage.setItem(CLOSES_KEY, JSON.stringify([...existingCloses, close]));
    setClosed(true);
    onSaved();
    setTimeout(() => onClose(), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
            <Lock size={18}/> Daily Closing
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full"><X size={20}/></button>
        </div>

        {closed ? (
          <div className="text-center py-8 anim-pop">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto mb-3 flex items-center justify-center">
              <Check size={32}/>
            </div>
            <h2 className="text-xl font-extrabold text-[#0F172A] mb-1">Day Closed!</h2>
            <p className="text-sm text-slate-500">Closing entry saved for {date}</p>
          </div>
        ) : (
          <>
            <div className="mb-3">
              <label className="text-xs font-semibold text-slate-500 block mb-1">Closing date</label>
              <div className="relative">
                <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                <input type="date" value={date} onChange={e => setDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 border-2 border-slate-200 rounded-xl text-sm focus:border-[#0F172A] focus:outline-none" />
              </div>
            </div>

            {alreadyClosed && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-3 text-xs text-amber-800">
                <strong>Already closed</strong> at {new Date(alreadyClosed.closedAt).toLocaleString()}. Net was {formatCurrency(alreadyClosed.netCash, settings.currency)}.
              </div>
            )}

            <div className="bg-[#0F172A] text-white rounded-2xl p-4 mb-3">
              <div className="text-[10px] uppercase tracking-wider opacity-70 mb-1">{date}</div>
              <div className={cn("text-3xl font-extrabold tabular-nums", netCash >= 0 ? "text-emerald-400" : "text-rose-400")}>
                {formatCurrency(netCash, settings.currency)}
              </div>
              <div className="text-[10px] opacity-70 mt-1">Net cash · {dayExpenses.length} transactions</div>
              <div className="grid grid-cols-2 gap-2 mt-3">
                <div className="bg-white/10 rounded-lg p-2">
                  <div className="text-[9px] opacity-70 flex items-center gap-1"><TrendingUp size={9}/> Income</div>
                  <div className="text-sm font-bold tabular-nums">{formatCurrency(totalIncome, settings.currency)}</div>
                </div>
                <div className="bg-white/10 rounded-lg p-2">
                  <div className="text-[9px] opacity-70 flex items-center gap-1"><TrendingDown size={9}/> Expenses</div>
                  <div className="text-sm font-bold tabular-nums">{formatCurrency(totalExpense, settings.currency)}</div>
                </div>
              </div>
            </div>

            {topCategories.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-2xl p-3 mb-3">
                <h4 className="font-bold text-sm text-[#0F172A] mb-2">Where the money went</h4>
                <div className="space-y-1.5">
                  {topCategories.map(([catId, amt]) => {
                    const pct = totalExpense > 0 ? (amt / totalExpense) * 100 : 0;
                    return (
                      <div key={catId}>
                        <div className="flex justify-between text-xs mb-0.5">
                          <span className="font-semibold text-slate-700">{catId}</span>
                          <span className="font-bold tabular-nums">{formatCurrency(amt, settings.currency)}</span>
                        </div>
                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-[#0F172A]" style={{ width: `${pct}%` }}/>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {dayExpenses.length === 0 ? (
              <div className="p-6 text-center text-slate-500 text-sm">
                No transactions on this day. Add some first.
              </div>
            ) : (
              <button onClick={handleClose}
                className="w-full py-3 rounded-xl bg-[#0F172A] text-white font-bold flex items-center justify-center gap-2">
                  <Lock size={16}/> Close this day
                </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
