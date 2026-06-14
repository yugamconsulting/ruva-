import type {
  Expense,
  AppSettings,
  Customer,
  CreditTransaction,
  PettyCashEntry,
  Loan,
  CategoryBudget,
  RecurringExpense,
  Cheque,
  InventoryItem,
  CustomerReminder,
  Receipt,
} from '../types';

const KEYS = {
  EXPENSES: 'ruva_expenses',
  SETTINGS: 'ruva_settings',
  CUSTOMERS: 'ruva_customers',
  CREDIT_TX: 'ruva_credit_transactions',
  PETTY: 'ruva_petty_cash',
  LOANS: 'ruva_loans',
  BUDGETS: 'ruva_category_budgets',
  RECURRING: 'ruva_recurring',
  CHEQUES: 'ruva_cheques',
  INVENTORY: 'ruva_inventory',
  REMINDERS: 'ruva_reminders',
  RECEIPTS: 'ruva_receipts',
  LANDING_SEEN: 'ruva_landing_seen',
  ONBOARDING: 'ruva_onboarding_complete',
};

function get<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    if (!v) return fallback;
    return JSON.parse(v) as T;
  } catch {
    return fallback;
  }
}

function set<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export const storage = {
  getExpenses(): Expense[] { return get<Expense[]>(KEYS.EXPENSES, []); },
  saveExpenses(expenses: Expense[]) { set(KEYS.EXPENSES, expenses); },
  addExpense(expense: Expense) {
    const list = this.getExpenses();
    list.push(expense);
    this.saveExpenses(list);
  },
  deleteExpense(id: string) {
    const list = this.getExpenses().filter(e => e.id !== id);
    this.saveExpenses(list);
  },
  updateExpense(expense: Expense) {
    const list = this.getExpenses().map(e => e.id === expense.id ? expense : e);
    this.saveExpenses(list);
  },

  getSettings(): AppSettings {
    return get<AppSettings>(KEYS.SETTINGS, {
      language: 'en',
      currency: 'INR',
      theme: 'light',
      showAds: false,
      userName: '',
      appMode: 'personal',
    });
  },
  saveSettings(s: AppSettings) { set(KEYS.SETTINGS, s); },

  getCustomers(): Customer[] { return get<Customer[]>(KEYS.CUSTOMERS, []); },
  saveCustomers(c: Customer[]) { set(KEYS.CUSTOMERS, c); },

  getCreditTx(): CreditTransaction[] { return get<CreditTransaction[]>(KEYS.CREDIT_TX, []); },
  saveCreditTx(t: CreditTransaction[]) { set(KEYS.CREDIT_TX, t); },

  getPetty(): PettyCashEntry[] { return get<PettyCashEntry[]>(KEYS.PETTY, []); },
  savePetty(p: PettyCashEntry[]) { set(KEYS.PETTY, p); },

  getLoans(): Loan[] { return get<Loan[]>(KEYS.LOANS, []); },
  saveLoans(l: Loan[]) { set(KEYS.LOANS, l); },

  getCategoryBudgets(): CategoryBudget[] { return get<CategoryBudget[]>(KEYS.BUDGETS, []); },
  saveCategoryBudgets(b: CategoryBudget[]) { set(KEYS.BUDGETS, b); },

  getRecurring(): RecurringExpense[] { return get<RecurringExpense[]>(KEYS.RECURRING, []); },
  saveRecurring(r: RecurringExpense[]) { set(KEYS.RECURRING, r); },
  addRecurring(r: RecurringExpense) {
    const list = this.getRecurring();
    list.push(r);
    this.saveRecurring(list);
  },
  updateRecurring(r: RecurringExpense) {
    const list = this.getRecurring().map(x => x.id === r.id ? r : x);
    this.saveRecurring(list);
  },
  deleteRecurring(id: string) {
    const list = this.getRecurring().filter(r => r.id !== id);
    this.saveRecurring(list);
  },
  toggleRecurringActive(id: string) {
    const list = this.getRecurring().map(r => r.id === id ? { ...r, active: !r.active } : r);
    this.saveRecurring(list);
  },

  getCheques(): Cheque[] { return get<Cheque[]>(KEYS.CHEQUES, []); },
  saveCheques(c: Cheque[]) { set(KEYS.CHEQUES, c); },

  getInventory(): InventoryItem[] { return get<InventoryItem[]>(KEYS.INVENTORY, []); },
  saveInventory(i: InventoryItem[]) { set(KEYS.INVENTORY, i); },

  getReminders(): CustomerReminder[] { return get<CustomerReminder[]>(KEYS.REMINDERS, []); },
  saveReminders(r: CustomerReminder[]) { set(KEYS.REMINDERS, r); },

  getReceipts(): Receipt[] { return get<Receipt[]>(KEYS.RECEIPTS, []); },
  saveReceipts(r: Receipt[]) { set(KEYS.RECEIPTS, r); },
  addReceipt(r: Receipt) {
    const list = this.getReceipts();
    list.push(r);
    this.saveReceipts(list);
  },
  getReceiptForExpense(expenseId: string): Receipt | undefined {
    return this.getReceipts().find(r => r.expenseId === expenseId);
  },

  isLandingSeen(): boolean { return get<boolean>(KEYS.LANDING_SEEN, false); },
  setLandingSeen() { set(KEYS.LANDING_SEEN, true); },

  isOnboardingComplete(): boolean { return get<boolean>(KEYS.ONBOARDING, false); },
  setOnboardingComplete() { set(KEYS.ONBOARDING, true); },

  reset() {
    Object.values(KEYS).forEach(k => localStorage.removeItem(k));
  },
};

export function getDailySummary(date: Date, expenses: Expense[]) {
  const dStr = date.toISOString().split('T')[0];
  const dayExpenses = expenses.filter(e => e.date === dStr);
  const expenses_only = dayExpenses.filter(e => e.type === 'expense');
  const income = dayExpenses.filter(e => e.type === 'income');
  const total = expenses_only.reduce((s, e) => s + e.amount, 0);
  const incomeTotal = income.reduce((s, e) => s + e.amount, 0);
  const byCategory: Record<string, number> = {};
  expenses_only.forEach(e => {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
  });
  return {
    date: dStr,
    total,
    income: incomeTotal,
    net: incomeTotal - total,
    count: dayExpenses.length,
    byCategory,
  };
}

export function getCurrentMonthSummary(expenses: Expense[]) {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthExpenses = expenses.filter(e => e.date.startsWith(month));
  const expensesOnly = monthExpenses.filter(e => e.type === 'expense');
  const income = monthExpenses.filter(e => e.type === 'income');
  const total = expensesOnly.reduce((s, e) => s + e.amount, 0);
  const incomeTotal = income.reduce((s, e) => s + e.amount, 0);
  const byCategory: Record<string, number> = {};
  const byPaymentMethod: Record<string, number> = {};
  expensesOnly.forEach(e => {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
    byPaymentMethod[e.paymentMethod] = (byPaymentMethod[e.paymentMethod] || 0) + e.amount;
  });
  const today = new Date();
  const dayOfMonth = today.getDate();
  return {
    month,
    total,
    income: incomeTotal,
    net: incomeTotal - total,
    count: monthExpenses.length,
    dailyAverage: dayOfMonth > 0 ? total / dayOfMonth : 0,
    byCategory,
    byPaymentMethod,
  };
}

export function applyTheme(theme: 'light' | 'dark') {
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

export function applyDirectionToRoot(language: string) {
  const rtl = ['ar', 'ur', 'he', 'fa'].includes(language);
  document.documentElement.dir = rtl ? 'rtl' : 'ltr';
}
