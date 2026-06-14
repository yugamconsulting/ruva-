import { useState, useMemo } from 'react';
import { ArrowLeft, Plus, Phone, Mail, X, ArrowDownRight, ArrowUpRight, Trash2, FileText, Search, Edit3 } from 'lucide-react';
import type { AppSettings, Customer, CreditTransaction } from '../types';
import { storage } from '../utils/storage';
import { formatCurrency } from '../utils/currency';
import { cn } from '../utils/cn';

interface CustomerLedgerProps {
  settings: AppSettings;
  customers: Customer[];
  creditTx: CreditTransaction[];
  onUpdate: () => void;
  onBack: () => void;
}

const TAG_OPTIONS = ['VIP', 'Repeat', 'New', 'Wholesale', 'Retail', 'Pending Payment', 'COD'];

export function CustomerLedger({ settings, customers, creditTx, onUpdate, onBack }: CustomerLedgerProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filterTag, setFilterTag] = useState<string>('all');
  const [editing, setEditing] = useState<Customer | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [openingBalance, setOpeningBalance] = useState('');

  const filtered = useMemo(() => {
    return customers
      .filter(c => {
        if (search && !c.name.toLowerCase().includes(search.toLowerCase()) &&
            !(c.phone || '').includes(search) && !(c.email || '').toLowerCase().includes(search.toLowerCase())) {
          return false;
        }
        if (filterTag !== 'all' && !(c as any).tags?.includes(filterTag)) return false;
        return true;
      });
  }, [customers, search, filterTag]);

  const customerBalances = useMemo(() => {
    const balances: Record<string, number> = {};
    creditTx.forEach(tx => {
      if (tx.type === 'credit') balances[tx.customerId] = (balances[tx.customerId] || 0) + tx.amount;
      else balances[tx.customerId] = (balances[tx.customerId] || 0) - tx.amount;
    });
    return balances;
  }, [creditTx]);

  const validatePhone = (p: string): string | null => {
    if (!p) return null;
    const digits = p.replace(/\D/g, '');
    if (digits.length < 10) return 'Phone must be at least 10 digits';
    if (digits.length > 12) return 'Phone too long';
    return null;
  };

  const reset = () => {
    setName(''); setPhone(''); setEmail(''); setNotes(''); setTags([]); setOpeningBalance('');
    setEditing(null);
  };

  const startEdit = (c: Customer) => {
    setEditing(c);
    setName(c.name); setPhone(c.phone || ''); setEmail(c.email || '');
    setNotes(c.notes || ''); setTags((c as any).tags || []); setOpeningBalance('');
    setShowAdd(true);
  };

  const saveCustomer = () => {
    if (!name.trim()) return;
    const phoneError = validatePhone(phone);
    if (phoneError) { alert(phoneError); return; }

    if (editing) {
      const updated: Customer = { ...editing, name, phone: phone || undefined, email: email || undefined, notes: notes || undefined };
      (updated as any).tags = tags;
      storage.saveCustomers(customers.map(c => c.id === editing.id ? updated : c));
    } else {
      const newCustomer: Customer = { id: Date.now().toString(), name, phone: phone || undefined, email: email || undefined, notes: notes || undefined, createdAt: Date.now() };
      (newCustomer as any).tags = tags;
      const list = [...customers, newCustomer];
      storage.saveCustomers(list);
      const amt = parseFloat(openingBalance);
      if (amt && amt > 0) {
        const tx: CreditTransaction = {
          id: Date.now().toString() + '1',
          customerId: newCustomer.id,
          type: 'credit',
          amount: amt,
          date: new Date().toISOString().split('T')[0],
          timestamp: Date.now(),
          description: 'Opening balance',
        };
        storage.saveCreditTx([...creditTx, tx]);
      }
    }
    reset();
    setShowAdd(false);
    onUpdate();
  };

  const toggleTag = (tag: string) => {
    setTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  // Detail view
  if (selectedCustomer) {
    return <CustomerDetail
      settings={settings}
      customer={customers.find(c => c.id === selectedCustomer)!}
      creditTx={creditTx.filter(t => t.customerId === selectedCustomer)}
      balance={customerBalances[selectedCustomer] || 0}
      onBack={() => setSelectedCustomer(null)}
      onUpdate={onUpdate}
    />;
  }

  const totalOwed = Object.values(customerBalances).reduce((s, b) => s + Math.max(0, b), 0);
  const totalAdvance = Object.values(customerBalances).reduce((s, b) => s + Math.max(0, -b), 0);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-2 rounded-full hover:bg-slate-100"><ArrowLeft size={20}/></button>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">Customers</h1>
        </div>
        <button onClick={() => { reset(); setShowAdd(true); }} className="bg-[#0F172A] text-white text-sm font-bold rounded-full px-4 py-2 flex items-center gap-1">
          <Plus size={16}/> Add
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="bg-rose-50 border border-rose-200 p-3 rounded-2xl">
          <div className="text-[10px] text-rose-700 uppercase font-bold tracking-wider">Receivable</div>
          <div className="text-lg font-extrabold text-rose-900 mt-0.5">{formatCurrency(totalOwed, settings.currency)}</div>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-2xl">
          <div className="text-[10px] text-emerald-700 uppercase font-bold tracking-wider">Advance</div>
          <div className="text-lg font-extrabold text-emerald-900 mt-0.5">{formatCurrency(totalAdvance, settings.currency)}</div>
        </div>
      </div>

      {/* Search + filter */}
      <div className="space-y-2">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, phone, email..."
            className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:border-[#0F172A] focus:outline-none"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button onClick={() => setFilterTag('all')} className={cn("px-2.5 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap", filterTag === 'all' ? "bg-[#0F172A] text-white" : "bg-white border border-slate-200 text-slate-600")}>
            All
          </button>
          {TAG_OPTIONS.map(t => (
            <button key={t} onClick={() => setFilterTag(t)} className={cn("px-2.5 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap", filterTag === t ? "bg-[#0F172A] text-white" : "bg-white border border-slate-200 text-slate-600")}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {showAdd && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 anim-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-[#0F172A]">{editing ? 'Edit' : 'New'} Customer</h3>
            <button onClick={() => { reset(); setShowAdd(false); }} className="p-1 text-slate-400"><X size={16}/></button>
          </div>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Name *" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" autoFocus />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <input
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className={cn("w-full px-3 py-2 rounded-lg border-2 text-sm", validatePhone(phone) ? "border-rose-300" : "border-slate-200")}
                type="tel"
              />
              {validatePhone(phone) && <div className="text-[10px] text-rose-600 mt-0.5">{validatePhone(phone)}</div>}
            </div>
            <input value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com" type="email" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
          </div>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Notes (optional)" rows={2} className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />

          {/* Tags */}
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Tags</label>
            <div className="flex flex-wrap gap-1.5">
              {TAG_OPTIONS.map(t => (
                <button key={t} onClick={() => toggleTag(t)}
                  className={cn("px-2.5 py-1 rounded-full text-[10px] font-semibold border",
                    tags.includes(t) ? "bg-[#0F172A] text-white border-[#0F172A]" : "bg-white text-slate-600 border-slate-200"
                  )}>
                  {tags.includes(t) && <span className="mr-1">✓</span>}{t}
                </button>
              ))}
            </div>
          </div>

          {!editing && (
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Opening balance (₹ they owe you)</label>
              <input type="number" value={openingBalance} onChange={e => setOpeningBalance(e.target.value)} placeholder="0" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
            </div>
          )}

          <div className="flex gap-2">
            <button onClick={() => { reset(); setShowAdd(false); }} className="flex-1 py-2 rounded-lg border-2 border-slate-200 font-bold">Cancel</button>
            <button onClick={saveCustomer} className="flex-1 py-2 rounded-lg bg-[#0F172A] text-white font-bold">{editing ? 'Update' : 'Save'}</button>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="p-12 text-center text-slate-500">
          <FileText className="mx-auto mb-3 text-slate-300" size={48}/>
          <div>{customers.length === 0 ? 'No customers yet' : 'No matches'}</div>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(c => {
            const balance = customerBalances[c.id] || 0;
            const customerTags = (c as any).tags || [];
            return (
              <div key={c.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <button onClick={() => setSelectedCustomer(c.id)} className="w-full p-3 flex items-center gap-3 hover:bg-slate-50 text-left">
                  <div className="w-12 h-12 rounded-full bg-violet-100 text-violet-600 font-extrabold flex items-center justify-center text-lg shrink-0">
                    {c.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm text-[#0F172A] truncate">{c.name}</div>
                    <div className="text-xs text-slate-500 truncate flex items-center gap-1.5">
                      {c.phone && <><Phone size={10}/> {c.phone}</>}
                      {c.email && <><Mail size={10}/> {c.email}</>}
                    </div>
                    {customerTags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {customerTags.slice(0, 3).map((t: string) => (
                          <span key={t} className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-semibold">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <div className={cn("font-bold text-sm tabular-nums", balance > 0 ? "text-rose-600" : balance < 0 ? "text-emerald-600" : "text-slate-500")}>
                      {formatCurrency(Math.abs(balance), settings.currency)}
                    </div>
                    <div className="text-[10px] text-slate-500 font-semibold">
                      {balance > 0 ? 'OWES' : balance < 0 ? 'ADVANCE' : 'SETTLED'}
                    </div>
                  </div>
                </button>
                <div className="flex border-t border-slate-100">
                  <button onClick={(e) => { e.stopPropagation(); startEdit(c); }} className="flex-1 p-2 text-[10px] text-slate-500 hover:bg-slate-50 font-semibold flex items-center justify-center gap-1">
                    <Edit3 size={10}/> Edit
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CustomerDetail({ settings, customer, creditTx, balance, onBack, onUpdate }: {
  settings: AppSettings; customer: Customer; creditTx: CreditTransaction[]; balance: number; onBack: () => void; onUpdate: () => void;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [type, setType] = useState<'credit' | 'payment'>('credit');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [editingTx, setEditingTx] = useState<CreditTransaction | null>(null);

  const sorted = [...creditTx].sort((a, b) => b.timestamp - a.timestamp);
  const totalCredit = creditTx.filter(t => t.type === 'credit').reduce((s, t) => s + t.amount, 0);
  const totalPayment = creditTx.filter(t => t.type === 'payment').reduce((s, t) => s + t.amount, 0);

  const reset = () => { setAmount(''); setDescription(''); setEditingTx(null); setDate(new Date().toISOString().split('T')[0]); };

  const addTransaction = () => {
    const amt = parseFloat(amount);
    if (!amt) return;
    if (editingTx) {
      const updated: CreditTransaction = { ...editingTx, type, amount: amt, description: description.trim() || undefined, date };
      storage.saveCreditTx(creditTx.map(t => t.id === editingTx.id ? updated : t));
    } else {
      const tx: CreditTransaction = {
        id: Date.now().toString(),
        customerId: customer.id,
        type, amount: amt,
        description: description.trim() || undefined,
        date, timestamp: Date.now(),
      };
      storage.saveCreditTx([...creditTx, tx]);
    }
    reset();
    setShowAdd(false);
    onUpdate();
  };

  const removeTransaction = (id: string) => {
    if (!confirm('Delete this entry?')) return;
    storage.saveCreditTx(creditTx.filter(t => t.id !== id));
    onUpdate();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-slate-100"><ArrowLeft size={20}/></button>
        <h1 className="text-2xl font-extrabold text-[#0F172A] truncate">{customer.name}</h1>
      </div>

      <div className={cn("p-5 rounded-2xl text-white",
        balance > 0 ? "bg-gradient-to-br from-rose-500 to-pink-600" :
        balance < 0 ? "bg-gradient-to-br from-emerald-500 to-teal-600" :
        "bg-gradient-to-br from-slate-500 to-slate-700"
      )}>
        <div className="text-xs opacity-80">{balance > 0 ? 'Outstanding' : balance < 0 ? 'Advance' : 'Settled'}</div>
        <div className="text-3xl font-extrabold mt-1">{formatCurrency(Math.abs(balance), settings.currency)}</div>
        {customer.phone && <div className="text-[10px] opacity-80 mt-2">📞 {customer.phone}</div>}
        {customer.email && <div className="text-[10px] opacity-80">✉️ {customer.email}</div>}
        {customer.notes && <div className="text-xs opacity-90 mt-1 italic">"{customer.notes}"</div>}
        {((customer as any).tags || []).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {((customer as any).tags as string[]).map(t => (
              <span key={t} className="text-[10px] bg-white/20 backdrop-blur px-1.5 py-0.5 rounded font-semibold">{t}</span>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="bg-white rounded-2xl border border-slate-200 p-3">
          <div className="text-[10px] font-bold text-rose-600 uppercase">Credit given</div>
          <div className="text-base font-extrabold text-rose-600">{formatCurrency(totalCredit, settings.currency)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-3">
          <div className="text-[10px] font-bold text-emerald-600 uppercase">Payments</div>
          <div className="text-base font-extrabold text-emerald-600">{formatCurrency(totalPayment, settings.currency)}</div>
        </div>
      </div>

      <button onClick={() => { reset(); setShowAdd(true); }} className="w-full p-3 bg-[#0F172A] text-white font-bold rounded-xl flex items-center justify-center gap-2">
        <Plus size={16}/> Add Entry
      </button>

      {showAdd && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 anim-fade-in">
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setType('credit')} className={cn("py-2 rounded-lg font-bold text-sm", type === 'credit' ? "bg-rose-600 text-white" : "bg-slate-100")}>
              + Credit
            </button>
            <button onClick={() => setType('payment')} className={cn("py-2 rounded-lg font-bold text-sm", type === 'payment' ? "bg-emerald-600 text-white" : "bg-slate-100")}>
              − Payment
            </button>
          </div>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount *" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" autoFocus />
          <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
          <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
          <div className="flex gap-2">
            <button onClick={() => { reset(); setShowAdd(false); }} className="flex-1 py-2 rounded-lg border-2 border-slate-200 font-bold">Cancel</button>
            <button onClick={addTransaction} className="flex-1 py-2 rounded-lg bg-[#0F172A] text-white font-bold">{editingTx ? 'Update' : 'Save'}</button>
          </div>
        </div>
      )}

      {sorted.length === 0 ? (
        <div className="p-8 text-center text-slate-500 text-sm">No transactions yet</div>
      ) : (
        <div className="space-y-1.5">
          {sorted.map(t => (
            <div key={t.id} className="bg-white rounded-xl border border-slate-200 p-3 flex items-center gap-3">
              <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center", t.type === 'credit' ? "bg-rose-100 text-rose-600" : "bg-emerald-100 text-emerald-600")}>
                {t.type === 'credit' ? <ArrowUpRight size={16}/> : <ArrowDownRight size={16}/>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">{t.description || (t.type === 'credit' ? 'Credit' : 'Payment')}</div>
                <div className="text-[10px] text-slate-500">{t.date}</div>
              </div>
              <div className={cn("font-bold text-sm shrink-0", t.type === 'credit' ? "text-rose-600" : "text-emerald-600")}>
                {t.type === 'credit' ? '+' : '-'}{formatCurrency(t.amount, settings.currency)}
              </div>
              <div className="flex flex-col gap-1">
                <button onClick={() => { setEditingTx(t); setType(t.type); setAmount(t.amount.toString()); setDescription(t.description || ''); setDate(t.date); setShowAdd(true); }} className="p-1 text-slate-400 hover:text-slate-700">
                  <Edit3 size={12}/>
                </button>
                <button onClick={() => removeTransaction(t.id)} className="p-1 text-slate-400 hover:text-rose-600">
                  <Trash2 size={12}/>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
