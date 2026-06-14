import { AlertTriangle, X, Sparkles } from 'lucide-react';
import type { BudgetAlert } from '../utils/budget';
import { formatCurrency } from '../utils/currency';
import type { Language } from '../types';
import { cn } from '../utils/cn';

interface BudgetAlertModalProps {
  alert: BudgetAlert;
  language: Language;
  currencyCode: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function BudgetAlertModal({ alert, language, currencyCode, onConfirm, onCancel }: BudgetAlertModalProps) {
  const isCritical = alert.level === 'critical' || alert.level === 'overshot';
  const isOvershot = alert.level === 'overshot';

  return (
    <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center anim-fade-in" onClick={onCancel}>
      <div className={cn(
        "w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 anim-slide-up",
        isCritical && "border-2 border-rose-300"
      )} onClick={e => e.stopPropagation()}>
        {/* Icon */}
        <div className={cn(
          "w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4",
          isOvershot ? "bg-rose-100 text-rose-600" :
          alert.level === 'critical' ? "bg-rose-100 text-rose-600" :
          "bg-amber-100 text-amber-600"
        )}>
          {isOvershot ? <AlertTriangle size={32}/> :
           alert.level === 'critical' ? <AlertTriangle size={32}/> :
           <Sparkles size={32}/>}
        </div>

        {/* Title */}
        <h2 className={cn(
          "text-xl font-extrabold text-center mb-2",
          isOvershot ? "text-rose-900" :
          alert.level === 'critical' ? "text-rose-900" :
          "text-amber-900"
        )}>
          {isOvershot
            ? (language === 'ta' ? 'ஏற்கனவே மீறியது!' : language === 'hi' ? 'पहले से पार!' : 'Already overshot!')
            : alert.level === 'critical'
            ? (language === 'ta' ? 'பட்ஜெட் மீறல்!' : language === 'hi' ? 'बजट पार!' : 'Budget exceeded!')
            : (language === 'ta' ? 'பட்ஜெட் எச்சரிக்கை' : language === 'hi' ? 'बजट चेतावनी' : 'Budget warning')}
        </h2>

        {/* Category chip */}
        <div className="text-center mb-3">
          <span className="inline-block bg-slate-100 text-[#0F172A] text-xs font-bold px-3 py-1 rounded-full">
            {alert.categoryName}
          </span>
        </div>

        {/* Message */}
        <p className="text-sm text-slate-700 text-center mb-4 leading-relaxed">
          {alert.message}
        </p>

        {/* Numbers */}
        <div className="bg-slate-50 rounded-2xl p-3 space-y-1.5 mb-5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-500">Monthly budget</span>
            <span className="font-bold text-[#0F172A]">{formatCurrency(alert.budget, currencyCode)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-slate-500">Already spent</span>
            <span className="font-bold text-[#0F172A]">{formatCurrency(alert.currentSpent, currencyCode)}</span>
          </div>
          <div className="flex justify-between text-xs border-t border-slate-200 pt-1.5">
            <span className="text-slate-500">After this entry</span>
            <span className={cn("font-bold tabular-nums", alert.overshotBy > 0 ? "text-rose-600" : "text-[#0F172A]")}>
              {alert.remainingAfter >= 0
                ? `${formatCurrency(alert.remainingAfter, currencyCode)} left`
                : `${formatCurrency(-alert.remainingAfter, currencyCode)} OVER`
              }
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onCancel}
            className="py-3 rounded-xl border-2 border-slate-200 text-slate-700 font-bold hover:bg-slate-50"
          >
            ← Reduce amount
          </button>
          <button
            onClick={onConfirm}
            className={cn(
              "py-3 rounded-xl text-white font-bold",
              isOvershot ? "bg-rose-600 hover:bg-rose-700" :
              alert.level === 'critical' ? "bg-rose-600 hover:bg-rose-700" :
              "bg-amber-500 hover:bg-amber-600"
            )}
          >
            Save anyway
          </button>
        </div>

        <button onClick={onCancel} className="absolute top-3 right-3 p-2 text-slate-400 hover:text-slate-700">
          <X size={20}/>
        </button>
      </div>
    </div>
  );
}
