import { useState } from 'react';
import { Plus, Trash2, Package, AlertTriangle, Edit3, TrendingUp, X, Tag } from 'lucide-react';
import type { AppSettings, InventoryItem } from '../types';
import { storage } from '../utils/storage';
import { formatCurrency } from '../utils/currency';
import { cn } from '../utils/cn';

const CATEGORIES = ['Electronics', 'Grocery', 'Clothing', 'Beverages', 'Bakery', 'Stationery', 'Cosmetics', 'Other'];

export function InventoryView({ settings, items, onUpdate }: { settings: AppSettings; items: InventoryItem[]; onUpdate: () => void }) {
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [restockItem, setRestockItem] = useState<InventoryItem | null>(null);
  const [filter, setFilter] = useState<'all' | 'low'>('all');

  const [name, setName] = useState('');
  const [unit, setUnit] = useState('pcs');
  const [costPrice, setCostPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [stock, setStock] = useState('');
  const [threshold, setThreshold] = useState('5');
  const [category, setCategory] = useState('Other');
  const [restockQty, setRestockQty] = useState('');

  const reset = () => {
    setName(''); setUnit('pcs'); setCostPrice(''); setSellingPrice('');
    setStock(''); setThreshold('5'); setCategory('Other'); setEditing(null);
  };

  const add = () => {
    const cp = parseFloat(costPrice);
    const sp = parseFloat(sellingPrice);
    const st = parseFloat(stock);
    if (!name || isNaN(cp) || isNaN(sp) || isNaN(st)) return;
    const item: InventoryItem = {
      id: editing?.id || Date.now().toString(),
      name, unit, costPrice: cp, sellingPrice: sp,
      stock: st, lowStockThreshold: parseFloat(threshold) || 5,
      category, createdAt: editing?.createdAt || Date.now(),
    };
    storage.saveInventory(editing
      ? items.map(i => i.id === item.id ? item : i)
      : [...items, item]);
    reset();
    setShowAdd(false);
    onUpdate();
  };

  const remove = (id: string) => {
    if (!confirm('Delete this item?')) return;
    storage.saveInventory(items.filter(i => i.id !== id));
    onUpdate();
  };

  const restock = () => {
    if (!restockItem || !restockQty) return;
    const qty = parseFloat(restockQty);
    if (isNaN(qty) || qty <= 0) return;
    const updated = { ...restockItem, stock: restockItem.stock + qty };
    storage.saveInventory(items.map(i => i.id === updated.id ? updated : i));
    setRestockItem(null);
    setRestockQty('');
    onUpdate();
  };

  const startEdit = (item: InventoryItem) => {
    setEditing(item);
    setName(item.name); setUnit(item.unit); setCostPrice(item.costPrice.toString());
    setSellingPrice(item.sellingPrice.toString()); setStock(item.stock.toString());
    setThreshold(item.lowStockThreshold.toString()); setCategory(item.category || 'Other');
    setShowAdd(true);
  };

  const filtered = filter === 'all'
    ? items
    : items.filter(i => i.stock <= i.lowStockThreshold);

  const totalValue = items.reduce((s, i) => s + i.stock * i.costPrice, 0);
  const totalPotential = items.reduce((s, i) => s + i.stock * i.sellingPrice, 0);
  const totalMargin = totalPotential - totalValue;
  const avgMarginPct = totalValue > 0 ? (totalMargin / totalValue) * 100 : 0;
  const totalUnits = items.reduce((s, i) => s + i.stock, 0);
  const lowStock = items.filter(i => i.stock <= i.lowStockThreshold).length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-[#0F172A]">Inventory</h1>
        <button onClick={() => { reset(); setShowAdd(true); }} className="bg-[#0F172A] text-white text-sm font-bold rounded-full px-4 py-2 flex items-center gap-1">
          <Plus size={16}/> Add
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="bg-[#0F172A] text-white p-3 rounded-2xl">
          <div className="text-[10px] opacity-80 uppercase font-bold tracking-wider">Stock value</div>
          <div className="text-base font-extrabold mt-0.5 tabular-nums">{formatCurrency(totalValue, settings.currency)}</div>
          <div className="text-[9px] opacity-60 mt-0.5">{totalUnits} units</div>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-2xl">
          <div className="text-[10px] text-emerald-700 uppercase font-bold tracking-wider">Potential revenue</div>
          <div className="text-base font-extrabold text-emerald-900 mt-0.5 tabular-nums">{formatCurrency(totalPotential, settings.currency)}</div>
          <div className="text-[9px] text-emerald-700 mt-0.5">{avgMarginPct.toFixed(0)}% avg margin</div>
        </div>
      </div>

      {lowStock > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle size={14} className="text-amber-600"/>
            <span className="font-bold text-amber-900 text-sm">{lowStock} low-stock item{lowStock !== 1 ? 's' : ''}</span>
          </div>
          <p className="text-[10px] text-amber-800">Tap a low-stock item to restock.</p>
        </div>
      )}

      <div className="flex gap-2">
        <button onClick={() => setFilter('all')} className={cn("px-3 py-1.5 rounded-full text-xs font-semibold", filter === 'all' ? "bg-[#0F172A] text-white" : "bg-white border border-slate-200 text-slate-600")}>
          All ({items.length})
        </button>
        <button onClick={() => setFilter('low')} className={cn("px-3 py-1.5 rounded-full text-xs font-semibold", filter === 'low' ? "bg-amber-500 text-white" : "bg-white border border-slate-200 text-slate-600")}>
          Low Stock ({lowStock})
        </button>
      </div>

      {showAdd && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 anim-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-[#0F172A]">{editing ? 'Edit' : 'New'} Item</h3>
            <button onClick={() => { reset(); setShowAdd(false); }} className="p-1 text-slate-400"><X size={16}/></button>
          </div>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Item name *" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" autoFocus />
          <div className="grid grid-cols-2 gap-2">
            <select value={category} onChange={e => setCategory(e.target.value)} className="px-3 py-2 rounded-lg border-2 border-slate-200 text-sm">
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <select value={unit} onChange={e => setUnit(e.target.value)} className="px-3 py-2 rounded-lg border-2 border-slate-200 text-sm">
              {['pcs', 'kg', 'g', 'ltr', 'ml', 'box', 'dozen', 'm', 'sq.ft'].map(u => <option key={u}>{u}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" value={costPrice} onChange={e => setCostPrice(e.target.value)} placeholder="Cost price *" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
            <input type="number" value={sellingPrice} onChange={e => setSellingPrice(e.target.value)} placeholder="Selling price *" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" value={stock} onChange={e => setStock(e.target.value)} placeholder="Stock qty *" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
            <input type="number" value={threshold} onChange={e => setThreshold(e.target.value)} placeholder="Low-stock at" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
          </div>
          <div className="flex gap-2">
            <button onClick={() => { reset(); setShowAdd(false); }} className="flex-1 py-2 rounded-lg border-2 border-slate-200 font-bold">Cancel</button>
            <button onClick={add} className="flex-1 py-2 rounded-lg bg-[#0F172A] text-white font-bold">{editing ? 'Update' : 'Save'}</button>
          </div>
        </div>
      )}

      {restockItem && (
        <div className="bg-white rounded-2xl border-2 border-emerald-300 p-4 space-y-3 anim-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-emerald-900 flex items-center gap-2">
              <TrendingUp size={16}/> Restock: {restockItem.name}
            </h3>
            <button onClick={() => { setRestockItem(null); setRestockQty(''); }} className="p-1 text-slate-400"><X size={16}/></button>
          </div>
          <div className="text-xs text-slate-600">Current stock: <span className="font-bold">{restockItem.stock} {restockItem.unit}</span></div>
          <input type="number" value={restockQty} onChange={e => setRestockQty(e.target.value)} placeholder={`Quantity to add (${restockItem.unit})`} className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" autoFocus />
          <div className="flex gap-2">
            <button onClick={() => { setRestockItem(null); setRestockQty(''); }} className="flex-1 py-2 rounded-lg border-2 border-slate-200 font-bold">Cancel</button>
            <button onClick={restock} className="flex-1 py-2 rounded-lg bg-emerald-600 text-white font-bold">+ Add Stock</button>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="p-12 text-center text-slate-500">
          <Package className="mx-auto mb-3 text-slate-300" size={48}/>
          <div>{items.length === 0 ? 'No items yet' : 'No low-stock items'}</div>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(i => {
            const isLow = i.stock <= i.lowStockThreshold;
            const margin = i.sellingPrice - i.costPrice;
            const marginPct = i.costPrice > 0 ? (margin / i.costPrice) * 100 : 0;
            return (
              <div key={i.id} className={cn("bg-white rounded-2xl border p-3", isLow ? "border-amber-300" : "border-slate-200")}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm text-[#0F172A] truncate">{i.name}</div>
                    {i.category && <div className="text-[10px] text-slate-500 flex items-center gap-1"><Tag size={9}/> {i.category}</div>}
                  </div>
                  <div className="flex gap-0.5 shrink-0">
                    <button onClick={() => setRestockItem(i)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded" title="Restock">
                      <TrendingUp size={13}/>
                    </button>
                    <button onClick={() => startEdit(i)} className="p-1.5 text-slate-400 hover:text-slate-700 rounded" title="Edit">
                      <Edit3 size={13}/>
                    </button>
                    <button onClick={() => remove(i.id)} className="p-1.5 text-slate-400 hover:text-rose-600 rounded" title="Delete">
                      <Trash2 size={13}/>
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[10px]">
                  <div className="flex gap-3">
                    <div>
                      <span className="text-slate-500">Stock:</span>{' '}
                      <span className={cn("font-bold", isLow ? "text-rose-600" : "text-[#0F172A]")}>{i.stock} {i.unit}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Cost:</span>{' '}
                      <span className="font-bold">{formatCurrency(i.costPrice, settings.currency)}</span>
                    </div>
                  </div>
                  <div className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded",
                    marginPct > 20 ? "bg-emerald-100 text-emerald-700" :
                    marginPct > 0 ? "bg-amber-100 text-amber-700" :
                    "bg-rose-100 text-rose-700"
                  )}>
                    {marginPct.toFixed(0)}% margin
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
