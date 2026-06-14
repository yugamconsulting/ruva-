import { useState, useMemo } from 'react';
import { Plus, X, Camera, Wallet, Image as ImageIcon, Tag, Calendar } from 'lucide-react';
import type { AppSettings, PettyCashEntry } from '../types';
import { storage } from '../utils/storage';
import { formatCurrency } from '../utils/currency';
import { cn } from '../utils/cn';

const PETTY_CATEGORIES = ['Travel', 'Office Supplies', 'Meals', 'Refreshments', 'Courier', 'Stationery', 'Maintenance', 'Misc'];

const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD'];

interface PettyCashTabProps {
  settings: AppSettings;
  entries: PettyCashEntry[];
  onUpdate: () => void;
}

export function PettyCashTab({ settings, entries, onUpdate }: PettyCashTabProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [type, setType] = useState<'in' | 'out'>('out');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState(PETTY_CATEGORIES[0]);
  const [currency, setCurrency] = useState(settings.currency);
  const [receipt, setReceipt] = useState<string | null>(null);
  const [filterCat, setFilterCat] = useState('all');
  const [editing, setEditing] = useState<PettyCashEntry | null>(null);
  const reset = () => {
    setAmount(''); setDescription(''); setCategory(PETTY_CATEGORIES[0]);
    setDate(new Date().toISOString().split('T')[0]); setCurrency(settings.currency);
    setReceipt(null); setEditing(null);
  };

  const add = () => {
    const amt = parseFloat(amount);
    if (!amt) return;
    const entry: PettyCashEntry = {
      id: editing?.id || Date.now().toString(),
      type, amount: amt, description, category, currency, date,
      timestamp: editing?.timestamp || Date.now(),
      receiptImage: receipt || editing?.receiptImage,
    };
    if (editing) {
      storage.savePetty(entries.map(e => e.id === editing.id ? entry : e));
    } else {
      storage.savePetty([...entries, entry]);
    }
    reset();
    setShowAdd(false);
    onUpdate();
  };

  const remove = (id: string) => {
    if (!confirm('Delete this entry?')) return;
    storage.savePetty(entries.filter(e => e.id !== id));
    onUpdate();
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setReceipt(reader.result as string);
    reader.readAsDataURL(file);
  };

  // Multi-currency balance
  const balance = useMemo(() => {
    const balances: Record<string, number> = { [settings.currency]: settings.openingCash || 0 };
    entries.forEach(e => {
      const cur = e.currency || settings.currency;
      balances[cur] = (balances[cur] || 0) + (e.type === 'in' ? e.amount : -e.amount);
    });
    return balances;
  }, [entries, settings]);

  const filtered = filterCat === 'all' ? entries : entries.filter(e => e.category === filterCat);
  const sorted = [...filtered].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-[#0F172A]">Petty Cash</h1>
        <button onClick={() => { reset(); setShowAdd(true); }} className="bg-[#0F172A] text-white text-sm font-bold rounded-full px-4 py-2 flex items-center gap-1">
          <Plus size={16}/> Add
        </button>
      </div>

      {/* Multi-currency balances */}
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(balance).map(([cur, bal]) => (
          <div key={cur} className={cn("p-3 rounded-2xl", cur === settings.currency ? "bg-gradient-to-br from-amber-500 to-orange-600 text-white" : "bg-white border border-slate-200")}>
            <div className={cn("text-[10px] uppercase font-bold tracking-wider", cur === settings.currency ? "opacity-80" : "text-slate-500")}>{cur} Balance</div>
            <div className={cn("text-lg font-extrabold mt-0.5 tabular-nums")}>
              {cur === settings.currency ? formatCurrency(bal, settings.currency) : `${bal.toFixed(2)} ${cur}`}
            </div>
          </div>
        ))}
      </div>

      {/* Category filter */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        <button onClick={() => setFilterCat('all')} className={cn("px-2.5 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap", filterCat === 'all' ? "bg-[#0F172A] text-white" : "bg-white border border-slate-200 text-slate-600")}>
          All
        </button>
        {PETTY_CATEGORIES.map(c => (
          <button key={c} onClick={() => setFilterCat(c)} className={cn("px-2.5 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap", filterCat === c ? "bg-[#0F172A] text-white" : "bg-white border border-slate-200 text-slate-600")}>
            {c}
          </button>
        ))}
      </div>

      {showAdd && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 anim-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-[#0F172A]">{editing ? 'Edit' : 'New'} Petty Cash Entry</h3>
            <button onClick={() => { reset(); setShowAdd(false); }} className="p-1 text-slate-400"><X size={16}/></button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setType('in')} className={cn("py-2 rounded-lg font-bold text-sm", type === 'in' ? "bg-emerald-600 text-white" : "bg-slate-100")}>
              Cash In
            </button>
            <button onClick={() => setType('out')} className={cn("py-2 rounded-lg font-bold text-sm", type === 'out' ? "bg-rose-600 text-white" : "bg-slate-100")}>
              Cash Out
            </button>
          </div>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount *" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" autoFocus />
          <div className="grid grid-cols-2 gap-2">
            <select value={category} onChange={e => setCategory(e.target.value)} className="px-3 py-2 rounded-lg border-2 border-slate-200 text-sm">
              {PETTY_CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <select value={currency} onChange={e => setCurrency(e.target.value)} className="px-3 py-2 rounded-lg border-2 border-slate-200 text-sm">
              {CURRENCIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
          <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />

          {/* Receipt photo */}
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Receipt photo (optional)</label>
            {receipt ? (
              <div className="relative">
                <img src={receipt} alt="Receipt" className="w-full max-h-40 object-contain rounded-lg border border-slate-200"/>
                <button onClick={() => setReceipt(null)} className="absolute top-1 right-1 p-1 bg-rose-500 text-white rounded-full"><X size={12}/></button>
              </div>
            ) : (
              <label className="w-full py-3 border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center gap-2 cursor-pointer hover:border-[#0F172A]">
                <Camera size={16} className="text-slate-500"/>
                <span className="text-xs text-slate-500">Add receipt photo</span>
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFile} />
              </label>
            )}
          </div>

          <div className="flex gap-2">
            <button onClick={() => { reset(); setShowAdd(false); }} className="flex-1 py-2 rounded-lg border-2 border-slate-200 font-bold">Cancel</button>
            <button onClick={add} className="flex-1 py-2 rounded-lg bg-[#0F172A] text-white font-bold">{editing ? 'Update' : 'Save'}</button>
          </div>
        </div>
      )}

      {sorted.length === 0 ? (
        <div className="p-12 text-center text-slate-500">
          <Wallet className="mx-auto mb-3 text-slate-300" size={48}/>
          <div>No entries yet</div>
        </div>
      ) : (
        <div className="space-y-2">
          {sorted.map(e => (
            <div key={e.id} className="bg-white rounded-2xl border border-slate-200 p-3">
              <div className="flex items-center gap-3">
                <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center shrink-0", e.type === 'in' ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600")}>
                  {e.type === 'in' ? '+' : '−'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm">{e.description || (e.type === 'in' ? 'Cash In' : 'Cash Out')}</div>
                  <div className="text-[10px] text-slate-500 flex items-center gap-1.5">
                    <Calendar size={9}/> {e.date}
                    {e.category && <><span>·</span><Tag size={9}/> {e.category}</>}
                    {e.currency && e.currency !== settings.currency && <><span>·</span> {e.currency}</>}
                  </div>
                </div>
                <div className={cn("font-bold text-sm tabular-nums shrink-0", e.type === 'in' ? "text-emerald-600" : "text-rose-600")}>
                  {e.type === 'in' ? '+' : '-'}{e.amount.toFixed(2)}
                </div>
                <div className="flex flex-col gap-1">
                  <button onClick={() => { setEditing(e); setAmount(e.amount.toString()); setDescription(e.description || ''); setCategory(e.category || PETTY_CATEGORIES[0]); setCurrency(e.currency || settings.currency); setDate(e.date); setReceipt(e.receiptImage || null); setShowAdd(true); }} className="text-slate-400 hover:text-slate-700 p-0.5 text-[10px]">edit</button>
                  <button onClick={() => remove(e.id)} className="text-rose-500 hover:text-rose-700 p-0.5 text-[10px]">del</button>
                </div>
              </div>
              {e.receiptImage && (
                <a href={e.receiptImage} target="_blank" className="mt-2 flex items-center gap-1 text-[10px] text-blue-600 hover:underline">
                  <ImageIcon size={10}/> View receipt
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
