import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import type { AppSettings, Expense } from '../types';
import { DEFAULT_CATEGORIES, getCategoryName } from '../types';
import { formatCurrency } from '../utils/currency';
import { generateMonthGrid, getMonthYear, isToday, formatDateISO } from '../utils/calendar';
import { cn } from '../utils/cn';

interface CalendarViewProps {
  settings: AppSettings;
  expenses: Expense[];
  onAddClick: (date: string) => void;
  onExpenseClick?: (expense: Expense) => void;
}

export function CalendarView({ settings, expenses, onAddClick, onExpenseClick }: CalendarViewProps) {
  const [monthDate, setMonthDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(formatDateISO(new Date()));

  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const grid = useMemo(() => generateMonthGrid(year, month), [year, month]);

  const expensesByDate: Record<string, Expense[]> = useMemo(() => {
    const map: Record<string, Expense[]> = {};
    expenses.forEach(e => {
      if (e.type === 'expense' && e.date.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`)) {
        if (!map[e.date]) map[e.date] = [];
        map[e.date].push(e);
      }
    });
    return map;
  }, [expenses, year, month]);

  const monthlyTotal = Object.values(expensesByDate).reduce((s, list) => s + list.reduce((ss, e) => ss + e.amount, 0), 0);
  const todayStr = formatDateISO(new Date());
  const dayExpenses = expensesByDate[selectedDate] || [];
  const dayTotal = dayExpenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <CalendarIcon size={24}/> Calendar
        </h1>
      </div>

      <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white p-4 rounded-2xl">
        <div className="text-xs opacity-80">This month</div>
        <div className="text-2xl font-extrabold mt-1">{formatCurrency(monthlyTotal, settings.currency)}</div>
        <div className="text-[10px] opacity-80 mt-0.5">{Object.values(expensesByDate).flat().length} transactions</div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <button onClick={() => setMonthDate(new Date(year, month - 1, 1))} className="p-2 rounded-full hover:bg-slate-100">
            <ChevronLeft size={20}/>
          </button>
          <div className="font-bold">{getMonthYear(year, month, settings.language)}</div>
          <button onClick={() => setMonthDate(new Date(year, month + 1, 1))} className="p-2 rounded-full hover:bg-slate-100">
            <ChevronRight size={20}/>
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-1">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <div key={i} className="text-center text-[10px] font-bold text-slate-400">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {grid.map((d, i) => {
            if (d === null) return <div key={i}/>;
            const dStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const dayList = expensesByDate[dStr] || [];
            const daySum = dayList.reduce((s, e) => s + e.amount, 0);
            const isCurrentDay = dStr === todayStr;
            const isSelected = dStr === selectedDate;
            return (
              <button
                key={i}
                onClick={() => setSelectedDate(dStr)}
                className={cn(
                  "aspect-square rounded-lg flex flex-col items-center justify-center text-xs relative transition-all",
                  isSelected && "ring-2 ring-emerald-500",
                  isCurrentDay && !isSelected && "bg-slate-900 text-white font-bold",
                  !isCurrentDay && daySum > 0 && "bg-emerald-100 text-emerald-900 font-semibold",
                  !isCurrentDay && daySum === 0 && "hover:bg-slate-100"
                )}
              >
                {d}
                {daySum > 0 && !isCurrentDay && (
                  <div className="text-[8px] font-bold leading-none mt-0.5">
                    {formatCurrency(daySum, settings.currency, true)}
                  </div>
                )}
                {dayList.length > 1 && !isCurrentDay && (
                  <div className="absolute top-0.5 right-0.5 w-1 h-1 rounded-full bg-emerald-500"/>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected day detail */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="flex items-center justify-between mb-2">
          <div>
            <div className="text-xs text-slate-500">{isToday(new Date(selectedDate)) ? 'Today' : new Date(selectedDate).toLocaleDateString(settings.language === 'en' ? 'en-IN' : settings.language, { weekday: 'long', day: 'numeric', month: 'short' })}</div>
            <div className="text-lg font-extrabold">{formatCurrency(dayTotal, settings.currency)}</div>
          </div>
          <button onClick={() => onAddClick(selectedDate)} className="bg-slate-900 text-white text-xs font-bold rounded-full px-3 py-1.5">
            + Add
          </button>
        </div>
        {dayExpenses.length === 0 ? (
          <div className="text-center text-slate-400 text-sm py-4">No expenses on this day</div>
        ) : (
          <div className="space-y-1.5">
            {dayExpenses.map(e => {
              const cat = DEFAULT_CATEGORIES.find(c => c.id === e.category);
              return (
                <div
                  key={e.id}
                  onClick={() => onExpenseClick?.(e)}
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
                    style={{ backgroundColor: (cat?.color || '#94a3b8') + '20' }}>
                    {cat?.icon || '📦'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">{e.description || cat?.name}</div>
                    <div className="text-[10px] text-slate-500">{cat ? getCategoryName(cat, settings.language) : ''} · {PAYMENT_ICON(e.paymentMethod)}</div>
                  </div>
                  <div className="font-bold text-sm">{formatCurrency(e.amount, settings.currency)}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function PAYMENT_ICON(method: string): string {
  const icons: Record<string, string> = { cash: '💵', upi: '📱', card: '💳', other: '📦' };
  return icons[method] || '📦';
}
