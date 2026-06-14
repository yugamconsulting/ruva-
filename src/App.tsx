import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Home, BarChart3, Settings as SettingsIcon, Plus, X, TrendingUp, LineChart, LayoutGrid,
  List, Trash2, Wallet, Users, Sun, Moon, ChevronRight,
  ArrowUpRight, ArrowDownRight, ChevronLeft, Download, Edit3, Search, Sparkles,
  IndianRupee, CreditCard, Bell,
  Briefcase, User, Save
} from 'lucide-react';
import {
  type Expense, type AppSettings, type Language, type AppMode, type BusinessType, type PaymentMethod,
  type Customer, type CreditTransaction, type PettyCashEntry, type Loan, type CategoryBudget,
  type RecurringExpense, DEFAULT_CATEGORIES, getCategoryName, CATEGORY_KEYWORDS, PAYMENT_METHODS,
} from './types';
import { storage, getDailySummary, getCurrentMonthSummary, applyTheme, applyDirectionToRoot } from './utils/storage';
import { getCategoryBudgetStatuses } from './utils/budget';
import { formatCurrency } from './utils/currency';
import { t as tr } from './utils/translations';
import { cn } from './utils/cn';
import { Dashboard } from './components/Dashboard';
import { AddBudgetModal } from './components/AddBudgetModal';
import { LandingScreen as RUVALanding } from './components/LandingScreen';
import { CustomerLedger as RUVACustomerLedger } from './components/CustomerLedger';
import { ChequeRegister } from './components/ChequeRegister';
import { InventoryView as RUVAInventory } from './components/InventoryView';
import { GSTView } from './components/GSTView';
import { RemindersView } from './components/RemindersView';
import { CalendarView as StandaloneCalendar } from './components/CalendarView';
import { BusinessDashboard } from './components/BusinessDashboard';
import { SpotlightModal } from './components/SpotlightModal';
import { QuickAddExpense as RUVAQuickAdd } from './components/QuickAddExpense';
import { LoansView as RUVALoans } from './components/LoansView';
import { PettyCashTab } from './components/PettyCashTab';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Tutorial } from './components/Tutorial'; void Tutorial;
import { OvershotDetailModal } from './components/OvershotDetailModal';
import { DataExportImport } from './components/DataExportImport';
import { DailyClosing } from './components/DailyClosing';
import { NotificationCenter } from './components/NotificationCenter';
import { SalaryAutoDetect } from './components/SalaryAutoDetect';

