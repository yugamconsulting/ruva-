import { useState } from 'react';
import { Sparkles, Mic, Check, ChevronRight, Zap, Users, IndianRupee, TrendingUp, Store, Coffee, Fuel, Car, Church, Lightbulb, Home, Smartphone } from 'lucide-react';
import type { AppSettings, Language } from '../types';
import { LANGUAGE_INFO, FUTURE_LANGUAGES } from '../utils/translations';
import { LanguagePicker } from './LanguagePicker';
import { cn } from '../utils/cn';

interface LandingScreenProps {
  onGetStarted: () => void;
  settings: AppSettings;
  onChangeLang: (l: Language) => void;
}

const FEATURES = [
  { icon: Zap,         title: 'Lightning Fast',  desc: 'Track expenses in under 5 seconds' },
  { icon: IndianRupee, title: 'Made for India',  desc: 'UPI, GST, multi-language built-in' },
  { icon: TrendingUp,  title: 'Smart Insights',  desc: 'Budgets, trends, savings milestones' },
  { icon: Users,       title: 'Privacy First',   desc: 'Your data never leaves your device' },
];

const INDIA_FIRST = [
  { icon: Store,    name: 'Kirana Stores',   desc: 'UPI, cash, credit' },
  { icon: Coffee,   name: 'Tea Stalls',      desc: 'Quick 10₹ entries' },
  { icon: Fuel,     name: 'Petrol Pumps',    desc: 'Full tank tracking' },
  { icon: Car,      name: 'Auto Rickshaw',   desc: 'Fare logging' },
  { icon: Church,   name: 'Temple Donations',desc: 'Pooja expenses' },
  { icon: Lightbulb,name: 'EB / Electricity',desc: 'Monthly bills' },
  { icon: Home,     name: 'Rent',            desc: 'EMI tracking' },
  { icon: Smartphone,name: 'Mobile Recharge',desc: 'Plans & validity' },
];

