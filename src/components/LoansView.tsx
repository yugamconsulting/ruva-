import { useState } from 'react';
import { Plus, Trash2, CreditCard, X, Check, Banknote } from 'lucide-react';
import type { AppSettings, Loan, Expense } from '../types';
import { storage } from '../utils/storage';
import { formatCurrency } from '../utils/currency';
import { cn } from '../utils/cn';

interface LoansViewProps {
  settings: AppSettings;
  loans: Loan[];
  onUpdate: () => void;
  onAddExpense?: (e: Expense) => void;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getMonthsBetween(start: string, count: number): string[] {
  const [y, m] = start.split('-').map(Number);
  const months: string[] = [];
  for (let i = 0; i < count; i++) {
    const date = new Date(y, m - 1 + i, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    months.push(key);
  }
  return months;
}

function formatMonthKey(key: string): string {
  const [y, m] = key.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

export function LoansView({ settings, loans, onUpdate, onAddExpense }: LoansViewProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  const [payEMIFor, setPayEMIFor] = useState<{ loan: Loan; monthKey: string } | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [lender, setLender] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [emiAmount, setEmiAmount] = useState('');
  const [rate, setRate] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [autoDeduct, setAutoDeduct] = useState(false);

  const resetForm = () => {
    setName(''); setLender(''); setTotalAmount(''); setEmiAmount('');
    setRate(''); setStartDate(new Date().toISOString().split('T')[0]); setAutoDeduct(false);
  };

  const startEdit = (loan: Loan) => {
    setEditingLoan(loan);
    setName(loan.name); setLender(loan.lender || ''); setTotalAmount(loan.totalAmount.toString());
    setEmiAmount(loan.emiAmount.toString()); setRate(loan.interestRate?.toString() || '');
    setStartDate(loan.startDate); setAutoDeduct(loan.autoDeduct);
    setShowAdd(true);
  };

  const addOrUpdate = () => {
    const ta = parseFloat(totalAmount);
    const emi = parseFloat(emiAmount);
    if (!name || !ta || !emi) return;
    const loan: Loan = {
      id: editingLoan?.id || Date.now().toString(),
      type: 'emi', name, lender,
      totalAmount: ta, emiAmount: emi,
      interestRate: parseFloat(rate) || undefined,
      startDate,
      categoryId: 'emi',
      autoDeduct,
      paidEMIs: editingLoan?.paidEMIs || [],
    };
    const list = editingLoan
      ? loans.map(l => l.id === loan.id ? loan : l)
      : [...loans, loan];
    storage.saveLoans(list);
    resetForm();
    setShowAdd(false);
    setEditingLoan(null);
    onUpdate();
  };

  const remove = (id: string) => {
    if (!confirm('Delete this loan?')) return;
    storage.saveLoans(loans.filter(l => l.id !== id));
    onUpdate();
  };

  // Toggle EMI paid status
  const toggleEMI = (loan: Loan, monthKey: string) => {
    const isPaid = loan.paidEMIs?.includes(monthKey);
    const paidEMIs = isPaid
      ? (loan.paidEMIs || []).filter(m => m !== monthKey)
      : [...(loan.paidEMIs || []), monthKey];
    const updated = { ...loan, paidEMIs };
    storage.saveLoans(loans.map(l => l.id === loan.id ? updated : l));
    onUpdate();
    return updated;
  };

  // Mark EMI as paid AND create expense in one tap
  const handlePayEMI = (loan: Loan, monthKey: string) => {
    if (!confirm(`Mark ${formatMonthKey(monthKey)} EMI as paid? This will also add ₹${loan.emiAmount} as an expense on ${monthKey}.`)) return;
    toggleEMI(loan, monthKey);
    if (onAddExpense) {
      const exp: Expense = {
        id: Date.now().toString(),
        amount: loan.emiAmount,
        description: `${loan.name} EMI - ${formatMonthKey(monthKey)}`,
        category: 'emi',
        date: monthKey,
        timestamp: Date.now(),
        paymentMethod: 'upi',
        type: 'expense',
      };
      onAddExpense(exp);
    }
    setPayEMIFor(null);
  };

  // Calculate amortization
  const calculateAmortization = (loan: Loan) => {
    const principal = loan.totalAmount;
    const annualRate = (loan.interestRate || 0) / 100;
    const monthlyRate = annualRate / 12;
    const months = Math.ceil(loan.totalAmount / loan.emiAmount);
    if (monthlyRate === 0) {
      return { months, totalInterest: 0, totalPayment: principal };
    }
    // Standard EMI formula: P * r * (1+r)^n / ((1+r)^n - 1)
    const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
    const totalPayment = emi * months;
    const totalInterest = totalPayment - principal;
    return { months, totalInterest, totalPayment };
  };

  const totalMonthly = loans.reduce((s, l) => s + l.emiAmount, 0);
  const totalOutstanding = loans.reduce((s, l) => {
    const paidCount = l.paidEMIs?.length || 0;
    return s + Math.max(0, l.totalAmount - paidCount * l.emiAmount);
  }, 0);
  const totalRemainingEMIs = loans.reduce((s, l) => {
    return s + Math.max(0, Math.ceil(l.totalAmount / l.emiAmount) - (l.paidEMIs?.length || 0));
  }, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-[#0F172A]">Loans / EMI</h1>
        <button onClick={() => { resetForm(); setEditingLoan(null); setShowAdd(true); }} className="bg-[#0F172A] text-white text-sm font-bold rounded-full px-4 py-2 flex items-center gap-1">
          <Plus size={16}/> Add
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="bg-[#0F172A] text-white p-3 rounded-2xl">
          <div className="text-[10px] opacity-80 uppercase font-bold tracking-wider">Monthly</div>
          <div className="text-lg font-extrabold mt-1">{formatCurrency(totalMonthly, settings.currency)}</div>
        </div>
        <div className="bg-rose-50 border border-rose-200 p-3 rounded-2xl">
          <div className="text-[10px] text-rose-700 uppercase font-bold tracking-wider">Outstanding</div>
          <div className="text-lg font-extrabold text-rose-900 mt-1">{formatCurrency(totalOutstanding, settings.currency)}</div>
        </div>
        <div className="bg-amber-50 border border-amber-200 p-3 rounded-2xl">
          <div className="text-[10px] text-amber-700 uppercase font-bold tracking-wider">EMIs left</div>
          <div className="text-lg font-extrabold text-amber-900 mt-1">{totalRemainingEMIs}</div>
        </div>
      </div>

      {showAdd && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 anim-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-[#0F172A]">{editingLoan ? 'Edit' : 'New'} Loan / EMI</h3>
            <button onClick={() => { setShowAdd(false); setEditingLoan(null); resetForm(); }} className="p-1 text-slate-400">
              <X size={16}/>
            </button>
          </div>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Loan name (e.g., Home Loan)" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" autoFocus />
          <input value={lender} onChange={e => setLender(e.target.value)} placeholder="Lender (HDFC, SBI, etc.)" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" value={totalAmount} onChange={e => setTotalAmount(e.target.value)} placeholder="Total amount *" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
            <input type="number" value={emiAmount} onChange={e => setEmiAmount(e.target.value)} placeholder="EMI amount *" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" step="0.1" value={rate} onChange={e => setRate(e.target.value)} placeholder="Interest rate %" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
          </div>
          <label className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg cursor-pointer">
            <input type="checkbox" checked={autoDeduct} onChange={e => setAutoDeduct(e.target.checked)} className="w-4 h-4 accent-[#0F172A]" />
            <span className="text-xs text-slate-700">Auto-create expense on due date</span>
          </label>
          <div className="flex gap-2">
            <button onClick={() => { setShowAdd(false); setEditingLoan(null); resetForm(); }} className="flex-1 py-2 rounded-lg border-2 border-slate-200 font-bold">Cancel</button>
            <button onClick={addOrUpdate} className="flex-1 py-2 rounded-lg bg-[#0F172A] text-white font-bold">{editingLoan ? 'Update' : 'Save'}</button>
          </div>
        </div>
      )}

      {loans.length === 0 ? (
        <div className="p-12 text-center text-slate-500">
          <CreditCard className="mx-auto mb-3 text-slate-300" size={48}/>
          <div>No loans added</div>
        </div>
      ) : (
        <div className="space-y-3">
          {loans.map(l => {
            const months = Math.ceil(l.totalAmount / l.emiAmount);
            const paidCount = l.paidEMIs?.length || 0;
            const remaining = months - paidCount;
            const pct = (paidCount / months) * 100;
            const isComplete = remaining <= 0;
            const amort = l.interestRate ? calculateAmortization(l) : null;
            const allMonths = getMonthsBetween(l.startDate, months);

            return (
              <div key={l.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-[#0F172A]">{l.name}</div>
                      {l.lender && <div className="text-xs text-slate-500">{l.lender}{l.interestRate ? ` · ${l.interestRate}% p.a.` : ''}</div>}
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-bold text-sm text-[#0F172A]">{formatCurrency(l.emiAmount, settings.currency)}/mo</div>
                      <div className="text-[10px] text-slate-500">of {formatCurrency(l.totalAmount, settings.currency)}</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-500">{paidCount} of {months} EMIs paid</span>
                    <span className={cn("font-bold", isComplete ? "text-emerald-600" : "text-slate-700")}>{Math.round(pct)}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className={cn("h-full transition-all", isComplete ? "bg-emerald-500" : "bg-[#0F172A]")} style={{ width: `${pct}%` }}/>
                  </div>

                  {/* Amortization summary */}
                  {amort && l.interestRate && (
                    <div className="mt-3 p-2 bg-slate-50 rounded-lg text-[10px] space-y-0.5">
                      <div className="flex justify-between"><span className="text-slate-500">Total interest (est.)</span><span className="font-semibold text-rose-600">{formatCurrency(amort.totalInterest, settings.currency)}</span></div>
                      <div className="flex justify-between"><span className="text-slate-500">Total payment (est.)</span><span className="font-semibold text-[#0F172A]">{formatCurrency(amort.totalPayment, settings.currency)}</span></div>
                    </div>
                  )}

                  <div className="mt-3 flex gap-1 flex-wrap">
                    <button onClick={() => setPayEMIFor({ loan: l, monthKey: '' })} className="text-[10px] px-2 py-1 bg-[#0F172A] text-white rounded font-semibold flex items-center gap-1">
                      <Banknote size={10}/> Pay EMI
                    </button>
                    <button onClick={() => startEdit(l)} className="text-[10px] px-2 py-1 bg-slate-100 text-slate-700 rounded font-semibold">
                      Edit
                    </button>
                    <button onClick={() => remove(l.id)} className="text-[10px] px-2 py-1 bg-rose-100 text-rose-700 rounded font-semibold ml-auto">
                      <Trash2 size={10} className="inline"/>
                    </button>
                  </div>
                </div>

                {/* EMI timeline (expandable) */}
                {payEMIFor?.loan.id === l.id && (
                  <div className="border-t border-slate-100 p-3 bg-slate-50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-700">EMI Schedule — tap to mark paid</span>
                      <button onClick={() => setPayEMIFor(null)} className="p-1 text-slate-400">
                        <X size={14}/>
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {allMonths.map((mk) => {
                        const isPaid = l.paidEMIs?.includes(mk);
                        const isPast = mk <= formatDateKey(new Date());
                        return (
                          <button
                            key={mk}
                            onClick={() => isPaid ? toggleEMI(l, mk) : handlePayEMI(l, mk)}
                            className={cn(
                              "p-2 rounded-lg text-[10px] font-semibold text-center transition-all",
                              isPaid ? "bg-emerald-500 text-white" :
                              isPast ? "bg-rose-100 text-rose-700 border-2 border-rose-300" :
                              "bg-white border border-slate-200 text-slate-600 hover:border-[#0F172A]"
                            )}
                          >
                            <div>{formatMonthKey(mk).split(' ')[0]}</div>
                            <div className="text-[9px] opacity-80">{mk.split('-')[0]}</div>
                            {isPaid && <Check size={10} className="mx-auto mt-0.5"/>}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-2 text-center">
                      🟢 Paid · 🔴 Overdue · ⬜ Upcoming
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function formatDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