type Tab = 'home' | 'expenses' | 'reports' | 'trends' | 'more' | 'settings' | 'customers' | 'petty' | 'loans' | 'cheques' | 'inventory' | 'gst' | 'reminders' | 'calendar' | 'recurring';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [creditTx, setCreditTx] = useState<CreditTransaction[]>([]);
  const [pettyEntries, setPettyEntries] = useState<PettyCashEntry[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [categoryBudgets, setCategoryBudgets] = useState<CategoryBudget[]>([]);
  const [recurring, setRecurring] = useState<RecurringExpense[]>([]);
  const [cheques, setCheques] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [reminders, setReminders] = useState<any[]>([]);
  const [showSpotlight, setShowSpotlight] = useState(false);
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());
  const [overshotModal, setOvershotModal] = useState<{ categoryId: string; categoryName: string; budget: number } | null>(null);
  const [showDataExport, setShowDataExport] = useState(false);
  const [showDailyClosing, setShowDailyClosing] = useState(false);
  const [editBudgetId, setEditBudgetId] = useState<string | null>(null);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [salaryDetect, setSalaryDetect] = useState<{ amount: number; description: string; date: string; category: string; paymentMethod: any; id: string } | null>(null);
  const [settings, setSettings] = useState<AppSettings>({
    language: 'en', currency: 'INR', theme: 'light', showAds: false, userName: '', appMode: 'personal',
  });
  const [showLanding, setShowLanding] = useState(!storage.isLandingSeen());
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showModeSelection, setShowModeSelection] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [showAddBudget, setShowAddBudget] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setSettings(storage.getSettings());
    setExpenses(storage.getExpenses());
    setCustomers(storage.getCustomers());
    setCreditTx(storage.getCreditTx());
    setPettyEntries(storage.getPetty());
    setLoans(storage.getLoans());
    setCategoryBudgets(storage.getCategoryBudgets());
    setRecurring(storage.getRecurring());
    setCheques(storage.getCheques());
    setInventory(storage.getInventory());
    setReminders(storage.getReminders());

    // Spotlight modal at end of month
    const today = new Date();
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    if (today.getDate() === lastDay) {
      const lastShown = localStorage.getItem('ruva_spotlight_last');
      const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
      if (lastShown !== currentMonth) {
        setShowSpotlight(true);
        localStorage.setItem('ruva_spotlight_last', currentMonth);
      }
    }

    if (!storage.isOnboardingComplete() && storage.isLandingSeen()) {
      setShowOnboarding(true);
    }
    // Seed sample recurring expenses on first run (matches original)
    if (storage.getRecurring().length === 0) {
      const today = new Date();
      const samples: RecurringExpense[] = [
        { id: 'r1', amount: 15000, description: 'Monthly Rent', category: 'rent', paymentMethod: 'upi', frequency: 'monthly', startDate: today.toISOString().split('T')[0], active: true },
        { id: 'r2', amount: 2500, description: 'Electricity Bill', category: 'eb-bill', paymentMethod: 'upi', frequency: 'monthly', startDate: today.toISOString().split('T')[0], active: true },
        { id: 'r3', amount: 999, description: 'WiFi Recharge', category: 'internet-bill', paymentMethod: 'upi', frequency: 'monthly', startDate: today.toISOString().split('T')[0], active: true },
      ];
      storage.saveRecurring(samples);
      setRecurring(samples);
    }
  }, []);

  useEffect(() => {
    applyTheme(settings.theme);
    applyDirectionToRoot(settings.language);
  }, [settings.theme, settings.language]);

  const notificationCount = useMemo(() => {
    const overshot = getCategoryBudgetStatuses().filter(s => s.isOver).length;
    return overshot;
  }, [refreshKey]);

  const refreshData = useCallback(() => {
    setExpenses(storage.getExpenses());
    setCustomers(storage.getCustomers());
    setCreditTx(storage.getCreditTx());
    setPettyEntries(storage.getPetty());
    setLoans(storage.getLoans());
    setCategoryBudgets(storage.getCategoryBudgets());
    setRecurring(storage.getRecurring());
    setCheques(storage.getCheques());
    setInventory(storage.getInventory());
    setReminders(storage.getReminders());
    setRefreshKey(k => k + 1);
  }, []);

  const handleSettingsChange = (newSettings: AppSettings) => {
    setSettings(newSettings);
    storage.saveSettings(newSettings);
  };

  const handleGetStarted = () => {
    storage.setLandingSeen();
    setShowLanding(false);
    if (!storage.isOnboardingComplete()) {
      setShowOnboarding(true);
    }
  };

  const handleOnboardingComplete = (data: { language: string; currency: string; userName: string }) => {
    const newSettings: AppSettings = {
      ...settings,
      language: data.language as Language,
      currency: data.currency,
      userName: data.userName,
    };
    handleSettingsChange(newSettings);
    setShowOnboarding(false);
    setShowModeSelection(true);
  };

  const handleModeSelected = (mode: AppMode, businessType?: BusinessType, businessName?: string) => {
    const newSettings: AppSettings = {
      ...settings,
      appMode: mode,
      businessType: businessType,
      businessName: businessName,
    };
    handleSettingsChange(newSettings);
    storage.setOnboardingComplete();
    setShowModeSelection(false);
  };

  const dailySummary = useMemo(() => getDailySummary(new Date(), expenses), [expenses, refreshKey]);
  const monthlySummary = useMemo(() => getCurrentMonthSummary(expenses), [expenses, refreshKey]);

  if (showLanding) return <RUVALanding onGetStarted={handleGetStarted} settings={settings} onChangeLang={(lang) => handleSettingsChange({ ...settings, language: lang })} />;
  if (showOnboarding) return <Onboarding onComplete={handleOnboardingComplete} />;
  if (showModeSelection) return <ModeSelection onSelect={handleModeSelected} userName={settings.userName || 'there'} />;

  const isBusinessMode = settings.appMode === 'business';

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        if (isBusinessMode) {
          return <BusinessDashboard
            settings={settings}
            customers={customers}
            creditTx={creditTx}
            pettyEntries={pettyEntries}
            expenses={expenses}
            reminders={reminders}
            refreshKey={refreshKey}
            onAddClick={() => { setEditingExpense(null); setShowAddModal(true); }}
            onSeeAll={() => setActiveTab('expenses')}
            onCustomers={() => setActiveTab('customers')}
            onPetty={() => setActiveTab('petty')}
          />;
        }
        return <Dashboard
          settings={settings}
          dailySummary={dailySummary}
          monthlySummary={monthlySummary}
          expenses={expenses}
          refreshKey={refreshKey}
          categoryBudgets={categoryBudgets}
          onAddClick={() => { setEditingExpense(null); setShowAddModal(true); }}
          onSeeAll={() => setActiveTab('expenses')}
          onAddBudget={() => setShowAddBudget(true)}
          onDismissAlert={(catId) => setDismissedAlerts(prev => new Set(prev).add(catId))}
          dismissedAlerts={dismissedAlerts}
          onViewOvershot={(catId, name, budget) => setOvershotModal({ categoryId: catId, categoryName: name, budget })}
        />;
      case 'expenses':
        return <ExpensesView
          settings={settings}
          expenses={expenses}
          onAddClick={() => { setEditingExpense(null); setShowAddModal(true); }}
          onDelete={(id) => { storage.deleteExpense(id); refreshData(); }}
          onEdit={(e) => { setEditingExpense(e); setShowAddModal(true); }}
        />;
      case 'reports':
        return <ReportsView settings={settings} expenses={expenses} monthlySummary={monthlySummary} />;
      case 'trends':
        return <TrendsView settings={settings} expenses={expenses} />;
      case 'more':
        return <MoreView
          settings={settings}
          isBusinessMode={isBusinessMode}
          onNav={setActiveTab}
          onSwitchMode={() => {
            handleSettingsChange({ ...settings, appMode: (isBusinessMode ? 'personal' : 'business') as AppMode });
            setActiveTab('home');
          }}
          onSettings={() => setActiveTab('settings')}
          categoryBudgets={categoryBudgets}
          expenses={expenses}
          onAddBudget={() => setShowAddBudget(true)}
          onDailyClose={() => setShowDailyClosing(true)}
          onDataExport={() => setShowDataExport(true)}
          onEditBudget={(id) => { setEditBudgetId(id); setShowAddBudget(true); }}
        />;
      case 'settings':
        return <SettingsView settings={settings} onChange={handleSettingsChange} isBusinessMode={isBusinessMode} onNav={(t) => setActiveTab(t as Tab)} onShowTutorial={() => setShowTutorial(true)} />;
      case 'customers':
        return <RUVACustomerLedger settings={settings} customers={customers} creditTx={creditTx} onUpdate={refreshData} onBack={() => setActiveTab('home')} />;
      case 'petty':
        return <PettyCashTab settings={settings} entries={pettyEntries} onUpdate={refreshData} />;
      case 'loans':
        return <RUVALoans settings={settings} loans={loans} onUpdate={refreshData}
          onAddExpense={(e) => { storage.addExpense(e); refreshData(); }} />;
      case 'cheques':
        return <ChequeRegister settings={settings} cheques={cheques} customers={customers} onUpdate={refreshData} />;
      case 'inventory':
        return <RUVAInventory settings={settings} items={inventory} onUpdate={refreshData} />;
      case 'gst':
        return <GSTView settings={settings} expenses={expenses} />;
      case 'reminders':
        return <RemindersView settings={settings} customers={customers} reminders={reminders} onUpdate={refreshData} />;
      case 'calendar':
        return <StandaloneCalendar settings={settings} expenses={expenses}
          onAddClick={(date) => {
            setEditingExpense({ ...({} as Expense), date } as Expense);
            setShowAddModal(true);
          }}
          onExpenseClick={(e) => {
            setEditingExpense(e);
            setShowAddModal(true);
          }} />;
      case 'recurring':
        return <RecurringView settings={settings} recurring={recurring} onUpdate={refreshData} onLog={(r) => {
          const exp: Expense = {
            id: Date.now().toString(),
            amount: r.amount,
            description: r.description,
            category: r.category,
            date: new Date().toISOString().split('T')[0],
            timestamp: Date.now(),
            paymentMethod: r.paymentMethod,
            type: 'expense',
            isRecurring: true,
          };
          storage.addExpense(exp);
          // Update lastAdded on the recurring entry
          storage.updateRecurring({ ...r, lastAdded: new Date().toISOString().split('T')[0] });
          refreshData();
        }} />;
      default:
        return null;
    }
  };

  const isDark = settings.theme === 'dark';
  const bgMain = isDark ? 'bg-slate-950' : 'bg-slate-50';
  const textMain = isDark ? 'text-slate-100' : 'text-slate-900';
  const headerBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const navBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-500';

  const navItems: { id: Tab; icon: any; label: string }[] = isBusinessMode
    ? [
        { id: 'home', icon: Home, label: tr('home', settings.language) },
        { id: 'customers', icon: Users, label: tr('customers', settings.language) },
        { id: 'petty', icon: Wallet, label: tr('petty', settings.language) },
        { id: 'reports', icon: BarChart3, label: tr('reports', settings.language) },
        { id: 'more', icon: LayoutGrid, label: tr('more', settings.language) },
        { id: 'settings', icon: SettingsIcon, label: tr('settings', settings.language) },
      ]
    : [
        { id: 'home', icon: Home, label: tr('home', settings.language) },
        { id: 'expenses', icon: List, label: tr('expenses', settings.language) },
        { id: 'reports', icon: BarChart3, label: tr('reports', settings.language) },
        { id: 'trends', icon: LineChart, label: tr('trends', settings.language) },
        { id: 'more', icon: LayoutGrid, label: tr('more', settings.language) },
        { id: 'settings', icon: SettingsIcon, label: tr('settings', settings.language) },
      ];

  return (
    <div className={cn("min-h-screen flex flex-col", bgMain, textMain)}>
      <header className={cn("border-b sticky top-0 z-30 safe-top", headerBg)}>
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo size={32} />
            {isBusinessMode && settings.businessName ? (
              <div>
                <div className="font-bold text-sm leading-tight">{settings.businessName}</div>
                <div className={cn("text-[10px]", mutedText)}>RUVA · Business</div>
              </div>
            ) : (
              <div>
                <div className="font-extrabold text-lg leading-none tracking-tight">RUVA</div>
                <div className={cn("text-[10px]", mutedText)}>{tr('tagline', settings.language)}</div>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowNotifications(true)}
              className="p-2 rounded-full relative hover:bg-slate-100"
              title="Notifications"
            >
              <Bell size={18}/>
              {notificationCount > 0 && (
                <span className="absolute top-0 right-0 min-w-[18px] h-[18px] rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center px-1">
                  {notificationCount > 9 ? '9+' : notificationCount}
                </span>
              )}
            </button>
            <button
              onClick={() => handleSettingsChange({ ...settings, theme: isDark ? 'light' : 'dark' })}
              className={cn("p-2 rounded-full", isDark ? "hover:bg-slate-800" : "hover:bg-slate-100")}
            >
              {isDark ? <Sun size={18}/> : <Moon size={18}/>}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-4 pb-28">
        {renderContent()}
      </main>

      <button
        onClick={() => { setEditingExpense(null); setShowAddModal(true); }}
        className={cn(
          "fixed bottom-24 right-4 z-40 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center text-white",
          isBusinessMode ? "bg-violet-600 hover:bg-violet-700" : "bg-emerald-600 hover:bg-emerald-700"
        )}
      >
        <Plus size={26} />
      </button>

      <nav className={cn("fixed bottom-0 left-0 right-0 border-t z-30 safe-bottom", navBg)}>
        <div className="max-w-2xl mx-auto grid grid-cols-6">
          {navItems.map(({ id, icon: Icon, label }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={cn(
                  "flex flex-col items-center justify-center py-2 text-[10px] font-medium",
                  isActive ? (isBusinessMode ? "text-violet-600" : "text-emerald-600") : mutedText
                )}
              >
                <Icon size={20} />
                <span className="mt-0.5 truncate w-full text-center px-1">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {showAddBudget && (
        <AddBudgetModal
          language={settings.language}
          currencyCode={settings.currency}
          editCategoryId={editBudgetId}
          onClose={() => { setShowAddBudget(false); setEditBudgetId(null); }}
          onSaved={refreshData}
        />
      )}

      {showAddModal && (
        <RUVAQuickAdd
          settings={settings}
          expense={editingExpense}
          onClose={() => { setShowAddModal(false); setEditingExpense(null); }}
          onSave={(exp) => {
            if (editingExpense) storage.updateExpense(exp);
            else storage.addExpense(exp);
            refreshData();
            setShowAddModal(false);
            setEditingExpense(null);
            // Salary auto-detect: large income entry, not editing, 'salary' or 'income' > 5000
            if (!editingExpense && exp.type === 'income' && exp.amount >= 5000 &&
                (exp.description?.toLowerCase().includes('salary') || exp.category === 'salary' || exp.amount >= 20000)) {
              setSalaryDetect(exp);
            }
          }}
        />
      )}

      {showSpotlight && (
        <SpotlightModal
          settings={settings}
           expenses={expenses}
           categoryBudgets={categoryBudgets}
           onClose={() => setShowSpotlight(false)}
         />
       )}

      {overshotModal && (
        <OvershotDetailModal
          settings={settings}
          categoryId={overshotModal.categoryId}
          categoryName={overshotModal.categoryName}
          expenses={expenses}
          budget={overshotModal.budget}
          onClose={() => setOvershotModal(null)}
          onDeleted={() => { setOvershotModal(null); refreshData(); }}
        />
      )}

      {showDataExport && (
        <DataExportImport
          settings={settings}
          expenses={expenses}
          customers={customers}
          creditTx={creditTx}
          petty={pettyEntries}
          loans={loans}
          budgets={categoryBudgets}
          recurring={recurring}
          cheques={cheques}
          inventory={inventory}
          onImport={refreshData}
          onClose={() => setShowDataExport(false)}
        />
      )}

      {showDailyClosing && (
        <DailyClosing
          settings={settings}
          expenses={expenses}
          onClose={() => setShowDailyClosing(false)}
          onSaved={refreshData}
        />
      )}

      {showNotifications && (
        <NotificationCenter
          settings={settings}
          expenses={expenses}
          loans={loans}
          recurring={recurring}
          reminders={reminders}
          customers={customers}
          creditTx={creditTx}
          refreshKey={refreshKey}
          onClose={() => setShowNotifications(false)}
          onNav={(tab) => setActiveTab(tab as Tab)}
          onShowOvershot={(catId, name, budget) => {
            setOvershotModal({ categoryId: catId, categoryName: name, budget });
            setShowNotifications(false);
          }}
        />
      )}

      {salaryDetect && (
        <SalaryAutoDetect
          settings={settings}
          expense={salaryDetect as any}
          onClose={() => setSalaryDetect(null)}
          onCreated={() => { setSalaryDetect(null); refreshData(); }}
        />
      )}

      {showTutorial && (
        <Tutorial onClose={() => setShowTutorial(false)} />
      )}
     </div>
   );
}

// Wrap with ErrorBoundary for production safety
function AppWithBoundary() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}

export default AppWithBoundary;

function Logo({ size = 32 }: { size?: number }) {
  return (
    <div style={{ width: size, height: size }} className="rounded-xl flex items-center justify-center text-white font-extrabold">
      <svg viewBox="0 0 40 40" width={size} height={size}>
        <defs>
          <linearGradient id="ruva-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0F172A"/>
            <stop offset="100%" stopColor="#1E40AF"/>
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill="url(#ruva-grad)"/>
        <path d="M11 12h3.5v13.2h7.8V28H11V12z" fill="white"/>
        <circle cx="29" cy="14" r="2.2" fill="#10B981"/>
      </svg>
    </div>
  );
}

function LandingScreen({ onGetStarted, settings, onChangeLang }: { onGetStarted: () => void; settings: AppSettings; onChangeLang: (l: Language) => void }) {
  return (
    <div className="min-h-screen bg-ruva-navy-gradient text-white flex flex-col">
      <div className="px-4 pt-6 flex justify-end">
        <select
          value={settings.language}
          onChange={(e) => onChangeLang(e.target.value as Language)}
          className="bg-white/10 backdrop-blur text-white text-sm rounded-full px-3 py-1.5 border border-white/20"
        >
          <option value="en" className="text-black">English</option>
          <option value="ta" className="text-black">தமிழ்</option>
          <option value="hi" className="text-black">हिंदी</option>
          <option value="te" className="text-black">తెలుగు</option>
          <option value="kn" className="text-black">ಕನ್ನಡ</option>
          <option value="ml" className="text-black">മലയാളം</option>
        </select>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="anim-pop mb-6"><Logo size={88} /></div>
        <h1 className="text-5xl font-extrabold tracking-tight mb-3">RUVA</h1>
        <p className="text-lg text-white/80 mb-2 max-w-md">{tr('tagline', settings.language)}</p>
        <p className="text-sm text-white/60 mb-10 max-w-sm">Track expenses in seconds. Built for India — multi-language, UPI ready, GST aware.</p>
        <div className="grid grid-cols-3 gap-3 mb-10 max-w-sm w-full">
          {[
            { icon: '⚡', label: 'Lightning Fast' },
            { icon: '🇮🇳', label: 'Made for India' },
            { icon: '🔒', label: 'Private & Local' },
          ].map(f => (
            <div key={f.label} className="bg-white/5 backdrop-blur rounded-2xl p-3 border border-white/10">
              <div className="text-2xl mb-1">{f.icon}</div>
              <div className="text-[11px] text-white/80 font-medium">{f.label}</div>
            </div>
          ))}
        </div>
        <button onClick={onGetStarted} className="bg-white text-slate-900 font-bold rounded-full px-8 py-4 text-base shadow-2xl hover:scale-105 transition-transform">
          {tr('getStarted', settings.language)} →
        </button>
        <p className="mt-6 text-xs text-white/50">No login · No ads · Your data stays on your device</p>
      </div>
    </div>
  );
}

function Onboarding({ onComplete }: { onComplete: (d: { language: string; currency: string; userName: string }) => void }) {
  const [step, setStep] = useState(0);
  const [language, setLanguage] = useState<Language>('en');
  const [currency, setCurrency] = useState('INR');
  const [userName, setUserName] = useState('');

  const langs: { code: Language; label: string; native: string }[] = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
    { code: 'hi', label: 'Hindi', native: 'हिंदी' },
    { code: 'te', label: 'Telugu', native: 'తెలుగు' },
    { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
    { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
  ];
  const currencies = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD'];

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Navy hero with RUVA brand */}
      <div className="bg-[#0F172A] text-white pt-6 pb-10 px-4 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl"/>
        <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl"/>
        <div className="relative max-w-md mx-auto">
          <div className="flex items-center justify-between mb-6">
            {step > 0 ? (
              <button onClick={() => setStep(s => s - 1)} className="p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur"><ChevronLeft size={20}/></button>
            ) : <div className="w-9"/>}
            <div className="flex gap-1">
              {[0, 1, 2].map(i => (
                <div key={i} className={cn("h-1.5 rounded-full transition-all", i === step ? "w-8 bg-white" : "w-1.5 bg-white/30")}/>
              ))}
            </div>
            <button onClick={() => onComplete({ language, currency, userName })} className="text-sm font-medium text-white/70 hover:text-white">
              {tr('skip', language)}
            </button>
          </div>
          <div className="text-center pt-2">
            <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 mb-2">RUVA</div>
            <h2 className="text-2xl font-extrabold tracking-tight mb-2">
              {step === 0 && (language === 'ta' ? 'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்' : language === 'hi' ? 'अपनी भाषा चुनें' : 'Welcome!')}
              {step === 1 && 'Almost there!'}
              {step === 2 && (language === 'ta' ? 'உங்கள் பெயர் என்ன?' : language === 'hi' ? 'आपका नाम?' : 'What should we call you?')}
            </h2>
            <p className="text-sm text-white/60">
              {step === 0 && 'Choose your language'}
              {step === 1 && 'Pick your currency'}
              {step === 2 && 'We\'ll use it to greet you'}
            </p>
          </div>
        </div>
      </div>

      {/* White content area */}
      <div className="flex-1 flex flex-col px-6 pt-6 max-w-md mx-auto w-full">
        {step === 0 && (
          <div className="grid grid-cols-2 gap-3">
            {langs.map(l => (
              <button key={l.code} onClick={() => setLanguage(l.code)}
                className={cn("p-4 rounded-2xl border-2 text-left transition-all",
                  language === l.code
                    ? "border-[#0F172A] bg-[#0F172A] text-white shadow-lg"
                    : "border-slate-200 bg-white text-slate-900 hover:border-slate-400"
                )}>
                <div className="font-bold text-lg">{l.native}</div>
                <div className={cn("text-xs", language === l.code ? "text-slate-300" : "text-slate-500")}>{l.label}</div>
              </button>
            ))}
          </div>
        )}
        {step === 1 && (
          <div className="grid grid-cols-3 gap-3">
            {currencies.map(c => (
              <button key={c} onClick={() => setCurrency(c)}
                className={cn("p-4 rounded-2xl border-2 font-bold transition-all",
                  currency === c
                    ? "border-[#0F172A] bg-[#0F172A] text-white shadow-lg"
                    : "border-slate-200 bg-white text-slate-900 hover:border-slate-400"
                )}>
                {c}
              </button>
            ))}
          </div>
        )}
        {step === 2 && (
          <div className="space-y-3">
            <input autoFocus type="text" value={userName} onChange={(e) => setUserName(e.target.value)} placeholder="e.g. Priya"
              className="w-full px-4 py-4 rounded-2xl border-2 border-slate-200 bg-white text-lg font-medium focus:border-[#0F172A] focus:outline-none text-center" />
            {userName && (
              <div className="text-center text-sm text-slate-500 anim-fade-in">
                We'll greet you as <span className="font-bold text-[#0F172A]">"{userName}"</span>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="p-4">
        <button onClick={() => step < 2 ? setStep(s => s + 1) : onComplete({ language, currency, userName })}
          disabled={step === 2 && !userName.trim()}
          className="w-full max-w-md mx-auto block bg-[#0F172A] text-white font-bold rounded-2xl py-4 disabled:opacity-40 shadow-lg">
          {step < 2 ? tr('continueBtn', language) : tr('letsGo', language)}
        </button>
      </div>
    </div>
  );
}

function ModeSelection({ onSelect, userName }: { onSelect: (mode: AppMode, businessType?: BusinessType, businessName?: string) => void; userName: string }) {
  const [stage, setStage] = useState<'choose' | 'business-setup'>('choose');
  const [bizType, setBizType] = useState<BusinessType>('freelancer');
  const [bizName, setBizName] = useState('');

  if (stage === 'choose') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <div className="px-6 pt-12 max-w-md mx-auto w-full">
          <h1 className="text-3xl font-extrabold mb-1">Hi, {userName}! 👋</h1>
          <p className="text-slate-500 mb-8">How will you use RUVA?</p>
        </div>
        <div className="flex-1 px-6 max-w-md mx-auto w-full space-y-3">
          <button onClick={() => onSelect('personal')} className="w-full p-7 rounded-2xl bg-white border-2 border-slate-200 hover:border-slate-900 hover:shadow-lg text-left transition-all group min-h-[140px]">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-slate-900 group-hover:text-white transition-colors">
                  <User size={24}/>
                </div>
                <ChevronRight className="text-slate-400 group-hover:text-slate-900 transition-colors" />
              </div>
               <div className="font-bold text-lg mb-1">Personal</div>
              <div className="text-xs text-slate-500 leading-relaxed">Track daily spending, budgets, and personal finance. No business features.</div>
            </div>
          </button>
          <button onClick={() => setStage('business-setup')} className="w-full p-7 rounded-2xl bg-white border-2 border-slate-200 hover:border-slate-900 hover:shadow-lg text-left transition-all group min-h-[140px]">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-slate-900 group-hover:text-white transition-colors">
                  <Briefcase size={24}/>
                </div>
                <ChevronRight className="text-slate-400 group-hover:text-slate-900 transition-colors" />
              </div>
              <div className="font-bold text-lg mb-1">Business</div>
              <div className="text-xs text-slate-500 leading-relaxed">Customers, petty cash, GST, inventory & all business tools.</div>
            </div>
          </button>
        </div>
      </div>
    );
  }

  const bizTypes: { value: BusinessType; label: string; icon: string }[] = [
    { value: 'freelancer', label: 'Freelancer', icon: '💼' },
    { value: 'small-business', label: 'Small Business', icon: '🏪' },
    { value: 'salaried', label: 'Salaried (Side biz)', icon: '👔' },
    { value: 'student', label: 'Student', icon: '🎓' },
    { value: 'homemaker', label: 'Homemaker', icon: '🏠' },
    { value: 'other', label: 'Other', icon: '✨' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="px-4 pt-6">
        <button onClick={() => setStage('choose')} className="p-2 rounded-full hover:bg-slate-200"><ChevronLeft size={20}/></button>
      </div>
      <div className="px-6 pt-4 max-w-md mx-auto w-full">
        <h2 className="text-2xl font-extrabold mb-1">Tell us about your business</h2>
        <p className="text-slate-500 mb-6 text-sm">We'll customize RUVA for you</p>
        <label className="block text-sm font-semibold mb-2">Business name (optional)</label>
        <input value={bizName} onChange={(e) => setBizName(e.target.value)} placeholder="My Shop / Consultancy"
          className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white focus:border-slate-900 focus:outline-none mb-6" />
        <label className="block text-sm font-semibold mb-2">Type</label>
        <div className="grid grid-cols-2 gap-2">
          {bizTypes.map(b => (
            <button key={b.value} onClick={() => setBizType(b.value)}
              className={cn("p-3 rounded-xl border-2 text-left transition-all", bizType === b.value ? "border-slate-900 bg-slate-900 text-white shadow-lg" : "border-slate-200 bg-white hover:border-slate-900")}>
              <div className="text-xl mb-1">{b.icon}</div>
              <div className="text-xs font-semibold">{b.label}</div>
            </button>
          ))}
        </div>
      </div>
      <div className="p-4 mt-auto">
        <button onClick={() => onSelect('business', bizType, bizName || undefined)} className="w-full max-w-md mx-auto block bg-slate-900 text-white font-bold rounded-2xl py-4 shadow-lg">
          {tr('letsGo', 'en')}
        </button>
      </div>
    </div>
  );
}

// ============ EXPENSES VIEW ============
function ExpensesView({ settings, expenses, onAddClick, onDelete, onEdit }: {
  settings: AppSettings; expenses: Expense[]; onAddClick: () => void; onDelete: (id: string) => void; onEdit: (e: Expense) => void;
}) {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<string>('all');
  const [filterPeriod, setFilterPeriod] = useState<'all' | 'today' | 'week' | 'month'>('month');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkMode, setBulkMode] = useState(false);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const bulkDelete = () => {
    if (selectedIds.size === 0) return;
    if (!confirm(`Delete ${selectedIds.size} expense${selectedIds.size !== 1 ? 's' : ''}? This cannot be undone.`)) return;
    selectedIds.forEach(id => storage.deleteExpense(id));
    setSelectedIds(new Set());
    setBulkMode(false);
    onDelete(''); // trigger refresh
  };

  const filtered = useMemo(() => {
    let list = expenses.slice().sort((a, b) => b.timestamp - a.timestamp);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(e => e.description.toLowerCase().includes(q));
    }
    if (filterCat !== 'all') list = list.filter(e => e.category === filterCat);
    if (filterPeriod !== 'all') {
      const now = new Date();
      if (filterPeriod === 'today') {
        const dStr = now.toISOString().split('T')[0];
        list = list.filter(e => e.date === dStr);
      } else if (filterPeriod === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 86400000);
        list = list.filter(e => new Date(e.date) >= weekAgo);
      } else if (filterPeriod === 'month') {
        const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        list = list.filter(e => e.date.startsWith(month));
      }
    }
    return list;
  }, [expenses, search, filterCat, filterPeriod]);

  const grouped: Record<string, Expense[]> = {};
  filtered.forEach(e => {
    if (!grouped[e.date]) grouped[e.date] = [];
    grouped[e.date].push(e);
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">{tr('expenses', settings.language)}</h1>
        <button onClick={onAddClick} className="bg-slate-900 text-white text-sm font-bold rounded-full px-4 py-2 flex items-center gap-1">
          <Plus size={16}/> {tr('addNew', settings.language)}
        </button>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16}/>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={tr('search', settings.language)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm" />
      </div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {(['all', 'today', 'week', 'month'] as const).map(p => (
          <button key={p} onClick={() => setFilterPeriod(p)}
            className={cn("px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap", filterPeriod === p ? "bg-slate-900 text-white" : "bg-white text-slate-600 border border-slate-200")}>
            {p === 'all' ? 'All' : p === 'week' ? tr('thisWeek', settings.language) : p === 'month' ? tr('thisMonth', settings.language) : tr('today', settings.language)}
          </button>
        ))}
        <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)}
          className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-slate-200">
          <option value="all">{tr('allCategories', settings.language)}</option>
          {DEFAULT_CATEGORIES.map(c => (
            <option key={c.id} value={c.id}>{c.icon} {getCategoryName(c, settings.language)}</option>
          ))}
        </select>
        <button onClick={() => { setBulkMode(!bulkMode); setSelectedIds(new Set()); }}
          className={cn("px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap", bulkMode ? "bg-rose-600 text-white" : "bg-white border border-slate-200 text-slate-600")}>
          {bulkMode ? 'Cancel' : 'Bulk'}
        </button>
      </div>

      {bulkMode && (
        <div className="bg-[#0F172A] text-white rounded-xl p-2 flex items-center justify-between anim-fade-in">
          <div className="text-xs font-semibold px-2">
            {selectedIds.size} selected
            <button onClick={() => setSelectedIds(new Set(filtered.map(e => e.id)))} className="ml-2 text-emerald-400 hover:underline">Select all</button>
          </div>
          <button onClick={bulkDelete} disabled={selectedIds.size === 0}
            className="px-3 py-1.5 bg-rose-600 text-white text-xs font-bold rounded-lg disabled:opacity-50 flex items-center gap-1">
            <Trash2 size={12}/> Delete
          </button>
        </div>
      )}
      {filtered.length === 0 ? (
        <div className="p-12 text-center text-slate-500">
          <div className="text-5xl mb-3">📭</div>
          <div className="font-semibold">{tr('noExpenses', settings.language)}</div>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(grouped).map(([date, items]) => {
            const dayTotal = items.filter(i => i.type === 'expense').reduce((s, i) => s + i.amount, 0);
            return (
              <div key={date}>
                <div className="flex items-center justify-between mb-1.5 px-1">
                  <div className="text-xs font-bold text-slate-500">{formatDate(date, settings.language)}</div>
                  <div className="text-xs font-bold text-slate-700">{formatCurrency(dayTotal, settings.currency)}</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 divide-y">
                  {items.map(e => {
                    const cat = DEFAULT_CATEGORIES.find(c => c.id === e.category);
                    const isSelected = selectedIds.has(e.id);
                    return (
                      <div key={e.id} className={cn("p-3 flex items-center gap-3 group", bulkMode && isSelected && "bg-rose-50")}>
                        {bulkMode && (
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelect(e.id)}
                            className="w-4 h-4 accent-rose-600 shrink-0"
                          />
                        )}
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                          style={{ backgroundColor: (cat?.color || '#94a3b8') + '20' }}>
                          {cat?.icon || '📦'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-sm truncate">{e.description || cat?.name}</div>
                          <div className="text-xs text-slate-500 flex items-center gap-1.5">
                            <span>{getCategoryName(cat || DEFAULT_CATEGORIES[20], settings.language)}</span>
                            <span>·</span>
                            <span>{PAYMENT_METHODS[e.paymentMethod]?.icon} {PAYMENT_METHODS[e.paymentMethod]?.name}</span>
                            {e.isRecurring && <span>· 🔁</span>}
                          </div>
                        </div>
                        <div className={cn("font-bold text-sm shrink-0", e.type === 'income' ? "text-emerald-600" : "text-slate-900")}>
                          {e.type === 'income' ? '+' : '-'}{formatCurrency(e.amount, settings.currency)}
                        </div>
                        <div className="flex gap-1">
                          {!bulkMode && (
                            <>
                              <button onClick={() => onEdit(e)} className="p-1.5 text-slate-400 hover:text-slate-900"><Edit3 size={14}/></button>
                              <button onClick={() => { if (confirm('Delete?')) onDelete(e.id); }} className="p-1.5 text-slate-400 hover:text-rose-600"><Trash2 size={14}/></button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function formatDate(dateStr: string, lang: Language) {
  const d = new Date(dateStr);
  const today = new Date();
  const yest = new Date(today.getTime() - 86400000);
  if (d.toDateString() === today.toDateString()) return tr('today', lang);
  if (d.toDateString() === yest.toDateString()) return tr('yesterday', lang);
  return d.toLocaleDateString(lang === 'en' ? 'en-IN' : lang, { day: 'numeric', month: 'short', year: 'numeric' });
}

// ============ ADD EXPENSE MODAL ============
function AddExpenseModal({ settings, expense, onClose, onSave }: {
  settings: AppSettings; expense: Expense | null; onClose: () => void; onSave: (e: Expense) => void;
}) {
  const [type, setType] = useState<'expense' | 'income'>(expense?.type || 'expense');
  const [amount, setAmount] = useState(expense?.amount.toString() || '');
  const [description, setDescription] = useState(expense?.description || '');
  const [category, setCategory] = useState(expense?.category || 'food');
  const [payment, setPayment] = useState<PaymentMethod>(expense?.paymentMethod || 'upi');
  const [date, setDate] = useState(expense?.date || new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (description && !expense) {
      const lower = description.toLowerCase();
      for (const [catId, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        if (keywords.some(k => lower.includes(k))) {
          setCategory(catId);
          break;
        }
      }
    }
  }, [description, expense]);

  const handleSave = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return;
    const exp: Expense = {
      id: expense?.id || Date.now().toString() + Math.random().toString(36).slice(2, 7),
      amount: amt,
      description: description.trim(),
      category,
      date,
      timestamp: expense?.timestamp || Date.now(),
      paymentMethod: payment,
      type,
    };
    onSave(exp);
  };

  const isDark = settings.theme === 'dark';

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in">
      <div className={cn("w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto", isDark ? "bg-slate-900" : "bg-white")}>
        <div className="p-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-inherit z-10">
          <h2 className="text-lg font-extrabold">{expense ? tr('edit', settings.language) : tr('addExpense', settings.language)}</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100"><X size={20}/></button>
        </div>
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button onClick={() => setType('expense')}
              className={cn("py-2 rounded-lg font-bold text-sm", type === 'expense' ? "bg-white dark:bg-slate-700 shadow" : "text-slate-500")}>
              {tr('expense', settings.language)}
            </button>
            <button onClick={() => setType('income')}
              className={cn("py-2 rounded-lg font-bold text-sm", type === 'income' ? "bg-white dark:bg-slate-700 shadow" : "text-slate-500")}>
              {tr('income', settings.language)}
            </button>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 mb-1 block">{tr('amount', settings.language)}</label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20}/>
              <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" autoFocus
                className="w-full pl-10 pr-4 py-4 text-3xl font-extrabold rounded-2xl border-2 border-slate-200 bg-white focus:border-slate-900 focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 mb-1 block">{tr('description', settings.language)}</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Lunch at Saravana Bhavan"
              className="w-full px-4 py-3 rounded-xl border-2 border-slas:border-slate-900 focus:outline-none" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 mb-1 block">{tr('category', settings.language)}</label>
            <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto">
              {DEFAULT_CATEGORIES.map(c => (
                <button key={c.id} onClick={() => setCategory(c.id)}
                  className={cn("p-2 rounded-xl text-center border-2 transition-all", category === c.id ? "border-slate-900 bg-slate-50" : "border-slate-200 bg-white")}>
                  <div className="text-2xl mb-0.5">{c.icon}</div>
                  <div className="text-[10px] font-semibold truncate">{getCategoryName(c, settings.language)}</div>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 mb-1 block">{tr('selectPayment', settings.language)}</label>
            <div className="grid grid-cols-4 gap-2">
              {(['cash', 'upi', 'card', 'other'] as PaymentMethod[]).map(p => {
                const pm = PAYMENT_METHODS[p];
                return (
                  <button key={p} onClick={() => setPayment(p)}
                    className={cn("p-2 rounded-xl text-center border-2", payment === p ? "border-slate-900 bg-slate-50" : "border-slate-200 bg-white")}>
                    <div className="text-xl mb-0.5">{pm.icon}</div>
                    <div className="text-[10px] font-semibold">{pm.name}</div>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 mb-1 block">{tr('date', settings.language)}</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-sm" />
          </div>
        </div>
        <div className="p-4 border-t border-slate-200 grid grid-cols-2 gap-2">
          <button onClick={onClose} className="py-3 rounded-xl border-2 border-slate-200 font-bold">{tr('cancel', settings.language)}</button>
          <button onClick={handleSave} disabled={!amount} className="py-3 rounded-xl bg-slate-900 text-white font-bold disabled:opacity-40">{tr('save', settings.language)}</button>
        </div>
      </div>
    </div>
  );
}

// ============ REPORTS VIEW ============
function ReportsView({ settings, expenses, monthlySummary }: { settings: AppSettings; expenses: Expense[]; monthlySummary: any }) {
  const topCats = Object.entries(monthlySummary.byCategory || {})
    .sort(([, a], [, b]) => (b as number) - (a as number))
    .slice(0, 6);
  const totalForCats = topCats.reduce((s, [, v]) => s + (v as number), 0);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">{tr('reports', settings.language)}</h1>
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-rose-500 to-pink-600 text-white p-4 rounded-2xl">
          <div className="text-xs opacity-80">{tr('totalSpent', settings.language)}</div>
          <div className="text-2xl font-extrabold mt-1">{formatCurrency(monthlySummary.total, settings.currency)}</div>
        </div>
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-4 rounded-2xl">
          <div className="text-xs opacity-80">{tr('totalIncome', settings.language)}</div>
          <div className="text-2xl font-extrabold mt-1">{formatCurrency(monthlySummary.income, settings.currency)}</div>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white p-4 rounded-2xl">
          <div className="text-xs opacity-80">{tr('dailyAverage', settings.language)}</div>
          <div className="text-2xl font-extrabold mt-1">{formatCurrency(monthlySummary.dailyAverage, settings.currency)}</div>
        </div>
        <div className={cn("p-4 rounded-2xl text-white", monthlySummary.net >= 0 ? "bg-gradient-to-br from-violet-500 to-purple-600" : "bg-gradient-to-br from-amber-500 to-orange-600")}>
          <div className="text-xs opacity-80">{tr('net', settings.language)}</div>
          <div className="text-2xl font-extrabold mt-1">{formatCurrency(monthlySummary.net, settings.currency)}</div>
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <h3 className="font-bold mb-3">{tr('topCategories', settings.language)}</h3>
        {topCats.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-sm">{tr('noDataYet', settings.language)}</div>
        ) : (
          <div className="space-y-2">
            {topCats.map(([catId, amt]) => {
              const cat = DEFAULT_CATEGORIES.find(c => c.id === catId);
              const pct = totalForCats > 0 ? ((amt as number) / totalForCats) * 100 : 0;
              return (
                <div key={catId}>
                  <div className="flex items-center justify-between mb-1 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{cat?.icon}</span>
                      <span className="font-semibold">{cat ? getCategoryName(cat, settings.language) : catId}</span>
                    </div>
                    <div className="font-bold">{formatCurrency(amt as number, settings.currency, true)}</div>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: cat?.color || '#94a3b8' }}/>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => exportCSV(expenses)} className="p-3 bg-[#0F172A] text-white font-bold rounded-xl flex items-center justify-center gap-2 text-sm">
          <Download size={16}/> CSV
        </button>
        <button onClick={async () => {
          // Lazy-load jsPDF only when user actually exports PDF
          try {
            const { jsPDF } = await import('jspdf');
            const DEFAULT_CATEGORIES = (await import('./types')).DEFAULT_CATEGORIES;
            const getCategoryName = (await import('./types')).getCategoryName;
            const formatCurrency = (await import('./utils/currency')).formatCurrency;
            const doc = new jsPDF({ unit: 'pt', format: 'a4' });
            const pageWidth = doc.internal.pageSize.getWidth();
            const margin = 40;
            let y = margin;
            doc.setFont('helvetica', 'bold'); doc.setFontSize(20);
            doc.setTextColor(15, 23, 42); doc.text('RUVA Expense Report', margin, y); y += 24;
            doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(100);
            const now = new Date();
            doc.text(`Generated: ${now.toLocaleString()}`, margin, y); y += 14;
            doc.text(`Currency: ${settings.currency}  ·  Total entries: ${expenses.length}`, margin, y); y += 20;
            const totalExp = expenses.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
            const totalInc = expenses.filter(e => e.type === 'income').reduce((s, e) => s + e.amount, 0);
            doc.setTextColor(15, 23, 42); doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
            doc.text('Summary', margin, y); y += 16;
            doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
            doc.text(`Total Income: ${formatCurrency(totalInc, settings.currency)}`, margin, y); y += 14;
            doc.text(`Total Expenses: ${formatCurrency(totalExp, settings.currency)}`, margin, y); y += 14;
            doc.text(`Net: ${formatCurrency(totalInc - totalExp, settings.currency)}`, margin, y); y += 24;
            doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text('Transactions', margin, y); y += 16;
            doc.setFontSize(9); doc.setFillColor(241, 245, 249);
            doc.rect(margin, y - 10, pageWidth - margin * 2, 18, 'F');
            doc.setTextColor(15, 23, 42);
            doc.text('Date', margin + 4, y + 2);
            doc.text('Description', margin + 80, y + 2);
            doc.text('Category', margin + 220, y + 2);
            doc.text('Type', margin + 320, y + 2);
            doc.text('Amount', pageWidth - margin - 4, y + 2, { align: 'right' });
            y += 18;
            doc.setFont('helvetica', 'normal');
            const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));
            for (const e of sorted) {
              if (y > 780) { doc.addPage(); y = margin; }
              const cat = DEFAULT_CATEGORIES.find(c => c.id === e.category);
              const catName = cat ? getCategoryName(cat, settings.language) : e.category;
              doc.setTextColor(71, 85, 105);
              doc.text(e.date, margin + 4, y + 2);
              doc.text((e.description || catName).slice(0, 28), margin + 80, y + 2);
              doc.text(catName.slice(0, 16), margin + 220, y + 2);
              doc.text(e.type, margin + 320, y + 2);
              if (e.type === 'income') doc.setTextColor(16, 185, 129); else doc.setTextColor(15, 23, 42);
              doc.text(formatCurrency(e.amount, settings.currency), pageWidth - margin - 4, y + 2, { align: 'right' });
              y += 16;
            }
            const pageCount = doc.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
              doc.setPage(i);
              doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(150);
              doc.text(`RUVA  ·  Page ${i} of ${pageCount}`, pageWidth / 2, 820, { align: 'center' });
            }
            doc.save(`ruva-expenses-${now.toISOString().split('T')[0]}.pdf`);
          } catch (e: any) {
            alert('PDF export failed: ' + (e?.message || 'unknown'));
          }
        }} className="p-3 bg-slate-100 text-[#0F172A] font-bold rounded-xl flex items-center justify-center gap-2 text-sm">
          <Download size={16}/> PDF
        </button>
      </div>
    </div>
  );
}

function exportCSV(expenses: Expense[]) {
  const rows = [
    ['Date', 'Description', 'Category', 'Amount', 'Type', 'Payment'],
    ...expenses.map(e => {
      const cat = DEFAULT_CATEGORIES.find(c => c.id === e.category);
      return [e.date, e.description, cat?.name || e.category, e.amount.toString(), e.type, e.paymentMethod];
    })
  ];
  const csv = rows.map(r => r.map(c => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ruva-expenses-${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ============ TRENDS VIEW ============
function TrendsView({ settings, expenses }: { settings: AppSettings; expenses: Expense[] }) {
  const dailyTotals = useMemo(() => {
    const days: { date: string; total: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dStr = d.toISOString().split('T')[0];
      const total = expenses.filter(e => e.date === dStr && e.type === 'expense').reduce((s, e) => s + e.amount, 0);
      days.push({ date: dStr, total });
    }
    return days;
  }, [expenses]);

  const maxVal = Math.max(...dailyTotals.map(d => d.total), 1);

  if (expenses.length === 0) {
    return (
      <div className="p-12 text-center text-slate-500">
        <TrendingUp className="mx-auto mb-3 text-slate-300" size={48}/>
        <div className="font-bold text-lg">{tr('spendingPatterns', settings.language)}</div>
        <div className="text-sm mt-1">{tr('addFirstExpense', settings.language)}</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">{tr('trends', settings.language)}</h1>
      <p className="text-sm text-slate-500">{tr('spendingPatterns', settings.language)}</p>
      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="text-xs font-bold text-slate-500 mb-3">Last 14 days</div>
        <div className="flex items-end gap-1 h-40">
          {dailyTotals.map((d, i) => {
            const h = maxVal > 0 ? (d.total / maxVal) * 100 : 0;
            const day = new Date(d.date).getDate();
            return (
              <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1">
                <div className="w-full bg-emerald-500 rounded-t-md min-h-[2px] transition-all hover:bg-emerald-600"
                  style={{ height: `${h}%` }} title={`${d.date}: ${formatCurrency(d.total, settings.currency)}`} />
                <div className="text-[9px] text-slate-400">{day}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============ CALENDAR VIEW ============
function CalendarView({ settings, expenses, onAddClick }: { settings: AppSettings; expenses: Expense[]; onAddClick: (date: string) => void }) {
  const [monthDate, setMonthDate] = useState(new Date());
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date().toISOString().split('T')[0];

  const expensesByDate: Record<string, number> = {};
  expenses.forEach(e => {
    if (e.type === 'expense' && e.date.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`)) {
      expensesByDate[e.date] = (expensesByDate[e.date] || 0) + e.amount;
    }
  });

  const days: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const monthName = monthDate.toLocaleDateString(settings.language === 'en' ? 'en-IN' : settings.language, { month: 'long', year: 'numeric' });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">{tr('viewCalendar', settings.language)}</h1>
      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <button onClick={() => setMonthDate(new Date(year, month - 1, 1))} className="p-2 rounded-full hover:bg-slate-100"><ChevronLeft size={20}/></button>
          <div className="font-bold">{monthName}</div>
          <button onClick={() => setMonthDate(new Date(year, month + 1, 1))} className="p-2 rounded-full hover:bg-slate-100"><ChevronRight size={20}/></button>
        </div>
        <div className="grid grid-cols-7 gap-1 mb-1">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <div key={i} className="text-center text-[10px] font-bold text-slate-400">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((d, i) => {
            if (d === null) return <div key={i}/>;
            const dStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const total = expensesByDate[dStr] || 0;
            const isToday = dStr === today;
            return (
              <button key={i} onClick={() => onAddClick(dStr)}
                className={cn("aspect-square rounded-lg flex flex-col items-center justify-center text-xs relative hover:bg-emerald-50",
                  isToday && "bg-slate-900 text-white font-bold",
                  !isToday && total > 0 && "bg-emerald-100 text-emerald-900 font-semibold")}>
                {d}
                {total > 0 && !isToday && (<div className="absolute bottom-0.5 w-1 h-1 rounded-full bg-emerald-500"/>)}
              </button>
            );
          })}
        </div>
      </div>
      <p className="text-xs text-slate-500 text-center">Tap a date to add an expense</p>
    </div>
  );
}

function RecurringView({ settings, recurring, onLog, onUpdate }: { settings: AppSettings; recurring: RecurringExpense[]; onLog: (r: RecurringExpense) => void; onUpdate: () => void }) {
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<RecurringExpense | null>(null);

  const handleDelete = (id: string) => {
    if (confirm('Delete this recurring expense?')) {
      storage.deleteRecurring(id);
      onUpdate();
    }
  };

  const handleToggle = (id: string) => {
    storage.toggleRecurringActive(id);
    onUpdate();
  };

  const active = recurring.filter(r => r.active);
  const inactive = recurring.filter(r => !r.active);
  const totalMonthly = recurring.filter(r => r.active).reduce((s, r) => s + (r.frequency === 'monthly' ? r.amount : r.frequency === 'weekly' ? r.amount * 4 : r.amount * 30), 0);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">{tr('recurring', settings.language)}</h1>
        <button onClick={() => { setEditing(null); setShowAdd(true); }} className="bg-slate-900 text-white text-sm font-bold rounded-full px-4 py-2 flex items-center gap-1">
          <Plus size={16}/> {tr('addNew', settings.language)}
        </button>
      </div>

      {/* Monthly commitment summary */}
      {active.length > 0 && (
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white p-4 rounded-2xl">
          <div className="text-xs opacity-80">Estimated monthly commitment</div>
          <div className="text-2xl font-extrabold mt-1">{formatCurrency(totalMonthly, settings.currency)}</div>
          <div className="text-[10px] opacity-80 mt-0.5">{active.length} {tr('active', settings.language).toLowerCase()} recurring expense{active.length !== 1 ? 's' : ''}</div>
        </div>
      )}

      {recurring.length === 0 ? (
        <button onClick={() => setShowAdd(true)} className="w-full p-8 border-2 border-dashed border-slate-300 rounded-2xl text-center hover:border-emerald-500">
          <div className="text-4xl mb-2">🔁</div>
          <div className="font-semibold">No recurring expenses yet</div>
          <div className="text-xs text-slate-500 mt-1">Add rent, EMI, subscriptions, etc.</div>
        </button>
      ) : (
        <>
          {/* Active list */}
          {active.length > 0 && (
            <div className="space-y-2">
              {active.map(r => {
                const cat = DEFAULT_CATEGORIES.find(c => c.id === r.category);
                return (
                  <div key={r.id} className={cn("bg-white rounded-2xl border border-slate-200 p-3 flex items-center gap-3", !r.active && "opacity-60")}>
                    <div className="text-2xl">{cat?.icon || '📦'}</div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">{r.description}</div>
                      <div className="text-xs text-slate-500 flex items-center gap-1.5">
                        <span className="capitalize">{r.frequency}</span>
                        <span>·</span>
                        <span>{PAYMENT_METHODS[r.paymentMethod]?.icon} {PAYMENT_METHODS[r.paymentMethod]?.name}</span>
                      </div>
                    </div>
                    <div className="font-bold text-sm shrink-0">{formatCurrency(r.amount, settings.currency)}</div>
                    <div className="flex gap-1">
                      <button onClick={() => onLog(r)} className="px-2.5 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-lg">Log</button>
                      <button onClick={() => handleToggle(r.id)} className="p-1.5 text-slate-400 hover:text-slate-900" title={tr('active', settings.language)}>
                        <div className="w-4 h-4 rounded-full bg-emerald-500"/>
                      </button>
                      <button onClick={() => { setEditing(r); setShowAdd(true); }} className="p-1.5 text-slate-400 hover:text-slate-900">
                        <Edit3 size={14}/>
                      </button>
                      <button onClick={() => handleDelete(r.id)} className="p-1.5 text-slate-400 hover:text-rose-600">
                        <Trash2 size={14}/>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Inactive list */}
          {inactive.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1 pt-2">{tr('inactive', settings.language)}</div>
              {inactive.map(r => {
                const cat = DEFAULT_CATEGORIES.find(c => c.id === r.category);
                return (
                  <div key={r.id} className="bg-white rounded-2xl border border-slate-200 p-3 flex items-center gap-3 opacity-60">
                    <div className="text-2xl grayscale">{cat?.icon || '📦'}</div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">{r.description}</div>
                      <div className="text-xs text-slate-500 capitalize">{r.frequency}</div>
                    </div>
                    <div className="font-bold text-sm line-through text-slate-400">{formatCurrency(r.amount, settings.currency)}</div>
                    <div className="flex gap-1">
                      <button onClick={() => handleToggle(r.id)} className="p-1.5 text-slate-400 hover:text-slate-900" title="Activate">
                        <div className="w-4 h-4 rounded-full border-2 border-slate-300"/>
                      </button>
                      <button onClick={() => handleDelete(r.id)} className="p-1.5 text-slate-400 hover:text-rose-600">
                        <Trash2 size={14}/>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {showAdd && (
        <RecurringForm
          settings={settings}
          existing={editing}
          onClose={() => { setShowAdd(false); setEditing(null); }}
          onSaved={() => { onUpdate(); setShowAdd(false); setEditing(null); }}
        />
      )}
    </div>
  );
}

function RecurringForm({ settings, existing, onClose, onSaved }: { settings: AppSettings; existing: RecurringExpense | null; onClose: () => void; onSaved: () => void }) {
  const [amount, setAmount] = useState(existing?.amount.toString() || '');
  const [description, setDescription] = useState(existing?.description || '');
  const [category, setCategory] = useState(existing?.category || 'rent');
  const [payment, setPayment] = useState<PaymentMethod>(existing?.paymentMethod || 'upi');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>(existing?.frequency || 'monthly');
  const [active, setActive] = useState(existing?.active !== false);

  // Auto-detect category
  useEffect(() => {
    if (description && !existing) {
      const lower = description.toLowerCase();
      for (const [catId, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        if (keywords.some(k => lower.includes(k))) { setCategory(catId); break; }
      }
    }
  }, [description, existing]);

  const handleSave = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0 || !description) return;
    const rec: RecurringExpense = {
      id: existing?.id || Date.now().toString() + Math.random().toString(36).slice(2, 7),
      amount: amt,
      description: description.trim(),
      category,
      paymentMethod: payment,
      frequency,
      startDate: existing?.startDate || new Date().toISOString().split('T')[0],
      lastAdded: existing?.lastAdded,
      active,
    };
    if (existing) storage.updateRecurring(rec); else storage.addRecurring(rec);
    onSaved();
  };

  const isDark = settings.theme === 'dark';

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center anim-fade-in" onClick={onClose}>
      <div className={cn("w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto", isDark ? "bg-slate-900" : "bg-white")} onClick={e => e.stopPropagation()}>
        <div className="p-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-inherit z-10">
          <h2 className="text-lg font-extrabold">{existing ? tr('edit', settings.language) : tr('addNew', settings.language)} {tr('recurring', settings.language)}</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100"><X size={20}/></button>
        </div>
        <div className="p-4 space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-500 mb-1 block">{tr('description', settings.language)}</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Monthly Rent" autoFocus
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-sm focus:border-slate-900 focus:outline-none" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 mb-1 block">{tr('amount', settings.language)}</label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20}/>
              <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0"
                className="w-full pl-10 pr-4 py-3 text-2xl font-extrabold rounded-xl border-2 border-slate-200 bg-white focus:border-slate-900 focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 mb-1 block">{tr('category', settings.language)}</label>
            <div className="grid grid-cols-4 gap-2 max-h-40 overflow-y-auto">
              {DEFAULT_CATEGORIES.map(c => (
                <button key={c.id} onClick={() => setCategory(c.id)}
                  className={cn("p-2 rounded-xl text-center border-2", category === c.id ? "border-slate-900 bg-slate-50" : "border-slate-200 bg-white")}>
                  <div className="text-2xl mb-0.5">{c.icon}</div>
                  <div className="text-[10px] font-semibold truncate">{getCategoryName(c, settings.language)}</div>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 mb-1 block">{tr('frequency', settings.language)}</label>
            <div className="grid grid-cols-3 gap-2">
              {(['daily', 'weekly', 'monthly'] as const).map(f => (
                <button key={f} onClick={() => setFrequency(f)}
                  className={cn("py-2.5 rounded-xl text-center border-2 font-semibold text-sm capitalize", frequency === f ? "border-slate-900 bg-slate-50" : "border-slate-200 bg-white")}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 mb-1 block">{tr('selectPayment', settings.language)}</label>
            <div className="grid grid-cols-4 gap-2">
              {(['cash', 'upi', 'card', 'other'] as PaymentMethod[]).map(p => {
                const pm = PAYMENT_METHODS[p];
                return (
                  <button key={p} onClick={() => setPayment(p)}
                    className={cn("p-2 rounded-xl text-center border-2", payment === p ? "border-slate-900 bg-slate-50" : "border-slate-200 bg-white")}>
                    <div className="text-xl mb-0.5">{pm.icon}</div>
                    <div className="text-[10px] font-semibold">{pm.name}</div>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
            <div>
              <div className="text-sm font-semibold">{active ? tr('active', settings.language) : tr('inactive', settings.language)}</div>
              <div className="text-[10px] text-slate-500">Pause to exclude from monthly total</div>
            </div>
            <button onClick={() => setActive(!active)}
              className={cn("w-12 h-6 rounded-full transition-colors relative", active ? "bg-emerald-500" : "bg-slate-300")}>
              <div className={cn("absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all", active ? "left-6" : "left-0.5")}/>
            </button>
          </div>
        </div>
        <div className="p-4 border-t border-slate-200 grid grid-cols-2 gap-2">
          <button onClick={onClose} className="py-3 rounded-xl border-2 border-slate-200 font-bold">{tr('cancel', settings.language)}</button>
          <button onClick={handleSave} disabled={!amount || !description} className="py-3 rounded-xl bg-slate-900 text-white font-bold disabled:opacity-40">{tr('save', settings.language)}</button>
        </div>
      </div>
    </div>
  );
}

function CustomersView({ settings, customers, creditTx, onUpdate }: { settings: AppSettings; customers: Customer[]; creditTx: CreditTransaction[]; onUpdate: () => void }) {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');

  const customerBalances: Record<string, number> = {};
  creditTx.forEach(tx => {
    if (tx.type === 'credit') customerBalances[tx.customerId] = (customerBalances[tx.customerId] || 0) + tx.amount;
    else customerBalances[tx.customerId] = (customerBalances[tx.customerId] || 0) - tx.amount;
  });

  const addCustomer = () => {
    if (!name) return;
    const newCustomer: Customer = { id: Date.now().toString(), name, phone, createdAt: Date.now() };
    const list = [...customers, newCustomer];
    storage.saveCustomers(list);
    if (amount) {
      const tx: CreditTransaction = {
        id: Date.now().toString() + Math.random(),
        customerId: newCustomer.id,
        type: 'credit',
        amount: parseFloat(amount),
        date: new Date().toISOString().split('T')[0],
        timestamp: Date.now(),
      };
      storage.saveCreditTx([...creditTx, tx]);
    }
    setName(''); setPhone(''); setAmount(''); setShowAdd(false);
    onUpdate();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">{tr('customers', settings.language)}</h1>
        <button onClick={() => setShowAdd(true)} className="bg-violet-600 text-white text-sm font-bold rounded-full px-4 py-2 flex items-center gap-1">
          <Plus size={16}/> Add
        </button>
      </div>
      {showAdd && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Customer name" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200"/>
          <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Phone (optional)" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200"/>
          <input value={amount} onChange={e => setAmount(e.target.value)} type="number" placeholder="Opening credit amount (optional)" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200"/>
          <div className="flex gap-2">
            <button onClick={() => setShowAdd(false)} className="flex-1 py-2 rounded-lg border">Cancel</button>
            <button onClick={addCustomer} className="flex-1 py-2 rounded-lg bg-violet-600 text-white">Save</button>
          </div>
        </div>
      )}
      {customers.length === 0 ? (
        <div className="p-12 text-center text-slate-500">
          <Users className="mx-auto mb-3 text-slate-300" size={48}/>
          <div>No customers yet</div>
        </div>
      ) : (
        <div className="space-y-2">
          {customers.map(c => {
            const balance = customerBalances[c.id] || 0;
            return (
              <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-violet-100 text-violet-600 font-bold flex items-center justify-center">
                  {c.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm">{c.name}</div>
                  {c.phone && <div className="text-xs text-slate-500">{c.phone}</div>}
                </div>
                <div className={cn("font-bold text-sm", balance > 0 ? "text-rose-600" : "text-emerald-600")}>
                  {balance > 0 ? `Owes ${formatCurrency(balance, settings.currency)}` : balance < 0 ? `Advance ${formatCurrency(-balance, settings.currency)}` : 'Settled'}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PettyView({ settings, entries, onUpdate }: { settings: AppSettings; entries: PettyCashEntry[]; onUpdate: () => void }) {
  const [showAdd, setShowAdd] = useState(false);
  const [type, setType] = useState<'in' | 'out'>('out');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  const balance = entries.reduce((s, e) => s + (e.type === 'in' ? e.amount : -e.amount), 0) + (settings.openingCash || 0);

  const add = () => {
    const amt = parseFloat(amount);
    if (!amt) return;
    const entry: PettyCashEntry = { id: Date.now().toString(), type, amount: amt, description, date: new Date().toISOString().split('T')[0], timestamp: Date.now() };
    storage.savePetty([...entries, entry]);
    setAmount(''); setDescription(''); setShowAdd(false);
    onUpdate();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">{tr('petty', settings.language)}</h1>
      <div className="bg-gradient-to-br from-amber-500 to-orange-600 text-white p-5 rounded-2xl">
        <div className="text-xs opacity-80">Current Balance</div>
        <div className="text-3xl font-extrabold mt-1">{formatCurrency(balance, settings.currency)}</div>
      </div>
      <button onClick={() => setShowAdd(true)} className="w-full p-3 bg-amber-600 text-white font-bold rounded-xl flex items-center justify-center gap-2">
        <Plus size={16}/> Add Entry
      </button>
      {showAdd && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setType('in')} className={cn("py-2 rounded-lg font-bold", type === 'in' ? "bg-emerald-600 text-white" : "bg-slate-100")}>Cash In</button>
            <button onClick={() => setType('out')} className={cn("py-2 rounded-lg font-bold", type === 'out' ? "bg-rose-600 text-white" : "bg-slate-100")}>Cash Out</button>
          </div>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200"/>
          <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200"/>
          <div className="flex gap-2">
            <button onClick={() => setShowAdd(false)} className="flex-1 py-2 rounded-lg border">Cancel</button>
            <button onClick={add} className="flex-1 py-2 rounded-lg bg-amber-600 text-white">Save</button>
          </div>
        </div>
      )}
      {entries.length === 0 ? (
        <div className="p-12 text-center text-slate-500">
          <Wallet className="mx-auto mb-3 text-slate-300" size={48}/>
          <div>No entries yet</div>
        </div>
      ) : (
        <div className="space-y-2">
          {entries.slice().reverse().map(e => (
            <div key={e.id} className="bg-white rounded-2xl border border-slate-200 p-3 flex items-center gap-3">
              <div className={cn("w-10 h-10 rounded-full flex items-center justify-center font-bold", e.type === 'in' ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600")}>
                {e.type === 'in' ? <ArrowUpRight size={20}/> : <ArrowDownRight size={20}/>}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-sm">{e.description || (e.type === 'in' ? 'Cash In' : 'Cash Out')}</div>
                <div className="text-xs text-slate-500">{e.date}</div>
              </div>
              <div className={cn("font-bold", e.type === 'in' ? "text-emerald-600" : "text-rose-600")}>
                {e.type === 'in' ? '+' : '-'}{formatCurrency(e.amount, settings.currency)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function LoansView({ settings, loans, onUpdate }: { settings: AppSettings; loans: Loan[]; onUpdate: () => void }) {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [lender, setLender] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [emiAmount, setEmiAmount] = useState('');
  const [rate, setRate] = useState('');

  const add = () => {
    const ta = parseFloat(totalAmount);
    const emi = parseFloat(emiAmount);
    if (!name || !ta || !emi) return;
    const loan: Loan = {
      id: Date.now().toString(),
      type: 'emi', name, lender,
      totalAmount: ta, emiAmount: emi,
      interestRate: parseFloat(rate) || undefined,
      startDate: new Date().toISOString().split('T')[0],
      categoryId: 'emi', autoDeduct: false, paidEMIs: [],
    };
    storage.saveLoans([...loans, loan]);
    setName(''); setLender(''); setTotalAmount(''); setEmiAmount(''); setRate(''); setShowAdd(false);
    onUpdate();
  };

  const totalMonthly = loans.reduce((s, l) => s + l.emiAmount, 0);
  const totalOutstanding = loans.reduce((s, l) => s + (l.totalAmount - (l.paidEMIs?.length || 0) * l.emiAmount), 0);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">{tr('loans', settings.language)}</h1>
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white p-4 rounded-2xl">
          <div className="text-xs opacity-80">Monthly EMI</div>
          <div className="text-xl font-extrabold mt-1">{formatCurrency(totalMonthly, settings.currency)}</div>
        </div>
        <div className="bg-gradient-to-br from-rose-500 to-pink-600 text-white p-4 rounded-2xl">
          <div className="text-xs opacity-80">Outstanding</div>
          <div className="text-xl font-extrabold mt-1">{formatCurrency(totalOutstanding, settings.currency)}</div>
        </div>
      </div>
      <button onClick={() => setShowAdd(true)} className="w-full p-3 bg-indigo-600 text-white font-bold rounded-xl flex items-center justify-center gap-2">
        <Plus size={16}/> Add Loan/EMI
      </button>
      {showAdd && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Loan name (e.g., Home Loan)" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200"/>
          <input value={lender} onChange={e => setLender(e.target.value)} placeholder="Lender (HDFC, SBI, etc.)" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200"/>
          <input type="number" value={totalAmount} onChange={e => setTotalAmount(e.target.value)} placeholder="Total amount" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200"/>
          <input type="number" value={emiAmount} onChange={e => setEmiAmount(e.target.value)} placeholder="EMI amount" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200"/>
          <input type="number" value={rate} onChange={e => setRate(e.target.value)} placeholder="Interest rate % (optional)" className="w-full px-3 py-2 rounded-lg border-2 border-slate-200"/>
          <div className="flex gap-2">
            <button onClick={() => setShowAdd(false)} className="flex-1 py-2 rounded-lg border">Cancel</button>
            <button onClick={add} className="flex-1 py-2 rounded-lg bg-indigo-600 text-white">Save</button>
          </div>
        </div>
      )}
      {loans.length === 0 ? (
        <div className="p-12 text-center text-slate-500">
          <CreditCard className="mx-auto mb-3 text-slate-300" size={48}/>
          <div>No loans added</div>
        </div>
      ) : (
        <div className="space-y-2">
          {loans.map(l => {
            const paid = l.paidEMIs?.length || 0;
            const months = Math.ceil(l.totalAmount / l.emiAmount);
            const pct = (paid / months) * 100;
            return (
              <div key={l.id} className="bg-white rounded-2xl border border-slate-200 p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="font-bold">{l.name}</div>
                    {l.lender && <div className="text-xs text-slate-500">{l.lender}</div>}
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{formatCurrency(l.emiAmount, settings.currency)}/mo</div>
                    {l.interestRate && <div className="text-xs text-slate-500">{l.interestRate}% p.a.</div>}
                  </div>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500" style={{ width: `${pct}%` }}/>
                </div>
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>{paid}/{months} paid</span>
                  <span>{Math.round(pct)}%</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MoreView({ settings, isBusinessMode, onNav, onSwitchMode, onSettings, categoryBudgets, expenses, onAddBudget, onDailyClose, onDataExport, onEditBudget }: {
  settings: AppSettings; isBusinessMode: boolean; onNav: (t: Tab) => void; onSwitchMode: () => void; onSettings: () => void;
  categoryBudgets: CategoryBudget[]; expenses: Expense[]; onAddBudget: () => void;
  onDailyClose?: () => void; onDataExport?: () => void; onEditBudget?: (id: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F172A]">{tr('moreTools', settings.language)}</h1>
        <p className="text-sm text-slate-500">{tr('extraFeatures', settings.language)}</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {isBusinessMode ? (
          <>
            <MoreCard icon="📅" title="Daily Book" onClick={() => onNav('recurring')} color="from-amber-400 to-orange-500"/>
            <MoreCard icon="💳" title={tr('loans', settings.language)} onClick={() => onNav('loans')} color="from-indigo-400 to-purple-500"/>
            <MoreCard icon="📝" title="Cheques" onClick={() => onNav('cheques')} color="from-blue-400 to-cyan-500"/>
            <MoreCard icon="📦" title="Inventory" onClick={() => onNav('inventory')} color="from-emerald-400 to-teal-500"/>
            <MoreCard icon="🧾" title="GST" onClick={() => onNav('gst')} color="from-rose-400 to-pink-500"/>
            <MoreCard icon="🔔" title="Reminders" onClick={() => onNav('reminders')} color="from-green-400 to-emerald-500"/>
          </>
        ) : (
          <>
            <MoreCard icon="📅" title={tr('viewCalendar', settings.language)} onClick={() => onNav('calendar')} color="from-blue-400 to-cyan-500"/>
            <MoreCard icon="🔁" title={tr('recurring', settings.language)} onClick={() => onNav('recurring')} color="from-violet-400 to-purple-500"/>
            <MoreCard icon="💳" title={tr('loans', settings.language)} onClick={() => onNav('loans')} color="from-indigo-400 to-purple-500"/>
            <MoreCard icon="⚙️" title={tr('settings', settings.language)} onClick={onSettings} color="from-slate-400 to-slate-600"/>
          </>
        )}
      </div>

      {/* Tools section: daily close + backup + budget management */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 space-y-2">
        <h3 className="font-bold text-xs text-slate-500 uppercase tracking-wider mb-1">Tools</h3>
        {isBusinessMode && onDailyClose && (
          <button onClick={onDailyClose} className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 flex items-center gap-3 text-left">
            <div className="w-9 h-9 rounded-lg bg-[#0F172A] text-white flex items-center justify-center text-base">🔒</div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm text-[#0F172A]">Daily Closing</div>
              <div className="text-[10px] text-slate-500">End-of-day summary & lock</div>
            </div>
          </button>
        )}
        {onDataExport && (
          <button onClick={onDataExport} className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 flex items-center gap-3 text-left">
            <div className="w-9 h-9 rounded-lg bg-[#0F172A] text-white flex items-center justify-center text-base">💾</div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm text-[#0F172A]">Backup & Restore</div>
              <div className="text-[10px] text-slate-500">Export / import CSV, JSON, PDF</div>
            </div>
          </button>
        )}
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-bold">Sub-budgets by category</h3>
          <button onClick={onAddBudget} className="text-xs font-semibold text-emerald-600">+ Add</button>
        </div>
        {categoryBudgets.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-sm">No sub-budgets yet</div>
        ) : (
          <div className="space-y-2">
            {categoryBudgets.slice(0, 5).map((b, i) => {
              const cat = DEFAULT_CATEGORIES.find(c => c.id === b.categoryId);
              const spent = expenses.filter(e => e.category === b.categoryId && e.type === 'expense' && e.date.startsWith(new Date().toISOString().slice(0,7))).reduce((s, e) => s + e.amount, 0);
              const pct = b.amount > 0 ? Math.min(100, (spent / b.amount) * 100) : 0;
              return (
                <div key={i}>
                  <button
                    onClick={() => onEditBudget?.(b.categoryId)}
                    className="w-full flex items-center justify-between mb-1 text-sm hover:bg-slate-50 rounded-lg p-1 -m-1"
                  >
                    <span>{cat?.icon} {cat?.name}</span>
                    <span className="font-bold">{formatCurrency(spent, settings.currency, true)} / {formatCurrency(b.amount, settings.currency, true)}</span>
                  </button>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={cn("h-full", pct > 90 ? "bg-rose-500" : "bg-emerald-500")} style={{ width: `${pct}%` }}/>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <button onClick={() => {
        if (confirm(isBusinessMode ? tr('switchToPersonal', settings.language) + '?' : tr('switchToBusiness', settings.language) + '?')) {
          onSwitchMode();
        }
      }} className="w-full p-3 bg-slate-900 text-white font-bold rounded-xl">
        {isBusinessMode ? tr('switchToPersonal', settings.language) : tr('switchToBusiness', settings.language)}
      </button>
    </div>
  );
}

function MoreCard({ icon, title, onClick, color }: { icon: string; title: string; onClick: () => void; color: string }) {
  return (
    <button onClick={onClick} className={cn("p-4 rounded-2xl text-white text-left bg-gradient-to-br shadow-lg", color)}>
      <div className="text-3xl mb-2">{icon}</div>
      <div className="font-bold text-sm">{title}</div>
    </button>
  );
}

function SettingsView({ settings, onChange, isBusinessMode, onNav, onShowTutorial }: { settings: AppSettings; onChange: (s: AppSettings) => void; isBusinessMode: boolean; onNav?: (t: string) => void; onShowTutorial?: () => void }) {
  const [editBiz, setEditBiz] = useState(false);
  const [bizName, setBizName] = useState(settings.businessName || '');
  const [gstin, setGstin] = useState(settings.gstin || '');
  const [openingCash, setOpeningCash] = useState(settings.openingCash?.toString() || '');
  const [openingUpi, setOpeningUpi] = useState(settings.openingUpi?.toString() || '');

  const langs: { code: Language; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'ta', label: 'தமிழ்' },
    { code: 'hi', label: 'हिंदी' },
    { code: 'te', label: 'తెలుగు' },
    { code: 'kn', label: 'ಕನ್ನಡ' },
    { code: 'ml', label: 'മലയാളം' },
  ];

  const saveBiz = () => {
    onChange({
      ...settings,
      businessName: bizName.trim() || undefined,
      gstin: gstin.trim() || undefined,
      openingCash: parseFloat(openingCash) || 0,
      openingUpi: parseFloat(openingUpi) || 0,
    });
    setEditBiz(false);
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold">{tr('settings', settings.language)}</h1>
      <div className="bg-white rounded-2xl border border-slate-200 divide-y">
        <div className="p-4 flex items-center justify-between">
          <div>
            <div className="font-semibold text-sm">{tr('language', settings.language)}</div>
            <div className="text-xs text-slate-500">{langs.find(l => l.code === settings.language)?.label}</div>
          </div>
          <select value={settings.language} onChange={(e) => onChange({ ...settings, language: e.target.value as Language })}
            className="text-sm bg-slate-100 rounded-lg px-3 py-1.5 font-semibold">
            {langs.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
        </div>
        <div className="p-4 flex items-center justify-between">
          <div>
            <div className="font-semibold text-sm">{tr('currency', settings.language)}</div>
            <div className="text-xs text-slate-500">{settings.currency}</div>
          </div>
          <select value={settings.currency} onChange={(e) => onChange({ ...settings, currency: e.target.value })}
            className="text-sm bg-slate-100 rounded-lg px-3 py-1.5 font-semibold">
            {['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'AUD', 'CAD', 'JPY'].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="p-4 flex items-center justify-between">
          <div>
            <div className="font-semibold text-sm">{tr('theme', settings.language)}</div>
            <div className="text-xs text-slate-500">{settings.theme === 'dark' ? tr('dark', settings.language) : tr('light', settings.language)}</div>
          </div>
          <button onClick={() => onChange({ ...settings, theme: settings.theme === 'dark' ? 'light' : 'dark' })}
            className="p-2 rounded-full bg-slate-100">
            {settings.theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}
          </button>
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-sm font-bold text-[#0F172A]">{tr('monthlyBudget', settings.language)}</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">{tr('autoCalculated', settings.language)}</p>
          </div>
          {onNav && (
            <button onClick={() => onNav('more')} className="text-xs font-bold text-[#0F172A] hover:underline">
              {tr('manageSubBudgets', settings.language)} →
            </button>
          )}
        </div>
      </div>

      {/* Business details — only for business mode */}
      {isBusinessMode && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm">{tr('businessDetails', settings.language)}</h3>
            <button onClick={() => editBiz ? saveBiz() : setEditBiz(true)}
              className="text-xs font-semibold text-violet-600">
              {editBiz ? tr('saveChanges', settings.language) : tr('edit', settings.language)}
            </button>
          </div>
          {editBiz ? (
            <>
              <div>
                <label className="text-xs text-slate-500 block mb-1">{tr('businessName', settings.language)}</label>
                <input value={bizName} onChange={e => setBizName(e.target.value)} placeholder="My Shop / Consultancy"
                  className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
              </div>
              <div>
                <label className="text-xs text-slate-500 block mb-1">{tr('gstin', settings.language)} (optional)</label>
                <input value={gstin} onChange={e => setGstin(e.target.value.toUpperCase())} placeholder="22AAAAA0000A1Z5" maxLength={15}
                  className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm uppercase" />
              </div>
              <div className="border-t border-slate-100 pt-3">
                <label className="text-xs text-slate-500 block mb-2 font-semibold">{tr('openingBalances', settings.language)}</label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-500 block mb-1">{tr('openingCash', settings.language)}</label>
                    <input type="number" value={openingCash} onChange={e => setOpeningCash(e.target.value)} placeholder="0"
                      className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 block mb-1">{tr('openingUpi', settings.language)}</label>
                    <input type="number" value={openingUpi} onChange={e => setOpeningUpi(e.target.value)} placeholder="0"
                      className="w-full px-3 py-2 rounded-lg border-2 border-slate-200 text-sm" />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">{tr('businessName', settings.language)}</span>
                <span className="font-semibold">{settings.businessName || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{tr('gstin', settings.language)}</span>
                <span className="font-mono text-xs font-semibold">{settings.gstin || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{tr('openingCash', settings.language)}</span>
                <span className="font-semibold">{formatCurrency(settings.openingCash || 0, settings.currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{tr('openingUpi', settings.language)}</span>
                <span className="font-semibold">{formatCurrency(settings.openingUpi || 0, settings.currency)}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {settings.userName && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center">
            {settings.userName.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-bold">{settings.userName}</div>
            <div className="text-xs text-slate-500">{isBusinessMode ? 'Business mode' : 'Personal mode'}{settings.businessName ? ` · ${settings.businessName}` : ''}</div>
          </div>
        </div>
      )}
      {/* Help & Tutorial */}
      {onShowTutorial && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
          <h3 className="font-bold text-sm text-[#0F172A] mb-2">Help & Support</h3>
          <button onClick={onShowTutorial} className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-left flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#0F172A] text-white flex items-center justify-center text-base">🎓</div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm">Show tutorial again</div>
              <div className="text-[10px] text-slate-500">8-step walkthrough of all features</div>
            </div>
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="text-xs text-slate-500 text-center">RUVA v1.0 · Made with ❤️ in India</div>
      </div>
      <button onClick={() => { if (confirm(tr('areYouSure', settings.language))) { storage.reset(); location.reload(); } }}
        className="w-full p-3 text-rose-600 font-bold rounded-xl border-2 border-rose-200">
        {tr('resetAll', settings.language)}
      </button>
    </div>
  );
}

function ComingSoon({ title }: { title: string }) {
  return (
    <div className="p-12 text-center">
      <Sparkles className="mx-auto mb-3 text-amber-400" size={48}/>
      <h1 className="text-2xl font-extrabold mb-2">{title}</h1>
      <p className="text-slate-500 text-sm">This feature is coming soon.<br/>Stay tuned for updates!</p>
    </div>
  );
}

