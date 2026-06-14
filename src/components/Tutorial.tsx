import { useState } from 'react';
import { X, ChevronRight, ChevronLeft, Sparkles, Home, Plus, BarChart3, Bell, Globe, Calendar as CalendarIcon, Users } from 'lucide-react';
import { cn } from '../utils/cn';

interface TutorialProps {
  onClose: () => void;
}

const STEPS = [
  { icon: Home, emoji: '👋', title: 'Welcome to RUVA', description: 'Your personal expense tracker, built for India. This quick tour will show you around.' },
  { icon: Plus, emoji: '➕', title: 'Add expenses fast', description: 'Tap the + button anywhere to log. Type naturally like "Swiggy 250" or tap the 🎤 mic to speak.' },
  { icon: BarChart3, emoji: '📊', title: 'Budgets auto-add up', description: 'Set per-category budgets in More → Sub-budgets. Your monthly budget = sum of all of them.' },
  { icon: Bell, emoji: '🔔', title: 'Alerts when you need them', description: 'The bell shows overspent categories, EMI due dates, customer reminders — all in one place.' },
  { icon: Globe, emoji: '🌐', title: '6 Indian languages', description: 'Full UI in English, Tamil, Hindi, Telugu, Kannada, Malayalam. Tap the language pill to switch.' },
  { icon: Sparkles, emoji: '🎉', title: 'Earn rewards', description: 'Save money to unlock 8 milestones — from "treat yourself to chai" (₹500) to "₹1 Lakh club" (₹1,00,000).' },
  { icon: CalendarIcon, emoji: '📅', title: 'Calendar & Trends', description: 'See when you spend. Click any day to see that day\'s transactions, or open Trends for a 14-day chart.' },
  { icon: Users, emoji: '🛍️', title: 'Business mode extras', description: 'Switch to Business mode for customers, petty cash, loans, cheques, inventory, GST, reminders.' },
];

export function Tutorial({ onClose }: TutorialProps) {
  const [step, setStep] = useState(0);
  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const next = () => step < STEPS.length - 1 ? setStep(s => s + 1) : onClose();
  const prev = () => step > 0 ? setStep(s => s - 1) : onClose();

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-4 anim-fade-in" onClick={onClose}>
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden anim-slide-up" onClick={e => e.stopPropagation()}>
        <div className="bg-gradient-to-br from-[#0F172A] to-[#1E40AF] text-white p-6 text-center relative">
          <button onClick={onClose} className="absolute top-3 right-3 p-2 text-white/70 hover:text-white">
            <X size={20}/>
          </button>
          <div className="text-5xl mb-2 anim-pop">{current.emoji}</div>
          <div className="text-[10px] uppercase tracking-widest text-white/60 font-bold">Step {step + 1} of {STEPS.length}</div>
          <h2 className="text-2xl font-extrabold mt-1">{current.title}</h2>
        </div>

        <div className="p-5">
          <p className="text-sm text-slate-600 leading-relaxed mb-5">{current.description}</p>

          {/* Step indicators */}
          <div className="flex gap-1 mb-4">
            {STEPS.map((_, i) => (
              <div key={i} className={cn("h-1 flex-1 rounded-full transition-all", i === step ? "bg-[#0F172A]" : i < step ? "bg-slate-400" : "bg-slate-200")} />
            ))}
          </div>

          <div className="flex gap-2">
            <button onClick={prev} className="px-4 py-3 rounded-xl border-2 border-slate-200 font-bold flex items-center gap-1">
              <ChevronLeft size={16}/> Back
            </button>
            <button onClick={next} className="flex-1 py-3 rounded-xl bg-[#0F172A] text-white font-bold flex items-center justify-center gap-1">
              {isLast ? 'Done 🎉' : 'Next'} <ChevronRight size={16}/>
            </button>
          </div>

          <button onClick={onClose} className="w-full mt-2 text-[10px] text-slate-400 hover:text-slate-600">
            Skip tutorial
          </button>
        </div>
      </div>
    </div>
  );
}
