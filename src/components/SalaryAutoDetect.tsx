import { useState } from 'react';
import { X, Briefcase, Check, Calendar } from 'lucide-react';
import type { Expense, RecurringExpense, AppSettings } from '../types';
import { formatCurrency } from '../utils/currency';
import { storage } from '../utils/storage';

interface SalaryAutoDetectProps {
  settings: AppSettings;
  expense: Expense;
  onClose: () => void;
  onCreated: (recurring: RecurringExpense) => void;
}

export function SalaryAutoDetect({ settings, expense, onClose, onCreated }: SalaryAutoDetectProps) {
  const [day, setDay] = useState(new Date(expense.date).getDate());
  const [autoCreate, setAutoCreate] = useState(true);

  const handleCreate = () => {
    const recurring: RecurringExpense = {
      id: 'r-salary-' + Date.now(),
      amount: expense.amount,
      description: expense.description || 'Monthly Salary',
      category: expense.category,
      paymentMethod: expense.paymentMethod,
      frequency: 'monthly',
      startDate: expense.date,
      active: autoCreate,
    };
    storage.addRecurring(recurring);
    onCreated(recurring);
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden anim-slide-up" onClick={e => e.stopPropagation()}>
        {/* Gradient header */}
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-5 text-center">
          <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur mx-auto mb-2 flex items-center justify-center">
            <Briefcase size={28}/>
          </div>
          <h2 className="text-lg font-extrabold">Looks like your salary!</h2>
          <p className="text-sm text-white/90 mt-1">
            {formatCurrency(expense.amount, settings.currency)} · {expense.description || 'Income entry'}
          </p>
        </div>

        <div className="p-5 space-y-3">
          <p className="text-sm text-slate-600">
            We noticed this is a large income entry. Would you like to set it as an <strong>auto-recurring monthly salary</strong> so it appears automatically each month?
          </p>

          <div>
            <label className="text-xs font-semibold text-slate-500 mb-1 block">Pay day (each month)</label>
            <div className="relative">
              <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
              <input type="number" min="1" max="31" value={day} onChange={e => setDay(Math.min(31, Math.max(1, parseInt(e.target.value) || 1)))}
                className="w-full pl-9 pr-3 py-2.5 border-2 border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none" />
            </div>
          </div>

          <label className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl cursor-pointer">
            <input type="checkbox" checked={autoCreate} onChange={e => setAutoCreate(e.target.checked)} className="w-4 h-4 accent-emerald-500" />
            <div className="flex-1">
              <div className="text-sm font-semibold">Auto-create expense each month</div>
              <div className="text-[10px] text-slate-500">A new entry will be added on day {day} every month</div>
            </div>
          </label>

          <div className="flex gap-2 pt-2">
            <button onClick={onClose} className="flex-1 py-3 rounded-xl border-2 border-slate-200 font-bold">
              Not salary
            </button>
            <button onClick={handleCreate} className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center gap-2">
              <Check size={16}/> Set as recurring
            </button>
          </div>
        </div>

        <button onClick={onClose} className="absolute top-3 right-3 p-2 text-white/80 hover:text-white">
          <X size={20}/>
        </button>
      </div>
    </div>
  );
}
