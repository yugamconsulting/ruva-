import { useState, useEffect } from 'react';
import { X, Search, Check, Sparkles, Trash2 } from 'lucide-react';
import { type Category, DEFAULT_CATEGORIES, getCategoryName } from '../types';
import { type Language } from '../types';
import { setCategoryBudget, getCategoryBudgets, deleteCategoryBudget } from '../utils/budget';

interface AddBudgetModalProps {
  language: Language;
  currencyCode: string;
  onClose: () => void;
  onSaved: () => void;
  editCategoryId?: string | null;
}

export function AddBudgetModal({ language, currencyCode, onClose, onSaved, editCategoryId }: AddBudgetModalProps) {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<Category | null>(null);
  const [amount, setAmount] = useState('');
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const CATEGORY_GROUPS_ORDER = [
    'food', 'transport', 'housing', 'shopping', 'health',
    'education', 'entertainment', 'personal', 'financial', 'religious', 'misc',
  ];

  const existingBudgets = getCategoryBudgets();
  const existingIds = new Set(existingBudgets.map(b => b.categoryId));

  // If editing, prefill the category and amount
  useEffect(() => {
    if (editCategoryId) {
      const cat = DEFAULT_CATEGORIES.find(c => c.id === editCategoryId);
      if (cat) {
        setSelectedCat(cat);
        const existing = existingBudgets.find(b => b.categoryId === editCategoryId);
        if (existing) setAmount(existing.amount.toString());
      }
    }
  }, [editCategoryId]);

  const filtered = search
    ? DEFAULT_CATEGORIES.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.id.toLowerCase().includes(search.toLowerCase())
      )
    : DEFAULT_CATEGORIES.filter(c => CATEGORY_GROUPS_ORDER.includes(c.group || 'misc'));

  const handleSave = () => {
    if (!selectedCat || !amount) return;
    setCategoryBudget(selectedCat.id, parseFloat(amount) || 0);
    setSaved(true);
    onSaved();
    setTimeout(() => onClose(), 600);
  };

  const handleDelete = () => {
    if (!selectedCat) return;
    deleteCategoryBudget(selectedCat.id);
    onSaved();
    onClose();
  };

  useEffect(() => {
    if (selectedCat && !editCategoryId) {
      const existing = getCategoryBudgets().find(b => b.categoryId === selectedCat.id);
      if (existing) setAmount(existing.amount.toString());
    }
  }, [selectedCat, editCategoryId]);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] flex flex-col anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-[#0F172A]">
            {selectedCat ? `${editCategoryId || existingIds.has(selectedCat.id) ? 'Edit' : 'Set'} budget for ${getCategoryName(selectedCat, language)}` : 'Add category budget'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full"><X size={20} /></button>
        </div>

        {saved && (
          <div className="mb-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 anim-fade-in">
            <Sparkles size={16} className="text-emerald-600"/>
            <span className="text-sm font-semibold text-emerald-700">Budget saved! You'll get alerts at 80% & 100%.</span>
          </div>
        )}

        {!selectedCat ? (
          <>
            <div className="relative mb-3">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search categories..."
                className="w-full pl-9 pr-3 py-2.5 bg-slate-100 rounded-xl outline-none text-sm"
                autoFocus
              />
            </div>
            <div className="flex-1 overflow-y-auto -mx-1 px-1">
              <div className="grid grid-cols-4 gap-2">
                {filtered.map(cat => {
                  const hasBudget = existingIds.has(cat.id);
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCat(cat)}
                      className="relative flex flex-col items-center gap-1 p-2.5 rounded-xl border border-slate-200 hover:border-[#0F172A] hover:bg-slate-50 transition-all"
                    >
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                        style={{ backgroundColor: cat.color + '25' }}
                      >
                        {cat.icon}
                      </div>
                      <span className="text-[10px] font-medium text-slate-700 text-center leading-tight line-clamp-2">
                        {getCategoryName(cat, language)}
                      </span>
                      {hasBudget && (
                        <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full" />
                      )}
                    </button>
                  );
                })}
              </div>
              {filtered.length === 0 && (
                <p className="text-center text-sm text-slate-500 py-4">No categories match</p>
              )}
            </div>
            <p className="text-[10px] text-slate-500 text-center mt-2">
              <span className="inline-block w-2 h-2 bg-emerald-500 rounded-full mr-1" />
              = already has a budget (tap to edit)
            </p>
          </>
        ) : confirmDelete ? (
          <div className="space-y-3">
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-center">
              <Trash2 className="mx-auto mb-2 text-rose-600" size={28}/>
              <p className="font-bold text-rose-900">Delete this budget?</p>
              <p className="text-xs text-rose-700 mt-1">
                {getCategoryName(selectedCat, language)} budget will be removed. Past expenses are unaffected.
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setConfirmDelete(false)} className="flex-1 py-3 rounded-xl border-2 border-slate-200 font-bold">
                Cancel
              </button>
              <button onClick={handleDelete} className="flex-1 py-3 rounded-xl bg-rose-600 text-white font-bold">
                Delete
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-xl shrink-0"
                style={{ backgroundColor: selectedCat.color + '25' }}
              >
                {selectedCat.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[#0F172A]">{getCategoryName(selectedCat, language)}</p>
                {existingIds.has(selectedCat.id) && (
                  <p className="text-[10px] text-amber-600">Editing existing budget</p>
                )}
              </div>
              {existingIds.has(selectedCat.id) && (
                <button onClick={() => setConfirmDelete(true)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-full" title="Delete budget">
                  <Trash2 size={16}/>
                </button>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Monthly limit *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">{currencyCode === 'INR' ? '₹' : '$'}</span>
                <input
                  type="number"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="0"
                  className="w-full pl-8 pr-3 py-3 border-2 border-slate-200 rounded-xl focus:border-[#0F172A] focus:outline-none"
                  autoFocus
                />
              </div>
              <p className="text-[10px] text-slate-500 mt-1">You'll get alerts when you hit 80% and 100% of this limit</p>
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={() => setSelectedCat(null)} className="px-5 py-3 bg-slate-100 text-slate-700 rounded-xl font-medium">
                Back
              </button>
              <button
                onClick={handleSave}
                disabled={!amount || parseFloat(amount) <= 0}
                className="flex-1 py-3 bg-[#0F172A] text-white rounded-xl font-medium disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                <Check size={16} /> {existingIds.has(selectedCat.id) ? 'Update budget' : 'Save budget'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
