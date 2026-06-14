import { useState, useEffect } from 'react';
import { X, Camera, Sparkles, Check } from 'lucide-react';
import type { AppSettings, Expense, PaymentMethod, Language } from '../types';
import { DEFAULT_CATEGORIES, getCategoryName, PAYMENT_METHODS, CATEGORY_KEYWORDS } from '../types';
import { cn } from '../utils/cn';
import { formatCurrency } from '../utils/currency';
import { parseExpenseText } from '../utils/parser';
import { ReceiptCapture } from './ReceiptCapture';
import { BudgetAlertModal } from './BudgetAlertModal';
import { checkBudgetForExpense, type BudgetAlert } from '../utils/budget';
import { VoiceInputButton } from './VoiceInputButton';
import { Mic } from 'lucide-react';

interface QuickAddExpenseProps {
  settings: AppSettings;
  expense: Expense | null;
  prefillDate?: string;
  onClose: () => void;
  onSave: (e: Expense) => void;
}

export function QuickAddExpense({ settings, expense, prefillDate, onClose, onSave }: QuickAddExpenseProps) {
  const [type, setType] = useState<'expense' | 'income'>(expense?.type || 'expense');
  const [amount, setAmount] = useState(expense?.amount.toString() || '');
  const [description, setDescription] = useState(expense?.description || '');
  const [category, setCategory] = useState(expense?.category || 'food');
  const [payment, setPayment] = useState<PaymentMethod>(expense?.paymentMethod || 'upi');
  const [date, setDate] = useState(expense?.date || prefillDate || new Date().toISOString().split('T')[0]);
  const [showReceipt, setShowReceipt] = useState(false);
  const [hasReceipt, setHasReceipt] = useState(!!expense && !!localStorage.getItem('ruva_receipts')?.includes(expense.id));
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [suggestedCategory, setSuggestedCategory] = useState<string | null>(null);
  const [budgetAlert, setBudgetAlert] = useState<BudgetAlert | null>(null);

  const lang: Language = settings.language;
  const isDark = settings.theme === 'dark';

  // Smart parser
  useEffect(() => {
    if (description && !expense && type === 'expense') {
      const lower = description.toLowerCase();
      let detected: string | null = null;
      for (const [catId, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        if (keywords.some(k => lower.includes(k.toLowerCase()))) {
          detected = catId;
          break;
        }
      }
      if (detected && detected !== category) {
        setSuggestedCategory(detected);
        setShowSuggestion(true);
      }
    }
  }, [description, expense, type, category]);

  // Auto-detect (silent) if no expense being edited
  useEffect(() => {
    if (description && !expense) {
      const lower = description.toLowerCase();
      for (const [catId, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        if (keywords.some(k => lower.includes(k.toLowerCase()))) {
          setCategory(catId);
          break;
        }
      }
    }
  }, [description, expense]);

  // Parse amount from text on initial input
  useEffect(() => {
    if (description && !amount && !expense) {
      const parsed = parseExpenseText(description);
      if (parsed.amount > 0) {
        setAmount(parsed.amount.toString());
      }
    }
  }, [description, amount, expense]);

  const performSave = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return;
    const exp: Expense = {
      id: expense?.id || Date.now().toString() + Math.random().toString(36).slice(2, 7),
      amount: amt,
      description: description.trim(),
      category,
      date,
      timestamp: expense?.timestamp || Date.now(),
      paymentMethod: payment,
      type,
    };
    onSave(exp);
  };

  const handleSave = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return;
    if (!expense && type === 'expense') {
      const alert = checkBudgetForExpense(category, amt);
      if (alert) {
        setBudgetAlert(alert);
        return;
      }
    }
    performSave();
  };

  const acceptSuggestion = () => {
    if (suggestedCategory) {
      setCategory(suggestedCategory);
    }
    setShowSuggestion(false);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
        <div className={cn("w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto", isDark ? "bg-slate-900" : "bg-white")} onClick={e => e.stopPropagation()}>
          <div className="p-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-inherit z-10">
            <h2 className="text-lg font-extrabold">{expense ? 'Edit' : 'Add'} {type === 'expense' ? 'Expense' : 'Income'}</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100"><X size={20}/></button>
          </div>

          <div className="p-4 space-y-4">
            {/* Type toggle */}
            <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button onClick={() => setType('expense')} className={cn("py-2 rounded-lg font-bold text-sm", type === 'expense' ? "bg-white dark:bg-slate-700 shadow" : "text-slate-500")}>
                Expense
              </button>
              <button onClick={() => setType('income')} className={cn("py-2 rounded-lg font-bold text-sm", type === 'income' ? "bg-white dark:bg-slate-700 shadow" : "text-slate-500")}>
                Income
              </button>
            </div>

            {/* Smart suggestion */}
            {showSuggestion && suggestedCategory && (
              <div className="bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-200 rounded-xl p-3 flex items-center gap-2 anim-slide-up">
                <Sparkles size={16} className="text-violet-600 shrink-0"/>
                <div className="flex-1 text-xs">
                  <span className="font-semibold text-violet-900">Smart match: </span>
                  <span className="text-slate-700">
                    {(() => {
                      const c = DEFAULT_CATEGORIES.find(c => c.id === suggestedCategory);
                      return c ? `${c.icon} ${getCategoryName(c, lang)}` : suggestedCategory;
                    })()}
                  </span>
                </div>
                <button onClick={acceptSuggestion} className="p-1 bg-violet-600 text-white rounded-full">
                  <Check size={12}/>
                </button>
              </div>
            )}

            {/* Amount */}
            <div>
              <label className="text-xs font-semibold text-slate-500 mb-1 block">Amount</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">{settings.currency === 'INR' ? '₹' : '$'}</span>
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" autoFocus
                  className="w-full pl-8 pr-4 py-4 text-3xl font-extrabold rounded-2xl border-2 border-slate-200 bg-white focus:border-slate-900 focus:outline-none" />
              </div>
            </div>

            {/* Description */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-500">What was it?</label>
                <div className="flex items-center gap-1">
                  <Mic size={11} className="text-slate-400"/>
                  <span className="text-[10px] text-slate-500 font-semibold">Speak</span>
                  <VoiceInputButton
                    onResult={(text) => {
                      // Combine with existing description
                      const newDesc = description ? `${description} ${text}` : text;
                      setDescription(newDesc);
                    }}
                    size="sm"
                  />
                </div>
              </div>
              <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Lunch, Petrol, Swiggy... or tap 🎤"
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-sm focus:border-[#0F172A] focus:outline-none" />
              <p className="text-[10px] text-slate-500 mt-1">💡 Type or speak "Swiggy 250" / "Tea 30" — auto-detected</p>
            </div>

            {/* Category */}
            <div>
              <label className="text-xs font-semibold text-slate-500 mb-1 block">Category</label>
              <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto">
                {DEFAULT_CATEGORIES.map(c => {
                  const isActive = category === c.id;
                  return (
                    <button key={c.id} onClick={() => setCategory(c.id)}
                      className={cn("p-2 rounded-xl text-center border-2 transition-all", isActive ? "border-[#0F172A] bg-slate-50 shadow-sm" : "border-slate-200 bg-white hover:border-slate-300")}>
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-lg mx-auto mb-0.5"
                        style={{ backgroundColor: (c.color || '#94a3b8') + '25' }}
                      >
                        {c.icon}
                      </div>
                      <div className={cn("text-[10px] font-semibold truncate", isActive ? "text-[#0F172A]" : "text-slate-600")}>{getCategoryName(c, lang)}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Payment */}
            <div>
              <label className="text-xs font-semibold text-slate-500 mb-1 block">Payment method</label>
              <div className="grid grid-cols-4 gap-2">
                {(['cash', 'upi', 'card', 'other'] as PaymentMethod[]).map(p => {
                  const pm = PAYMENT_METHODS[p];
                  return (
                    <button key={p} onClick={() => setPayment(p)}
                      className={cn("p-2 rounded-xl text-center border-2", payment === p ? "border-[#0F172A] bg-slate-50" : "border-slate-200 bg-white")}>
                      <div className="text-xl mb-0.5">{pm.icon}</div>
                      <div className="text-[10px] font-semibold">{pm.name}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Date + Receipt */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">Date</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-3 rounded-xl border-2 border-slate-200 bg-white text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1 block">Receipt</label>
                <button onClick={() => setShowReceipt(true)} className={cn("w-full px-3 py-3 rounded-xl border-2 font-semibold text-sm flex items-center justify-center gap-1", hasReceipt ? "bg-emerald-100 border-emerald-300 text-emerald-700" : "bg-slate-100 border-slate-200 text-slate-600")}>
                  <Camera size={14}/> {hasReceipt ? 'View' : 'Add'}
                </button>
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-slate-200 grid grid-cols-2 gap-2">
            <button onClick={onClose} className="py-3 rounded-xl border-2 border-slate-200 font-bold">Cancel</button>
            <button onClick={handleSave} disabled={!amount} className="py-3 rounded-xl bg-slate-900 text-white font-bold disabled:opacity-40">
              Save {formatCurrency(parseFloat(amount) || 0, settings.currency)}
            </button>
          </div>
        </div>
      </div>

      {showReceipt && (
        <ReceiptCapture
          expenseId={expense?.id || `pending-${Date.now()}`}
          existing={expense ? undefined : undefined}
          onClose={() => setShowReceipt(false)}
          onSaved={() => setHasReceipt(true)}
        />
      )}

      {budgetAlert && (
        <BudgetAlertModal
          alert={budgetAlert}
          language={lang}
          currencyCode={settings.currency}
          onConfirm={() => { setBudgetAlert(null); performSave(); }}
          onCancel={() => setBudgetAlert(null)}
        />
      )}
    </>
  );
}
