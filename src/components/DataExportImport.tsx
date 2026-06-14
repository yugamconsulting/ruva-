import { useRef, useState } from 'react';
import { Upload, FileText, Database, ChevronRight, X } from 'lucide-react';
import type { AppSettings, Expense, Customer, CreditTransaction, PettyCashEntry, Loan, CategoryBudget, RecurringExpense, Cheque, InventoryItem } from '../types';
import { exportCSV, exportJSON, importJSON } from '../utils/export';
import { cn } from '../utils/cn';

interface DataExportImportProps {
  settings: AppSettings;
  expenses: Expense[];
  customers: Customer[];
  creditTx: CreditTransaction[];
  petty: PettyCashEntry[];
  loans: Loan[];
  budgets: CategoryBudget[];
  recurring: RecurringExpense[];
  cheques: Cheque[];
  inventory: InventoryItem[];
  onImport: () => void;
  onClose: () => void;
}

export function DataExportImport({ settings, expenses, customers, creditTx, petty, loans, budgets, recurring, cheques, inventory, onImport, onClose }: DataExportImportProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ ok: boolean; msg: string } | null>(null);

  const doExportCSV = () => exportCSV(expenses);
  const doExportJSON = () => {
    exportJSON({ expenses, settings, customers, creditTx, petty, loans, budgets, recurring, cheques, inventory });
  };

  const doImport = async (file: File) => {
    setImporting(true);
    try {
      const data = await importJSON(file);
      // Apply data
      if (Array.isArray(data.expenses)) {
        try { localStorage.setItem('ruva_expenses', JSON.stringify(data.expenses)); } catch {}
      }
      if (Array.isArray(data.customers)) {
        try { localStorage.setItem('ruva_customers', JSON.stringify(data.customers)); } catch {}
      }
      if (Array.isArray(data.creditTx)) {
        try { localStorage.setItem('ruva_credit_transactions', JSON.stringify(data.creditTx)); } catch {}
      }
      if (Array.isArray(data.petty)) {
        try { localStorage.setItem('ruva_petty_cash', JSON.stringify(data.petty)); } catch {}
      }
      if (Array.isArray(data.loans)) {
        try { localStorage.setItem('ruva_loans', JSON.stringify(data.loans)); } catch {}
      }
      if (Array.isArray(data.budgets)) {
        try { localStorage.setItem('ruva_category_budgets', JSON.stringify(data.budgets)); } catch {}
      }
      if (Array.isArray(data.recurring)) {
        try { localStorage.setItem('ruva_recurring', JSON.stringify(data.recurring)); } catch {}
      }
      if (Array.isArray(data.cheques)) {
        try { localStorage.setItem('ruva_cheques', JSON.stringify(data.cheques)); } catch {}
      }
      if (Array.isArray(data.inventory)) {
        try { localStorage.setItem('ruva_inventory', JSON.stringify(data.inventory)); } catch {}
      }
      if (data.settings) {
        try { localStorage.setItem('ruva_settings', JSON.stringify(data.settings)); } catch {}
      }
      setImportResult({ ok: true, msg: 'Imported successfully. Reloading…' });
      setTimeout(() => { onImport(); onClose(); }, 800);
    } catch (e: any) {
      setImportResult({ ok: false, msg: e?.message || 'Failed to import file' });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-[#0F172A]">Backup & Restore</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full"><X size={20}/></button>
        </div>

        <p className="text-xs text-slate-500 mb-4">Export your data as a backup, or restore from a previous backup file.</p>

        <div className="space-y-2">
          <ActionRow
            icon={<FileText size={18}/>}
            title="Export CSV (expenses)"
            desc="Spreadsheet-friendly expense list"
            onClick={doExportCSV}
            disabled={expenses.length === 0}
          />
          <ActionRow
            icon={<Database size={18}/>}
            title="Export full backup (.json)"
            desc={`All data: ${expenses.length} expenses, ${customers.length} customers, ${loans.length} loans, etc.`}
            onClick={doExportJSON}
          />
          <ActionRow
            icon={<Upload size={18}/>}
            title="Import backup (.json)"
            desc="Restore from a previous RUVA backup"
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) doImport(f); }}
          />
        </div>

        {importResult && (
          <div className={cn(
            "mt-3 p-3 rounded-xl text-sm",
            importResult.ok ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-rose-50 text-rose-800 border border-rose-200"
          )}>
            {importResult.msg}
          </div>
        )}

        {importing && (
          <div className="mt-3 text-center text-sm text-slate-500">Importing…</div>
        )}
      </div>
    </div>
  );
}

function ActionRow({ icon, title, desc, onClick, disabled }: { icon: React.ReactNode; title: string; desc: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "w-full p-3 rounded-xl border border-slate-200 bg-white flex items-center gap-3 text-left transition-all",
        disabled ? "opacity-50 cursor-not-allowed" : "hover:border-[#0F172A] hover:shadow-sm"
      )}
    >
      <div className="w-10 h-10 rounded-lg bg-slate-100 text-[#0F172A] flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-sm text-[#0F172A]">{title}</div>
        <div className="text-[10px] text-slate-500">{desc}</div>
      </div>
      <ChevronRight size={16} className="text-slate-400"/>
    </button>
  );
}
