// Budget utility — central place for all budget calculations & alerts
import type { Expense, CategoryBudget } from '../types';
import { DEFAULT_CATEGORIES, getCategoryName } from '../types';

export function getCategoryBudgets(): CategoryBudget[] {
  try {
    return JSON.parse(localStorage.getItem('ruva_category_budgets') || '[]');
  } catch { return []; }
}

export function setCategoryBudget(categoryId: string, amount: number) {
  const list = getCategoryBudgets();
  const idx = list.findIndex(b => b.categoryId === categoryId);
  if (idx >= 0) list[idx] = { categoryId, amount, period: 'monthly' };
  else list.push({ categoryId, amount, period: 'monthly' });
  localStorage.setItem('ruva_category_budgets', JSON.stringify(list));
}

export function deleteCategoryBudget(categoryId: string) {
  const list = getCategoryBudgets().filter(b => b.categoryId !== categoryId);
  localStorage.setItem('ruva_category_budgets', JSON.stringify(list));
}

/** Total of all category budgets — used as the "monthly budget" */
export function getTotalCategoryBudget(): number {
  return getCategoryBudgets().reduce((s, b) => s + b.amount, 0);
}

export interface CategoryBudgetStatus {
  categoryId: string;
  category: any;
  budget: number;
  spent: number;
  remaining: number;
  percent: number;
  isOver: boolean;
  isWarning: boolean; // >= 80%
  overshotBy: number; // amount over budget (0 if not over)
  status: 'safe' | 'warning' | 'over';
}

export function getCategoryBudgetStatuses(): CategoryBudgetStatus[] {
  const budgets = getCategoryBudgets();
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const expenses = (() => {
    try { return JSON.parse(localStorage.getItem('ruva_expenses') || '[]') as Expense[]; }
    catch { return []; }
  })();
  return budgets.map(b => {
    const cat = DEFAULT_CATEGORIES.find(c => c.id === b.categoryId);
    const spent = expenses.filter(e => e.type === 'expense' && e.category === b.categoryId && e.date.startsWith(month)).reduce((s, e) => s + e.amount, 0);
    const remaining = Math.max(0, b.amount - spent);
    const percent = b.amount > 0 ? (spent / b.amount) * 100 : 0;
    const overshotBy = Math.max(0, spent - b.amount);
    const status: 'safe' | 'warning' | 'over' = overshotBy > 0 ? 'over' : percent >= 80 ? 'warning' : 'safe';
    return {
      categoryId: b.categoryId,
      category: cat,
      budget: b.amount,
      spent,
      remaining,
      percent,
      isOver: spent > b.amount,
      isWarning: percent >= 80,
      overshotBy,
      status,
    };
  }).sort((a, b) => {
    // Overshot first, then by percent
    if (a.isOver && !b.isOver) return -1;
    if (!a.isOver && b.isOver) return 1;
    return b.percent - a.percent;
  });
}

export interface OverCategory {
  categoryId: string;
  category: any;
  spent: number;
  budget: number;
  overBy: number;
  percent: number;
}

export function getOverBudgetCategories(_currencyCode?: string): OverCategory[] {
  return getCategoryBudgetStatuses().filter(s => s.isOver).map(s => ({
    categoryId: s.categoryId,
    category: s.category,
    spent: s.spent,
    budget: s.budget,
    overBy: s.overshotBy,
    percent: s.percent,
  }));
}

export function getCurrentMonthlySavings(): number {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const expenses = (() => {
    try { return JSON.parse(localStorage.getItem('ruva_expenses') || '[]') as Expense[]; }
    catch { return []; }
  })();
  const monthExpenses = expenses.filter(e => e.date.startsWith(month));
  const total = monthExpenses.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
  const income = monthExpenses.filter(e => e.type === 'income').reduce((s, e) => s + e.amount, 0);
  return Math.max(0, income - total);
}

/**
 * Pre-transaction check — returns alert if this expense will:
 * - approach the per-category budget (>= 80% but not yet over)
 * - cross the per-category budget
 * - cross the per-category budget when already over
 */
