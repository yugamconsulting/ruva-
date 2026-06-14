// Export utilities — CSV, JSON backup/restore
import type { Expense, AppSettings, Customer, CreditTransaction, PettyCashEntry, Loan, CategoryBudget, RecurringExpense, Cheque, InventoryItem } from '../types';
import { DEFAULT_CATEGORIES } from '../types';

function escapeCsv(val: string | number): string {
  return `"${String(val).replace(/"/g, '""')}"`;
}

export function exportCSV(expenses: Expense[]): void {
  const header = ['Date', 'Description', 'Category', 'Amount', 'Type', 'Payment Method', 'Note'];
  const rows = expenses.map(e => {
    const cat = DEFAULT_CATEGORIES.find(c => c.id === e.category);
    return [
      e.date,
      e.description,
      cat?.name || e.category,
      e.amount.toString(),
      e.type,
      e.paymentMethod,
      e.note || '',
    ];
  });
  const csv = '\uFEFF' + [header, ...rows].map(r => r.map(escapeCsv).join(',')).join('\n');
  downloadFile(csv, `ruva-expenses-${new Date().toISOString().split('T')[0]}.csv`, 'text/csv;charset=utf-8');
}

export function exportJSON(data: {
  expenses: Expense[];
  settings: AppSettings;
  customers: Customer[];
  creditTx: CreditTransaction[];
  petty: PettyCashEntry[];
  loans: Loan[];
  budgets: CategoryBudget[];
  recurring: RecurringExpense[];
  cheques: Cheque[];
  inventory: InventoryItem[];
}): void {
  const json = JSON.stringify(data, null, 2);
  downloadFile(json, `ruva-backup-${new Date().toISOString().split('T')[0]}.json`, 'application/json');
}

export function importJSON(file: File): Promise<any> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        resolve(data);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
