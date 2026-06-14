import { useState } from 'react';
import { Plus, Trash2, Bell, Clock, Check } from 'lucide-react';
import type { AppSettings } from '../types';
import { storage } from '../utils/storage';
import { formatCurrency } from '../utils/currency';
import { cn } from '../utils/cn';
import type { CustomerReminder } from '../types';

export function RemindersView({ settings, customers, reminders, onUpdate }: { settings: AppSettings; customers: any[]; reminders: CustomerReminder[]; onUpdate: () => void }) {
  const [showAdd, setShowAdd] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [message, setMessage] = useState('');

  const add = () => {
    const amt = parseFloat(amount);
    if (!customerId || !amt) return;
    const r: CustomerReminder = {
      id: Date.now().toString(),
      customerId, amount: amt, dueDate, message, sent: false, createdAt: Date.now(),
    };
    storage.saveReminders([...reminders, r]);
    setCustomerId(''); setAmount(''); setMessage(''); setShowAdd(false);
    onUpdate();
  };

  const markSent = (id: string) => {
    storage.saveReminders(reminders.map(r => r.id === id ? { ...r, sent: true } : r));
    onUpdate();
  };

  const remove = (id: string) => {
    storage.saveReminders(reminders.filter(r => r.id !== id));
    onUpdate();
  };

  const pending = reminders.filter(r => !r.sent);
  const sent = reminders.filter(r => r.sent);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">Reminders</h1>
        <button onClick={() => setShowAdd(true)} className="bg-green-600 text-white text-sm font-bold rounded-full px-4 py-2 flex items-center gap-1">
          <Plus size={16}/> Add
        </button>
      </div>

      {showAdd && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 anim-fade-in">
          <select value={customerId} onChange={e => setCustomerId(e.target.value)} className="w-full px-3 py-2 rounded-lg border-2 border-slate-200">
            <option value="">Select customer *</option>
            {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount to collect *" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200" />
          <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border-2 border-slate-200" />
          <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Custom message (optional)" rows={2} className="w-full px-3 py-2 rounded-lg border-2 border-slate-200" />
          <div className="flex gap-2">
            <button onClick={() => setShowAdd(false)} className="flex-1 py-2 rounded-lg border">Cancel</button>
            <button onClick={add} className="flex-1 py-2 rounded-lg bg-green-600 text-white font-bold">Save</button>
          </div>
        </div>
      )}

      {pending.length > 0 && (
        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1 mb-2">Pending ({pending.length})</h3>
          <div className="space-y-2">
            {pending.map(r => {
              const cust = customers.find(c => c.id === r.customerId);
              const overdue = new Date(r.dueDate) < new Date();
              return (
                <div key={r.id} className={cn("bg-white rounded-2xl border p-3", overdue ? "border-rose-300" : "border-slate-200")}>
                  <div className="flex items-center justify-between mb-1">
                    <div>
                      <div className="font-bold text-sm">{cust?.name || 'Unknown'}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <Clock size={10}/> {overdue ? '⚠️ Overdue: ' : 'Due: '}{r.dueDate}
                      </div>
                    </div>
                    <div className="font-bold text-rose-600">{formatCurrency(r.amount, settings.currency)}</div>
                  </div>
                  {r.message && <div className="text-xs text-slate-600 italic mb-2">"{r.message}"</div>}
                  <div className="flex gap-1">
                    <button onClick={() => markSent(r.id)} className="text-[10px] px-2 py-1 bg-emerald-100 text-emerald-700 rounded font-semibold flex items-center gap-1">
                      <Check size={10}/> Mark Sent
                    </button>
                    <button onClick={() => remove(r.id)} className="ml-auto p-1 text-slate-400 hover:text-rose-600">
                      <Trash2 size={12}/>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {sent.length > 0 && (
        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1 mb-2">Sent ({sent.length})</h3>
          <div className="space-y-2">
            {sent.map(r => {
              const cust = customers.find(c => c.id === r.customerId);
              return (
                <div key={r.id} className="bg-white rounded-2xl border border-slate-200 p-3 opacity-60">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-sm">{cust?.name || 'Unknown'}</div>
                      <div className="text-xs text-slate-500">Due: {r.dueDate}</div>
                    </div>
                    <div className="font-bold text-sm">{formatCurrency(r.amount, settings.currency)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {reminders.length === 0 && (
        <div className="p-12 text-center text-slate-500">
          <Bell className="mx-auto mb-3 text-slate-300" size={48}/>
          <div>No reminders yet</div>
          <div className="text-xs mt-1">Set payment collection reminders for customers</div>
        </div>
      )}
    </div>
  );
}
