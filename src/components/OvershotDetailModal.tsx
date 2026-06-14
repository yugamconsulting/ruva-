import { useMemo } from 'react';
import { X, AlertTriangle, Trash2 } from 'lucide-react';
import type { AppSettings, Expense, Language } from '../types';
import { DEFAULT_CATEGORIES, getCategoryName } from '../types';
import { formatCurrency } from '../utils/currency';
import { storage } from '../utils/storage';

interface OvershotDetailModalProps {
  settings: AppSettings;
  categoryId: string;
  categoryName: string;
  expenses: Expense[];
  budget: number;
  onClose: () => void;
  onDeleted: () => void;
}

export function OvershotDetailModal({ settings, categoryId, categoryName, expenses, budget, onClose, onDeleted }: OvershotDetailModalProps) {
  const lang: Language = settings.language;
  const cat = DEFAULT_CATEGORIES.find(c => c.id === categoryId);
  const monthExpenses = useMemo(() => {
    const month = new Date().toISOString().slice(0, 7);
    return expenses.filter(e => e.type === 'expense' && e.category === categoryId && e.date.startsWith(month));
  }, [expenses, categoryId]);

  const total = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const overBy = total - budget;

  const handleDelete = (id: string) => {
    if (!confirm('Delete this entry?')) return;
    storage.deleteExpense(id);
    onDeleted();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-rose-900 flex items-center gap-2">
            <AlertTriangle size={18} className="text-rose-600"/>
            {categoryName} — Overspent
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full"><X size={20}/></button>
        </div>

        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3 mb-3 text-center">
          <div className="text-[10px] text-rose-700 uppercase font-bold tracking-wider">Over budget by</div>
          <div className="text-2xl font-extrabold text-rose-900 tabular-nums">{formatCurrency(overBy, settings.currency)}</div>
          <div className="text-[10px] text-rose-700 mt-1">
            Spent {formatCurrency(total, settings.currency)} of {formatCurrency(budget, settings.currency)}
          </div>
        </div>

        <p className="text-xs text-slate-500 mb-2">Tap an entry to delete (only the over-budget entries are shown):</p>

        <div className="space-y-1.5">
          {monthExpenses.map(e => (
            <div key={e.id} className="bg-white border border-slate-200 rounded-xl p-2.5 flex items-center gap-2">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center text-base shrink-0"
                style={{ backgroundColor: (cat?.color || '#94a3b8') + '25' }}
              >
                {cat?.icon || '📦'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold truncate">{e.description || (cat ? getCategoryName(cat, lang) : e.category)}</div>
                <div className="text-[10px] text-slate-500">{e.date} · {e.paymentMethod.toUpperCase()}</div>
              </div>
              <div className="text-sm font-bold tabular-nums shrink-0">{formatCurrency(e.amount, settings.currency)}</div>
              <button onClick={() => handleDelete(e.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded shrink-0">
                <Trash2 size={14}/>
              </button>
            </div>
          ))}
        </div>

        <button onClick={onClose} className="w-full mt-4 py-3 rounded-xl bg-[#0F172A] text-white font-bold">
          Close
        </button>
      </div>
    </div>
  );
}
