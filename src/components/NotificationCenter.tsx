import { useMemo, useState, useEffect } from 'react';
import { X, Bell, AlertTriangle, TrendingUp, Calendar, Users, Trash2 } from 'lucide-react';
import type { AppSettings, Expense, Loan, RecurringExpense, CustomerReminder, Customer, CreditTransaction } from '../types';
import { formatCurrency } from '../utils/currency';
import { getCategoryBudgetStatuses, getTotalCategoryBudget } from '../utils/budget';
import { cn } from '../utils/cn';

interface Notification {
  id: string;
  level: 'info' | 'warning' | 'critical' | 'success';
  icon: 'budget' | 'emi' | 'recurring' | 'reminder' | 'savings';
  title: string;
  message: string;
  actionLabel?: string;
  actionTab?: string;
  timestamp?: number;
  dismissed?: boolean;
}

interface NotificationCenterProps {
  settings: AppSettings;
  expenses: Expense[];
  loans: Loan[];
  recurring: RecurringExpense[];
  reminders: CustomerReminder[];
  customers: Customer[];
  creditTx: CreditTransaction[];
  refreshKey: number;
  onClose: () => void;
  onNav: (tab: string) => void;
  onShowOvershot: (categoryId: string, name: string, budget: number) => void;
}

const DISMISSED_KEY = 'ruva_notif_dismissed';