export interface BudgetAlert {
  level: 'info' | 'warning' | 'critical' | 'overshot';
  categoryName: string;
  budget: number;
  currentSpent: number;
  newSpent: number;
  remainingAfter: number;
  overshotBy: number;
  message: string;
}

export function checkBudgetForExpense(categoryId: string, amount: number): BudgetAlert | null {
  const budget = getCategoryBudgets().find(b => b.categoryId === categoryId);
  if (!budget) return null;
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const expenses = (() => {
    try { return JSON.parse(localStorage.getItem('ruva_expenses') || '[]') as Expense[]; }
    catch { return []; }
  })();
  const currentSpent = expenses.filter(e => e.type === 'expense' && e.category === categoryId && e.date.startsWith(month)).reduce((s, e) => s + e.amount, 0);
  const newSpent = currentSpent + amount;
  const remaining = budget.amount - currentSpent;
  const overshotBy = Math.max(0, newSpent - budget.amount);
  const cat = DEFAULT_CATEGORIES.find(c => c.id === categoryId);
  const name = cat ? getCategoryName(cat, 'en') : categoryId;

  // Case 1: Already over (warning about further overshoot)
  if (currentSpent > budget.amount) {
    return {
      level: 'overshot',
      categoryName: name,
      budget: budget.amount,
      currentSpent,
      newSpent,
      remainingAfter: -overshotBy,
      overshotBy: newSpent - budget.amount,
      message: `⚠️ You've already overshot your ${name} budget by ${budget.amount > 0 ? `₹${(currentSpent - budget.amount).toFixed(0)}` : ''}. This ₹${amount.toFixed(0)} will make it ₹${(newSpent - budget.amount).toFixed(0)} over. Are you sure?`,
    };
  }

  // Case 2: This entry will cross the budget
  if (newSpent > budget.amount) {
    return {
      level: 'critical',
      categoryName: name,
      budget: budget.amount,
      currentSpent,
      newSpent,
      remainingAfter: -overshotBy,
      overshotBy,
      message: `🚨 This ₹${amount.toFixed(0)} entry will EXCEED your ${name} monthly budget of ₹${budget.amount.toFixed(0)}. You'll be ₹${overshotBy.toFixed(0)} over. Save it or skip?`,
    };
  }

  // Case 3: This entry will leave <50 remaining (warning)
  if (newSpent >= budget.amount * 0.8 && remaining >= amount) {
    const newRemaining = budget.amount - newSpent;
    if (newRemaining <= 50) {
      return {
        level: 'warning',
        categoryName: name,
        budget: budget.amount,
        currentSpent,
        newSpent,
        remainingAfter: newRemaining,
        overshotBy: 0,
        message: `⚠️ Only ₹${newRemaining.toFixed(0)} will be left in your ${name} budget after this entry. Be careful — budget limit is ₹${budget.amount.toFixed(0)}.`,
      };
    }
  }

  return null;
}

export const MILESTONES = [
  { amount: 500,   emoji: '☕',  reward: 'Treat yourself to a fancy chai' },
  { amount: 1000,  emoji: '🍕',  reward: 'Pizza night is on you' },
  { amount: 2500,  emoji: '🎬',  reward: 'Movie tickets unlocked' },
  { amount: 5000,  emoji: '🛍️',  reward: 'Shopping spree, sort of' },
  { amount: 10000, emoji: '✈️',  reward: 'Mini trip ready' },
  { amount: 25000, emoji: '💎',  reward: 'Premium saver status' },
  { amount: 50000, emoji: '🏆',  reward: 'Legendary saver' },
  { amount: 100000, emoji: '👑', reward: '₹1 Lakh club — elite saver!' },
];

export function getNextMilestone(savings: number) {
  for (const m of MILESTONES) {
    if (savings < m.amount) {
      return { ...m, progress: savings / m.amount, achieved: false };
    }
  }
  const last = MILESTONES[MILESTONES.length - 1];
  return { ...last, progress: 1, achieved: true };
}

// helper used by BudgetCard
export function getCategoryInfo(categoryId: string) {
  return DEFAULT_CATEGORIES.find(c => c.id === categoryId);
}

export { getCategoryName };
