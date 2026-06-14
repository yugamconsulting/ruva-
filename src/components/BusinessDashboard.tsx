import { useMemo } from 'react';
import { TrendingUp, TrendingDown, Users, Wallet, AlertTriangle, Receipt } from 'lucide-react';
import type { AppSettings, Customer, CreditTransaction, PettyCashEntry, Expense, CustomerReminder } from '../types';
import { formatCurrency } from '../utils/currency';
import { BudgetRing } from './BudgetRing';

interface BusinessDashboardProps {
  settings: AppSettings;
  customers: Customer[];
  creditTx: CreditTransaction[];
  pettyEntries: PettyCashEntry[];
  expenses: Expense[];
  reminders: CustomerReminder[];
  refreshKey: number;
  onAddClick: () => void;
  onSeeAll: () => void;
  onCustomers: () => void;
  onPetty: () => void;
}

export function BusinessDashboard({ settings, customers, creditTx, pettyEntries, expenses, reminders, refreshKey, onAddClick, onSeeAll, onCustomers, onPetty }: BusinessDashboardProps) {
  const customerBalances = useMemo(() => {
    void refreshKey;
    const balances: Record<string, number> = {};
    creditTx.forEach(tx => {
      if (tx.type === 'credit') balances[tx.customerId] = (balances[tx.customerId] || 0) + tx.amount;
      else balances[tx.customerId] = (balances[tx.customerId] || 0) - tx.amount;
    });
    return balances;
  }, [creditTx, refreshKey]);

  const totalReceivable = Object.values(customerBalances).reduce((s, b) => s + Math.max(0, b), 0);
  const totalAdvance = Object.values(customerBalances).reduce((s, b) => s + Math.max(0, -b), 0);
  const activeCustomers = Object.values(customerBalances).filter(b => b !== 0).length;

  const pettyBalance = pettyEntries.reduce((s, e) => s + (e.type === 'in' ? e.amount : -e.amount), 0) + (settings.openingCash || 0);

  const now = new Date();
  const month = now.toISOString().slice(0, 7);
  const monthExpenses = expenses.filter(e => e.date.startsWith(month) && e.type === 'expense');
  const monthIncome = expenses.filter(e => e.date.startsWith(month) && e.type === 'income');
  const monthExpenseTotal = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const monthIncomeTotal = monthIncome.reduce((s, e) => s + e.amount, 0);
  const net = monthIncomeTotal - monthExpenseTotal;

  const overdueReminders = reminders.filter(r => !r.sent && new Date(r.dueDate) < now);

  const topDebtors = useMemo(() => {
    return Object.entries(customerBalances)
      .filter(([, b]) => b > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, balance]) => ({ customer: customers.find(c => c.id === id), balance }));
  }, [customerBalances, customers]);

  return (
    <div className="space-y-4">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-extrabold">Business Dashboard</h1>
        <p className="text-sm text-slate-500">{now.toLocaleDateString(settings.language === 'en' ? 'en-IN' : settings.language, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      </div>

      {/* Net P&L hero card */}
      <div className={cn("p-5 rounded-3xl text-white shadow-xl", net >= 0 ? "bg-gradient-to-br from-violet-600 to-purple-700" : "bg-gradient-to-br from-rose-600 to-red-700")}>
        <div className="text-xs opacity-80 mb-1">Net this month</div>
        <div className="text-4xl font-extrabold">{formatCurrency(net, settings.currency)}</div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <div className="bg-white/15 backdrop-blur rounded-lg p-2">
            <div className="flex items-center gap-1 opacity-80"><TrendingUp size={12}/> Income</div>
            <div className="font-bold text-base mt-0.5">{formatCurrency(monthIncomeTotal, settings.currency)}</div>
          </div>
          <div className="bg-white/15 backdrop-blur rounded-lg p-2">
            <div className="flex items-center gap-1 opacity-80"><TrendingDown size={12}/> Expenses</div>
            <div className="font-bold text-base mt-0.5">{formatCurrency(monthExpenseTotal, settings.currency)}</div>
          </div>
        </div>
      </div>

      {/* Health ring */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-4">
        <BudgetRing
          percentage={totalReceivable > 0 ? Math.min(100, (totalReceivable / Math.max(totalReceivable, monthIncomeTotal)) * 100) : 0}
          size={80}
          strokeWidth={8}
          color="#8B5CF6"
          label={`${activeCustomers}`}
          sublabel="active"
        />
        <div className="flex-1">
          <div className="font-bold text-sm">Receivables health</div>
          <div className="text-xs text-slate-500 mt-0.5">Money owed to you by customers</div>
          <div className="mt-2 space-y-0.5 text-xs">
            <div className="flex justify-between"><span className="text-slate-500">Total receivable:</span><span className="font-bold">{formatCurrency(totalReceivable, settings.currency)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Total advance:</span><span className="font-bold">{formatCurrency(totalAdvance, settings.currency)}</span></div>
          </div>
        </div>
      </div>

      {/* Quick action cards */}
      <div className="grid grid-cols-2 gap-3">
        <button onClick={onCustomers} className="p-4 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 text-white text-left">
          <Users className="mb-2" size={20}/>
          <div className="font-bold text-sm">Customers</div>
          <div className="text-[10px] opacity-80 mt-0.5">{activeCustomers} active</div>
        </button>
        <button onClick={onPetty} className="p-4 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white text-left">
          <Wallet className="mb-2" size={20}/>
          <div className="font-bold text-sm">Petty Cash</div>
          <div className="text-[10px] opacity-80 mt-0.5">{formatCurrency(pettyBalance, settings.currency)}</div>
        </button>
      </div>

      {/* Overdue reminders */}
      {overdueReminders.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={16} className="text-rose-600"/>
            <span className="font-bold text-rose-900 text-sm">{overdueReminders.length} overdue reminder{overdueReminders.length !== 1 ? 's' : ''}</span>
          </div>
          {overdueReminders.slice(0, 3).map(r => {
            const cust = customers.find(c => c.id === r.customerId);
            return (
              <div key={r.id} className="text-xs text-rose-800 flex justify-between py-0.5">
                <span>{cust?.name || 'Unknown'}</span>
                <span className="font-bold">{formatCurrency(r.amount, settings.currency)}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Top debtors */}
      {topDebtors.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-sm">Top debtors</h3>
            <button onClick={onCustomers} className="text-xs font-semibold text-violet-600">See all →</button>
          </div>
          <div className="space-y-1.5">
            {topDebtors.map((d, i) => d.customer && (
              <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-rose-50">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-rose-200 text-rose-700 font-bold text-xs flex items-center justify-center">
                    {d.customer.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{d.customer.name}</div>
                    {d.customer.phone && <div className="text-[10px] text-slate-500">📞 {d.customer.phone}</div>}
                  </div>
                </div>
                <div className="font-bold text-rose-600 text-sm">{formatCurrency(d.balance, settings.currency)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick expense add */}
      {expenses.length === 0 ? (
        <button onClick={onAddClick} className="w-full p-6 border-2 border-dashed border-violet-300 rounded-2xl flex flex-col items-center gap-2">
          <div className="w-12 h-12 rounded-full bg-violet-500 text-white flex items-center justify-center">
            <Receipt size={24}/>
          </div>
          <div className="font-bold">Add your first transaction</div>
          <div className="text-xs text-slate-500">Track income, expenses, and everything in between</div>
        </button>
      ) : (
        <button onClick={onSeeAll} className="w-full p-3 bg-white border border-slate-200 rounded-xl font-semibold text-sm text-slate-700">
          See all transactions →
        </button>
      )}
    </div>
  );
}

function cn(...args: any[]) { return args.filter(Boolean).join(' '); }
