import { useState, useMemo } from 'react';
import { Calculator, Receipt, Truck, ArrowRightLeft, Hash } from 'lucide-react';
import type { AppSettings, Expense } from '../types';
import { formatCurrency } from '../utils/currency';
import { cn } from '../utils/cn';

const GST_RATES = [0, 5, 12, 18, 28];
const HSN_CODES = {
  food: '9963', tea: '0901', groceries: '9963', food_general: '9963',
  petrol: '2710', auto: '9966', transport: '9966',
  rent: '9972', eb_bill: '9969', water: '9963',
  medical: '3004', emi: '9971', salary: '9999',
  shopping: '9963', entertainment: '9973', education: '9992',
  misc: '9963', default: '9999',
} as const;

interface GSTViewProps {
  settings: AppSettings;
  expenses: Expense[];
}

interface HSNGroup {
  code: string;
  description: string;
  totalTaxable: number;
  totalTax: number;
  count: number;
}

export function GSTView({ settings, expenses }: GSTViewProps) {
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState(18);
  const [type, setType] = useState<'exclusive' | 'inclusive'>('exclusive');
  const [txnType, setTxnType] = useState<'intra' | 'inter'>('intra'); // intra = CGST+SGST, inter = IGST
  const [hsn, setHsn] = useState('');

  const calculation = useMemo(() => {
    const amt = parseFloat(amount) || 0;
    let taxable: number, totalTax: number, cgst = 0, sgst = 0, igst = 0;
    if (type === 'exclusive') {
      taxable = amt;
      totalTax = (amt * rate) / 100;
      if (txnType === 'intra') { cgst = totalTax / 2; sgst = totalTax / 2; }
      else { igst = totalTax; }
    } else {
      taxable = (amt * 100) / (100 + rate);
      totalTax = amt - taxable;
      if (txnType === 'intra') { cgst = totalTax / 2; sgst = totalTax / 2; }
      else { igst = totalTax; }
    }
    return { taxable, totalTax, cgst, sgst, igst, total: amt };
  }, [amount, rate, type, txnType]);

  // Monthly summary
  const monthExpenses = useMemo(() => {
    const month = new Date().toISOString().slice(0, 7);
    return expenses.filter(e => e.date.startsWith(month) && e.type === 'expense');
  }, [expenses]);

  const monthTotal = monthExpenses.reduce((s, e) => s + e.amount, 0);

  // HSN-wise summary
  const hsnSummary = useMemo(() => {
    const groups: Record<string, HSNGroup> = {};
    monthExpenses.forEach(e => {
      const code = (HSN_CODES as any)[e.category] || HSN_CODES.default;
      const catName = e.category.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      const desc = e.category === 'food' ? 'Restaurant services' :
                   e.category === 'tea' ? 'Tea & Coffee' :
                   e.category === 'petrol' ? 'Petroleum products' :
                   e.category === 'rent' ? 'Renting services' :
                   e.category === 'eb-bill' ? 'Electricity distribution' :
                   catName;
      if (!groups[code]) {
        groups[code] = { code, description: desc, totalTaxable: 0, totalTax: 0, count: 0 };
      }
      groups[code].totalTaxable += e.amount;
      groups[code].totalTax += (e.amount * 18) / 100; // assuming 18% standard rate for estimate
      groups[code].count++;
    });
    return Object.values(groups).sort((a, b) => b.totalTaxable - a.totalTaxable);
  }, [monthExpenses]);

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-extrabold text-[#0F172A]">GST Calculator</h1>

      <div className="bg-gradient-to-br from-rose-500 to-pink-600 text-white p-5 rounded-2xl">
        <div className="text-xs opacity-80">This month's expenses</div>
        <div className="text-3xl font-extrabold mt-1">{formatCurrency(monthTotal, settings.currency)}</div>
        <div className="text-[10px] opacity-80 mt-1">{monthExpenses.length} transactions</div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <Calculator size={18} className="text-rose-600"/>
          <h3 className="font-bold text-sm text-[#0F172A]">Quick Calculator</h3>
        </div>

        <div>
          <label className="text-xs text-slate-500 mb-1 block">Amount (excl. or incl. GST)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">{settings.currency === 'INR' ? '₹' : '$'}</span>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0" className="w-full pl-8 pr-3 py-3 text-xl font-bold rounded-lg border-2 border-slate-200 focus:border-rose-500 focus:outline-none" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => setType('exclusive')} className={cn("py-2 rounded-lg font-semibold text-sm", type === 'exclusive' ? "bg-rose-600 text-white" : "bg-slate-100")}>
            Add GST (+)
          </button>
          <button onClick={() => setType('inclusive')} className={cn("py-2 rounded-lg font-semibold text-sm", type === 'inclusive' ? "bg-rose-600 text-white" : "bg-slate-100")}>
            Remove GST (−)
          </button>
        </div>

        <div>
          <label className="text-xs text-slate-500 mb-1 block">GST Rate</label>
          <div className="grid grid-cols-5 gap-1">
            {GST_RATES.map(r => (
              <button key={r} onClick={() => setRate(r)} className={cn("py-2 rounded-lg font-bold text-sm", rate === r ? "bg-rose-600 text-white" : "bg-slate-100")}>
                {r}%
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs text-slate-500 mb-1 block">Transaction type</label>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setTxnType('intra')} className={cn("py-2 rounded-lg font-semibold text-xs flex items-center justify-center gap-1", txnType === 'intra' ? "bg-[#0F172A] text-white" : "bg-slate-100")}>
              <Truck size={12}/> Intra-state (CGST+SGST)
            </button>
            <button onClick={() => setTxnType('inter')} className={cn("py-2 rounded-lg font-semibold text-xs flex items-center justify-center gap-1", txnType === 'inter' ? "bg-[#0F172A] text-white" : "bg-slate-100")}>
              <ArrowRightLeft size={12}/> Inter-state (IGST)
            </button>
          </div>
        </div>

        <div>
          <label className="text-xs text-slate-500 mb-1 block">HSN/SAC code (optional)</label>
          <div className="relative">
            <Hash size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
            <input value={hsn} onChange={e => setHsn(e.target.value.replace(/\D/g, '').slice(0, 8))} placeholder="e.g., 9963" maxLength={8} className="w-full pl-8 pr-3 py-2 border-2 border-slate-200 rounded-lg text-sm font-mono focus:border-rose-500 focus:outline-none" />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-3 space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Taxable amount</span>
            <span className="font-bold text-[#0F172A]">{formatCurrency(calculation.taxable, settings.currency)}</span>
          </div>
          {txnType === 'intra' ? (
            <>
              <div className="flex justify-between">
                <span className="text-slate-500">CGST ({rate/2}%)</span>
                <span className="font-bold text-rose-600">+{formatCurrency(calculation.cgst, settings.currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">SGST ({rate/2}%)</span>
                <span className="font-bold text-rose-600">+{formatCurrency(calculation.sgst, settings.currency)}</span>
              </div>
            </>
          ) : (
            <div className="flex justify-between">
              <span className="text-slate-500">IGST ({rate}%)</span>
              <span className="font-bold text-rose-600">+{formatCurrency(calculation.igst, settings.currency)}</span>
            </div>
          )}
          {hsn && (
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>HSN/SAC Code</span>
              <span className="font-mono font-semibold">{hsn}</span>
            </div>
          )}
          <div className="flex justify-between pt-2 border-t border-slate-100 text-base">
            <span className="font-extrabold">Total</span>
            <span className="font-extrabold text-rose-600">{formatCurrency(calculation.total, settings.currency)}</span>
          </div>
        </div>
      </div>

      {/* HSN-wise summary */}
      {hsnSummary.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Receipt size={16} className="text-slate-500"/>
            <h3 className="font-bold text-sm text-[#0F172A]">HSN-wise Summary (est. 18%)</h3>
          </div>
          <div className="space-y-1.5">
            {hsnSummary.slice(0, 6).map(s => (
              <div key={s.code} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg text-xs">
                <div className="flex-1 min-w-0">
                  <div className="font-mono font-bold text-[#0F172A]">{s.code}</div>
                  <div className="text-slate-500 truncate">{s.description} · {s.count} txn</div>
                </div>
                <div className="text-right">
                  <div className="font-bold tabular-nums">{formatCurrency(s.totalTaxable, settings.currency)}</div>
                  <div className="text-[10px] text-slate-500">Tax: {formatCurrency(s.totalTax, settings.currency)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3 text-xs text-blue-900">
        <strong>💡 Tips:</strong>
        <ul className="mt-1 space-y-0.5 text-[11px]">
          <li>• 18% is standard for most goods & services</li>
          <li>• 5% for essential items, 12% for processed food, 28% for luxury</li>
          <li>• Intra-state = CGST+SGST, Inter-state = IGST</li>
        </ul>
      </div>
    </div>
  );
}