export function LandingScreen({ onGetStarted, settings, onChangeLang }: LandingScreenProps) {
  const [showAllLangs, setShowAllLangs] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);

  const currentLang = settings.language;
  const langInfo = LANGUAGE_INFO[currentLang];

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col">
      {/* Top bar with logo + language selector */}
      <div className="px-5 pt-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <Logo size={36} />
          <span className="font-extrabold text-xl tracking-tight">RUVA</span>
        </div>
        <button
          onClick={() => setShowLanguageModal(true)}
          className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md text-white text-xs rounded-full px-3 py-1.5 border border-white/20 hover:bg-white/20 transition-colors"
        >
          <span className="text-base">{langInfo?.flag}</span>
          <span className="font-semibold">{langInfo?.nativeName || 'English'}</span>
        </button>
      </div>

      {/* Hero content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center pt-12 pb-8">
        <div className="anim-pop mb-6">
          <Logo size={120} />
        </div>

        <div className="inline-block bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-4">
          #1 Expense Tracker for India
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-3 leading-tight">
          Track Expenses<br/>In 2 Seconds
        </h1>

        <p className="text-base sm:text-lg text-white/80 mb-2 max-w-md">
          The fastest way to log daily expenses. Built for India, available in your language.
        </p>
        <p className="text-sm text-white/50 mb-8">
          No account required. 100% private.
        </p>

        {/* Trust indicators */}
        <div className="flex flex-wrap justify-center gap-2 mb-4">
          <div className="bg-white/5 border border-white/10 rounded-full px-3 py-1.5 text-xs text-white/70">
            💳 No Credit Card Required
          </div>
          <div className="bg-white/5 border border-white/10 rounded-full px-3 py-1.5 text-xs text-white/70">
            🆓 Free Forever
          </div>
          <div className="bg-white/5 border border-white/10 rounded-full px-3 py-1.5 text-xs text-white/70">
            👥 50K+ Users
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="px-5 pb-6">
        <div className="text-center mb-4">
          <h2 className="text-2xl font-extrabold mb-1">Why RUVA?</h2>
          <p className="text-sm text-white/60">Built for Indian spending habits. Designed for speed and simplicity.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={index} className="bg-white/5 backdrop-blur-md rounded-2xl p-3 border border-white/10 hover:bg-white/10 transition-colors">
                <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center mb-2">
                  <Icon size={18} className="text-emerald-400" />
                </div>
                <h3 className="font-bold text-sm mb-0.5">{feature.title}</h3>
                <p className="text-[10px] text-white/60 leading-relaxed">{feature.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Voice Input Languages - by Country */}
      <div className="px-5 pb-6">
        <div className="text-center mb-4">
          <div className="inline-flex items-center gap-1.5 bg-violet-500/20 text-violet-300 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full mb-2">
            <Mic size={10} /> Voice input
          </div>
          <h2 className="text-2xl font-extrabold mb-1">Speak in Your Language</h2>
          <p className="text-sm text-white/60 max-w-md mx-auto">
            Just say "120 rupees tea" or "500 petrol" in any of these languages — RUVA understands, parses, and saves in 2 seconds.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
          {(['en', 'ta', 'hi', 'te', 'kn', 'ml'] as const).map((code) => {
            const info = LANGUAGE_INFO[code];
            if (!info) return null;
            const isActive = currentLang === code;
            return (
              <button
                key={code}
                onClick={() => onChangeLang(code)}
                className={cn(
                  "rounded-2xl p-3 border-2 transition-all text-center",
                  isActive
                    ? "bg-gradient-to-br from-emerald-500/30 to-cyan-500/30 border-emerald-400/50 shadow-lg shadow-emerald-500/20"
                    : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                )}
              >
                <div className="text-3xl mb-1">{info.flag}</div>
                <div className="text-sm font-bold truncate">{info.nativeName}</div>
                <div className="text-[10px] text-white/50 truncate">{info.name}</div>
                {isActive && (
                  <div className="mt-1.5 inline-flex items-center gap-0.5 text-[9px] bg-emerald-500/30 text-emerald-200 px-1.5 py-0.5 rounded-full font-bold">
                    <Check size={8} /> Active
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Show More — expandable */}
        {showAllLangs && (
          <div className="max-w-md mx-auto mt-4 space-y-4 anim-fade-in">
            <div>
              <p className="text-[11px] font-semibold text-white/40 uppercase tracking-wider mb-2 text-center">🌍 Also supported worldwide</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { flag: '🇺🇸', name: 'English', country: 'USA' },
                  { flag: '🇬🇧', name: 'English', country: 'UK' },
                  { flag: '🇦🇺', name: 'English', country: 'Australia' },
                  { flag: '🇨🇦', name: 'English', country: 'Canada' },
                  { flag: '🇸🇬', name: 'English', country: 'Singapore' },
                ].map((l, idx) => (
                  <div key={idx} className="bg-white/5 rounded-xl p-2 border border-white/10 flex items-center gap-2">
                    <span className="text-2xl">{l.flag}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{l.name}</div>
                      <div className="text-[10px] text-white/50">{l.country}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Sparkles size={12} className="text-amber-400" />
                <p className="text-[11px] font-semibold text-amber-300 uppercase tracking-wider">Coming Soon · 2026</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {FUTURE_LANGUAGES.map((lang, idx) => (
                  <div key={idx} className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-xl p-2 border border-amber-500/20 flex items-center gap-2 opacity-70">
                    <span className="text-2xl">{lang.flag}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{lang.name}</div>
                      <div className="text-[10px] text-white/50">{lang.country}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="text-center mt-3">
          <button
            onClick={() => setShowAllLangs(!showAllLangs)}
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
          >
            {showAllLangs ? '↑ Show less' : '↓ Show all supported languages'}
          </button>
        </div>
      </div>

      {/* India-First Section */}
      <div className="px-5 pb-6">
        <div className="text-center mb-4">
          <h2 className="text-2xl font-extrabold mb-1">Built for India 🇮🇳</h2>
          <p className="text-sm text-white/60">Indian-first categories, payments, and habits. No Western templates.</p>
        </div>

        <div className="grid grid-cols-2 gap-2 max-w-md mx-auto">
          {INDIA_FIRST.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="bg-white/5 backdrop-blur-md rounded-xl p-2.5 border border-white/10">
                <div className="text-xl mb-1">{item.icon === Store || item.icon === Coffee || item.icon === Fuel || item.icon === Car || item.icon === Church || item.icon === Lightbulb || item.icon === Home || item.icon === Smartphone ? <Icon size={18} className="text-emerald-400"/> : null}</div>
                <div className="text-xs font-bold mb-0.5">{item.name}</div>
                <div className="text-[10px] text-white/50">{item.desc}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Final CTA - RUVA Navy */}
      <div className="px-5 pb-6">
        <div className="max-w-md mx-auto bg-gradient-to-br from-[#0F172A] to-[#1E40AF] border-2 border-white/20 rounded-3xl p-6 text-center shadow-2xl">
          <h2 className="text-2xl font-extrabold mb-2">Ready to Start Tracking?</h2>
          <p className="text-sm text-white/80 mb-5">
            Join thousands of Indians who track their expenses the smart way. No signup, no fees, no hassle.
          </p>
          <button
            onClick={onGetStarted}
            className="w-full bg-white text-[#0F172A] font-extrabold rounded-2xl py-4 text-base shadow-2xl hover:scale-[1.02] transition-transform flex items-center justify-center gap-2 group"
          >
            Get Started Free
            <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      <div className="text-center text-[10px] text-white/40 pb-6">
        RUVA v1.0.0 · Made with ❤️ in India
      </div>

      {showLanguageModal && (
        <LanguagePicker
          currentCode={currentLang}
          onSelect={(code) => {
            onChangeLang(code as Language);
            setShowLanguageModal(false);
          }}
          onClose={() => setShowLanguageModal(false)}
        />
      )}
    </div>
  );
}

function Logo({ size = 32 }: { size?: number }) {
  return (
    <div style={{ width: size, height: size }} className="rounded-2xl flex items-center justify-center text-white font-extrabold shadow-2xl shadow-blue-900/50">
      <svg viewBox="0 0 40 40" width={size} height={size}>
        <defs>
          <linearGradient id="ruva-landing-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E40AF"/>
            <stop offset="100%" stopColor="#0F172A"/>
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill="url(#ruva-landing-grad)"/>
        <path d="M11 12h3.5v13.2h7.8V28H11V12z" fill="white"/>
        <circle cx="29" cy="14" r="2.2" fill="#10B981"/>
      </svg>
    </div>
  );
}