export function NotificationCenter({ settings, expenses, loans, recurring, reminders, customers, creditTx, refreshKey, onClose, onNav, onShowOvershot }: NotificationCenterProps) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<'all' | 'critical' | 'warnings'>('all');

  // Load dismissed from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(DISMISSED_KEY);
      if (stored) setDismissed(new Set(JSON.parse(stored)));
    } catch {}
  }, []);

  // Compute all notifications
  const notifications = useMemo(() => {
    const result: Notification[] = [];
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const monthStr = todayStr.slice(0, 7);
    void getTotalCategoryBudget(); // reserved for future total-based alerts

    // 1. Overshot budgets
    const overshot = getCategoryBudgetStatuses();
    overshot.filter(s => s.isOver).forEach(s => {
      const cat = s.category;
      result.push({
        id: `overshot-${s.categoryId}`,
        level: 'critical',
        icon: 'budget',
        title: `${cat?.icon || '⚠️'} ${s.categoryId} — Over budget`,
        message: `Spent ${formatCurrency(s.spent, settings.currency)} of ${formatCurrency(s.budget, settings.currency)} (over by ${formatCurrency(s.overshotBy, settings.currency)})`,
        actionLabel: 'View & fix',
        timestamp: Date.now(),
      });
    });

    // 2. Budgets at warning level (>= 80%)
    overshot.filter(s => !s.isOver && s.percent >= 80).forEach(s => {
      const cat = s.category;
      result.push({
        id: `warning-${s.categoryId}`,
        level: 'warning',
        icon: 'budget',
        title: `${cat?.icon || '⚠️'} ${s.categoryId} — Near limit`,
        message: `Used ${s.percent.toFixed(0)}% of monthly budget (${formatCurrency(s.spent, settings.currency)} of ${formatCurrency(s.budget, settings.currency)})`,
        actionLabel: 'View',
        timestamp: Date.now(),
      });
    });

    // 3. EMI due / overdue
    loans.forEach(loan => {
      if (!loan.startDate || !loan.emiAmount) return;
      const start = new Date(loan.startDate);
      const monthsElapsed = Math.max(0, (today.getFullYear() - start.getFullYear()) * 12 + (today.getMonth() - start.getMonth()));
      const paidCount = loan.paidEMIs?.length || 0;
      const isCurrentDue = monthsElapsed === paidCount;
      if (isCurrentDue) {
        const dueDate = new Date(today.getFullYear(), today.getMonth(), 1);
        const overdue = dueDate < today;
        result.push({
          id: `emi-${loan.id}-${monthsElapsed}`,
          level: overdue ? 'critical' : 'warning',
          icon: 'emi',
          title: `${loan.name} EMI ${overdue ? 'overdue' : 'due this month'}`,
          message: `${formatCurrency(loan.emiAmount, settings.currency)} · ${overdue ? 'Mark as paid now' : 'Due date approaching'}`,
          actionLabel: 'Open Loans',
          actionTab: 'loans',
          timestamp: Date.now(),
        });
      }
    });

    // 4. Recurring expenses due today
    recurring.filter(r => r.active).forEach(r => {
      // Simple heuristic: assume monthly on same day as start
      const start = new Date(r.startDate);
      const isSameDay = today.getDate() === start.getDate();
      if (isSameDay) {
        result.push({
          id: `recurring-${r.id}-${monthStr}`,
          level: 'info',
          icon: 'recurring',
          title: `Time to log: ${r.description}`,
          message: `${formatCurrency(r.amount, settings.currency)} · ${r.frequency} · due today`,
          actionLabel: 'Log now',
          actionTab: 'recurring',
          timestamp: Date.now(),
        });
      }
    });

    // 5. Overdue customer reminders
    reminders.filter(r => !r.sent && new Date(r.dueDate) < today).forEach(r => {
      const cust = customers.find(c => c.id === r.customerId);
      result.push({
        id: `reminder-${r.id}`,
        level: 'warning',
        icon: 'reminder',
        title: `Reminder overdue: ${cust?.name || 'Customer'}`,
        message: `${formatCurrency(r.amount, settings.currency)} · due ${r.dueDate}`,
        actionLabel: 'Open',
        actionTab: 'reminders',
        timestamp: Date.now(),
      });
    });

    // 6. Customer receivables (people owing you money)
    if (creditTx.length > 0) {
      const balances: Record<string, number> = {};
      creditTx.forEach(tx => {
        if (tx.type === 'credit') balances[tx.customerId] = (balances[tx.customerId] || 0) + tx.amount;
        else balances[tx.customerId] = (balances[tx.customerId] || 0) - tx.amount;
      });
      const topDebtor = Object.entries(balances).filter(([, b]) => b > 0).sort((a, b) => b[1] - a[1])[0];
      if (topDebtor && topDebtor[1] > 0) {
        const cust = customers.find(c => c.id === topDebtor[0]);
        result.push({
          id: 'top-debtor',
          level: 'info',
          icon: 'reminder',
          title: `Receivable: ${cust?.name || 'Customer'}`,
          message: `Owes you ${formatCurrency(topDebtor[1], settings.currency)}`,
          actionLabel: 'Open',
          actionTab: 'customers',
          timestamp: Date.now(),
        });
      }
    }

    return result.sort((a, b) => {
      const order: Record<string, number> = { critical: 0, warning: 1, success: 2, info: 3 };
      return order[a.level] - order[b.level];
    });
  }, [expenses, loans, recurring, reminders, customers, creditTx, settings, refreshKey]);

  const visible = notifications.filter(n => !dismissed.has(n.id) && (filter === 'all' || (filter === 'critical' && n.level === 'critical') || (filter === 'warnings' && (n.level === 'critical' || n.level === 'warning'))));
  const criticalCount = notifications.filter(n => n.level === 'critical' && !dismissed.has(n.id)).length;

  const handleDismiss = (id: string) => {
    const next = new Set(dismissed).add(id);
    setDismissed(next);
    localStorage.setItem(DISMISSED_KEY, JSON.stringify([...next]));
  };

  const handleDismissAll = () => {
    const next = new Set(notifications.map(n => n.id));
    setDismissed(next);
    localStorage.setItem(DISMISSED_KEY, JSON.stringify([...next]));
  };

  const handleAction = (n: Notification) => {
    if (n.icon === 'budget' && n.actionLabel === 'View & fix') {
      // Find the category ID and show overshot modal
      const notif = notifications.find(x => x.id === n.id);
      if (notif) {
        const catId = notif.id.replace('overshot-', '').replace('warning-', '');
        const overshot = getCategoryBudgetStatuses().find(s => s.categoryId === catId);
        if (overshot) {
          onShowOvershot(catId, overshot.category?.name || catId, overshot.budget);
          onClose();
        }
      }
    } else if (n.actionTab) {
      onNav(n.actionTab);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-start sm:justify-center sm:pt-12 anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl max-h-[85vh] flex flex-col anim-slide-up shadow-2xl" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#0F172A] text-white flex items-center justify-center relative">
              <Bell size={16}/>
              {criticalCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {criticalCount}
                </span>
              )}
            </div>
            <div>
              <h3 className="font-bold text-[#0F172A]">Notifications</h3>
              <p className="text-[10px] text-slate-500">
                {criticalCount > 0 ? `${criticalCount} critical` : 'All caught up'} · {notifications.length} total
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full"><X size={20}/></button>
        </div>

        {/* Filter */}
        <div className="px-4 pt-3 flex gap-2">
          {(['all', 'critical', 'warnings'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn("px-3 py-1 rounded-full text-xs font-semibold capitalize",
                filter === f ? "bg-[#0F172A] text-white" : "bg-slate-100 text-slate-600"
              )}>
              {f}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4">
          {visible.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-3">🎉</div>
              <div className="font-bold text-[#0F172A]">All clear!</div>
              <div className="text-xs text-slate-500 mt-1">No notifications match the filter.</div>
            </div>
          ) : (
            <div className="space-y-2">
              {visible.map(n => {
                const Icon = n.icon === 'budget' ? AlertTriangle : n.icon === 'emi' ? Calendar : n.icon === 'recurring' ? TrendingUp : n.icon === 'reminder' ? Users : Bell;
                const colors = {
                  critical: { bg: 'bg-rose-50', text: 'text-rose-700', icon: 'text-rose-600', border: 'border-rose-200' },
                  warning: { bg: 'bg-amber-50', text: 'text-amber-700', icon: 'text-amber-600', border: 'border-amber-200' },
                  info: { bg: 'bg-blue-50', text: 'text-blue-700', icon: 'text-blue-600', border: 'border-blue-200' },
                  success: { bg: 'bg-emerald-50', text: 'text-emerald-700', icon: 'text-emerald-600', border: 'border-emerald-200' },
                }[n.level];
                return (
                  <div key={n.id} className={cn("rounded-xl p-3 border", colors.bg, colors.border)}>
                    <div className="flex items-start gap-2">
                      <Icon size={16} className={cn("mt-0.5 shrink-0", colors.icon)}/>
                      <div className="flex-1 min-w-0">
                        <div className={cn("font-bold text-sm", colors.text)}>{n.title}</div>
                        <div className="text-xs text-slate-700 mt-0.5">{n.message}</div>
                        <div className="flex gap-2 mt-2">
                          {n.actionLabel && (
                            <button onClick={() => handleAction(n)}
                              className={cn("text-[10px] px-2 py-1 rounded font-semibold",
                                n.level === 'critical' ? "bg-rose-600 text-white" :
                                n.level === 'warning' ? "bg-amber-600 text-white" :
                                "bg-[#0F172A] text-white"
                              )}>
                              {n.actionLabel}
                            </button>
                          )}
                          <button onClick={() => handleDismiss(n.id)} className="text-[10px] px-2 py-1 rounded font-semibold text-slate-500 hover:bg-slate-200">
                            Dismiss
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="p-3 border-t border-slate-200">
            <button onClick={handleDismissAll} className="w-full py-2 text-xs text-slate-500 hover:text-slate-700 font-semibold flex items-center justify-center gap-1">
              <Trash2 size={12}/> Dismiss all
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
