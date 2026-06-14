import { useState, useMemo } from 'react';
import { Plus, X, Camera, FileText, Search, ChevronRight, Check, AlertCircle, Image as ImageIcon } from 'lucide-react';
import type { AppSettings, Cheque, Customer } from '../types';
import { storage } from '../utils/storage';
import { formatCurrency } from '../utils/currency';
import { cn } from '../utils/cn';

interface ChequeRegisterProps {
  settings: AppSettings;
  cheques: Cheque[];
  customers: Customer[];
  onUpdate: () => void;
}

const STATUS_STYLES = {
  pending: { bg: 'bg-amber-100', text: 'text-amber-700', icon: ChevronRight, label: 'Pending' },
  cleared: { bg: 'bg-emerald-100', text: 'text-emerald-700', icon: Check, label: 'Cleared' },
  bounced: { bg: 'bg-rose-100', text: 'text-rose-700', icon: AlertCircle, label: 'Bounced' },
  cancelled: { bg: 'bg-slate-100', text: 'text-slate-700', icon: X, label: 'Cancelled' },
} as const;

export function ChequeRegister({ settings, cheques, customers, onUpdate }: ChequeRegisterProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState<'all' | 'incoming' | 'outgoing' | 'pending'>('all');
  const [search, setSearch] = useState('');
  const [showPartySuggestions, setShowPartySuggestions] = useState(false);

  const [type, setType] = useState<'incoming' | 'outgoing'>('incoming');
  const [partyName, setPartyName] = useState('');
  const [amount, setAmount] = useState('');
  const [chequeNumber, setChequeNumber] = useState('');
  const [bankName, setBankName] = useState('');
  const [chequeDate, setChequeDate] = useState(new Date().toISOString().split('T')[0]);
  const [clearanceDate, setClearanceDate] = useState('');
  const [notes, setNotes] = useState('');
  const [receipt, setReceipt] = useState<string | null>(null);
  const [editing, setEditing] = useState<Cheque | null>(null);

  const reset = () => {
    setType('incoming'); setPartyName(''); setAmount(''); setChequeNumber('');
    setBankName(''); setChequeDate(new Date().toISOString().split('T')[0]); setClearanceDate('');
    setNotes(''); setReceipt(null); setEditing(null);
  };

  const partySuggestions = useMemo(() => {
    if (!partyName || partyName.length < 1) return [];
    const q = partyName.toLowerCase();
    return customers.filter(c => c.name.toLowerCase().includes(q)).slice(0, 4);
  }, [partyName, customers]);

  const add = () => {
    const amt = parseFloat(amount);
    if (!partyName || !amt || !chequeNumber) return;
    const cheque: Cheque = {
      id: editing?.id || Date.now().toString(),
      type, partyName, amount: amt, chequeNumber, bankName,
      chequeDate, clearanceDate: clearanceDate || undefined,
      status: editing?.status || 'pending',
      notes: notes || undefined,
      createdAt: editing?.createdAt || Date.now(),
    };
    const list = editing ? cheques.map(c => c.id === editing.id ? { ...cheque, receiptImage: receipt || editing.receiptImage } : c) : [...cheques, { ...cheque, receiptImage: receipt || undefined } as any];
    storage.saveCheques(list);
    reset();
    setShowAdd(false);
    onUpdate();
  };

  const updateStatus = (id: string, status: Cheque['status']) => {
    const list = cheques.map(c => c.id === id ? { ...c, status, clearanceDate: status === 'cleared' ? new Date().toISOString().split('T')[0] : c.clearanceDate } : c);
    storage.saveCheques(list);
    onUpdate();
  };

  const remove = (id: string) => {
    if (!confirm('Delete this cheque?')) return;
    storage.saveCheques(cheques.filter(c => c.id !== id));
    onUpdate();
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setReceipt(reader.result as string);
    reader.readAsDataURL(file);
  };

  const filtered = useMemo(() => {
    let list = cheques;
    if (filter === 'all') list = cheques;
    else if (filter === 'pending') list = cheques.filter(c => c.status === 'pending');
    else list = cheques.filter(c => c.type === filter);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(c => c.partyName.toLowerCase().includes(q) || c.chequeNumber.includes(q));
    }
    return [...list].sort((a, b) => b.createdAt - a.createdAt);
  }, [cheques, filter, search]);

  const stats = {
    pending: cheques.filter(c => c.status === 'pending').reduce((s, c) => s + c.amount, 0),
    incoming: cheques.filter(c => c.type === 'incoming').reduce((s, c) => s + c.amount, 0),
    outgoing: cheques.filter(c => c.type === 'outgoing').reduce((s, c) => s + c.amount, 0),
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-[#0F172A]">Cheque Register</h1>
        <button onClick={() => { reset(); setShowAdd(true); }} className="bg-[#0F172A] text-white text-sm font-bold rounded-full px-4 py-2 flex items-center gap-1">
          <Plus size={16}/> Add
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="bg-amber-50 border border-amber-200 p-3 rounded-2xl">
          <div className="text-[10px] font-bold text-amber-700 uppercase">Pending</div>
          <div className="text-base font-extrabold text-amber-900 mt-0.5">{formatCurrency(stats.pending, settings.currency)}</div>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-2xl">
          <div className="text-[10px] font-bold text-emerald-700 uppercase">Incoming</div>
          <div className="text-base font-extrabold text-emerald-900 mt-0.5">{formatCurrency(stats.incoming, settings.currency)}</div>
        </div>
        <div className="bg-rose-50 border border-rose-200 p-3 rounded-2xl">
          <div className="text-[10px] font-bold text-rose-700 uppercase">Outgoing</div>
          <div className="text-base font-extrabold text-rose-900 mt-0.5">{formatCurrency(stats.outgoing, settings.currency)}</div>
        </div>
      </div>

      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search party or cheque #..."
          className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:border-[#0F172A] focus:outline-none" />
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {(['all', 'incoming', 'outgoing', 'pending'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={cn("px-2.5 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap capitalize", filter === f ? "bg-[#0F172A] text-white" : "bg-white border border-slate-200 text-slate-600")}>
            {f}
          </button>
        ))}
      </div>

      {showAdd && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 anim-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-[#0F172A]">{editing ? 'Edit' : 'New'} Cheque</h3>
            <button onClick={() => { reset(); setShowAdd(false); }} className="p-1 text-slate-400"><X size={16}/></button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setType('incoming')} className={cn("py-2 rounded-lg font-bold text-sm", type === 'incoming' ? "bg-emerald-600 text-white" : "bg-slate-100")}>
              📥 Incoming
            </button>
            <button onClick={() => setType('outgoing')} className={cn("py-2 rounded-lg font-bold text-sm", type === 'outgoing' ? "bg-rose-600 text-white" : "bg-slate-100")}>
              📤 Outgoing
            </button>
          </div>

          {/* Party name with autocomplete from customers */}
          <div className="relative">
            <input value={partyName} onChange={e => { setPartyName(e.target.value); setShowPartySuggestions(true); }} onFocus={() => setShowPartySuggestions(true)} onBlur={() => setTimeout(() => setShowPartySuggestions(false), 200)}
              placeholder="Party name *" autoFocus className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
            {showPartySuggestions && partySuggestions.length > 0 && (
              <div className="absolute z-10 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                {partySuggestions.map(c => (
                  <button key={c.id} onMouseDown={() => setPartyName(c.name)} className="w-full text-left p-2 hover:bg-slate-50 text-sm flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-violet-100 text-violet-600 font-bold text-xs flex items-center justify-center">{c.name.charAt(0)}</div>
                    <div>
                      <div className="font-semibold">{c.name}</div>
                      {c.phone && <div className="text-[10px] text-slate-500">📞 {c.phone}</div>}
                    </div>
                  </button>
                ))}
                <div className="border-t border-slate-100 p-2 text-[10px] text-slate-500 bg-slate-50">From your customers list</div>
              </div>
            )}
          </div>

          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount *" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
          <div className="grid grid-cols-2 gap-2">
            <input value={chequeNumber} onChange={e => setChequeNumber(e.target.value)} placeholder="Cheque # *" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
            <input value={bankName} onChange={e => setBankName(e.target.value)} placeholder="Bank name" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-slate-500 block mb-0.5">Cheque date</label>
              <input type="date" value={chequeDate} onChange={e => setChequeDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
            </div>
            <div>
              <label className="text-[10px] text-slate-500 block mb-0.5">Clearance date</label>
              <input type="date" value={clearanceDate} onChange={e => setClearanceDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
            </div>
          </div>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Notes (optional)" rows={2} className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />

          {/* Cheque image */}
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Cheque image (optional)</label>
            {receipt ? (
              <div className="relative">
                <img src={receipt} alt="Cheque" className="w-full max-h-40 object-contain rounded-lg border border-slate-200"/>
                <button onClick={() => setReceipt(null)} className="absolute top-1 right-1 p-1 bg-rose-500 text-white rounded-full"><X size={12}/></button>
              </div>
            ) : (
              <label className="w-full py-3 border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center gap-2 cursor-pointer hover:border-[#0F172A]">
                <Camera size={16} className="text-slate-500"/>
                <span className="text-xs text-slate-500">Add cheque photo</span>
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

      {filtered.length === 0 ? (
        <div className="p-12 text-center text-slate-500">
          <FileText className="mx-auto mb-3 text-slate-300" size={48}/>
          <div>No cheques yet</div>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(c => {
            const ss = STATUS_STYLES[c.status];
            const StatusIcon = ss.icon;
            return (
              <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-3">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center text-base shrink-0", c.type === 'incoming' ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600")}>
                      {c.type === 'incoming' ? '📥' : '📤'}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate">{c.partyName}</div>
                      <div className="text-[10px] text-slate-500">#{c.chequeNumber}{c.bankName ? ` · ${c.bankName}` : ''}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={cn("font-bold text-sm tabular-nums", c.type === 'incoming' ? "text-emerald-600" : "text-rose-600")}>
                      {c.type === 'incoming' ? '+' : '-'}{formatCurrency(c.amount, settings.currency)}
                    </div>
                    <div className={cn("inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full font-semibold", ss.bg, ss.text)}>
                      <StatusIcon size={9}/> {ss.label}
                    </div>
                  </div>
                </div>
                <div className="text-[10px] text-slate-500 flex items-center gap-2">
                  <span>📅 {c.chequeDate}</span>
                  {c.clearanceDate && <span>· Cleared: {c.clearanceDate}</span>}
                </div>
                {c.notes && <div className="text-[10px] text-slate-500 italic mt-0.5">"{c.notes}"</div>}
                {(c as any).receiptImage && (
                  <a href={(c as any).receiptImage} target="_blank" className="text-[10px] text-blue-600 hover:underline flex items-center gap-1 mt-0.5">
                    <ImageIcon size={9}/> View photo
                  </a>
                )}
                {c.status === 'pending' && (
                  <div className="flex gap-1 mt-2 flex-wrap">
                    <button onClick={() => updateStatus(c.id, 'cleared')} className="text-[10px] px-2 py-1 bg-emerald-100 text-emerald-700 rounded font-semibold">Mark Cleared</button>
                    <button onClick={() => updateStatus(c.id, 'bounced')} className="text-[10px] px-2 py-1 bg-rose-100 text-rose-700 rounded font-semibold">Bounced</button>
                    <button onClick={() => updateStatus(c.id, 'cancelled')} className="text-[10px] px-2 py-1 bg-slate-100 text-slate-700 rounded font-semibold">Cancel</button>
                  </div>
                )}
                <div className="flex gap-1 mt-2">
                  <button onClick={() => { setEditing(c); setType(c.type); setPartyName(c.partyName); setAmount(c.amount.toString()); setChequeNumber(c.chequeNumber); setBankName(c.bankName || ''); setChequeDate(c.chequeDate); setClearanceDate(c.clearanceDate || ''); setNotes(c.notes || ''); setReceipt((c as any).receiptImage || null); setShowAdd(true); }} className="text-[10px] text-slate-500 hover:text-slate-700 px-2 py-1">Edit</button>
                  <button onClick={() => remove(c.id)} className="text-[10px] text-rose-500 hover:text-rose-700 px-2 py-1 ml-auto">Delete</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
