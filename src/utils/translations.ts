import type { Language } from '../types';

type TKey =
  | 'appName' | 'tagline' | 'home' | 'expenses' | 'reports' | 'trends' | 'more' | 'settings'
  | 'addExpense' | 'addIncome' | 'amount' | 'description' | 'category' | 'date' | 'save' | 'cancel'
  | 'today' | 'yesterday' | 'thisMonth' | 'thisWeek' | 'totalSpent' | 'totalIncome' | 'net' | 'count'
  | 'addFirstExpense' | 'noExpenses' | 'budget' | 'setBudget' | 'budgetExceeded'
  | 'exportCSV' | 'exportPDF' | 'export' | 'import' | 'language' | 'currency' | 'theme'
  | 'light' | 'dark' | 'name' | 'welcome' | 'getStarted' | 'personal' | 'business'
  | 'recurring' | 'subBudgets' | 'cash' | 'upi' | 'card' | 'other' | 'allCategories'
  | 'recent' | 'seeAll' | 'addNew' | 'delete' | 'edit' | 'done' | 'close' | 'active' | 'inactive' | 'frequency' | 'dailyLabel' | 'weeklyLabel'
  | 'monthlyBudget' | 'setMonthlyBudget' | 'budgetLeft' | 'overBudget' | 'businessDetails' | 'openingBalances' | 'saveChanges' | 'autoCalculated' | 'budgetExceededAlert' | 'budgetWarning' | 'alreadyOvershot' | 'saveAnyway' | 'reduceAmount' | 'overshotItems' | 'manageSubBudgets' | 'noBudget' | 'addBudget' | 'addFirstBudget' | 'totalBudget' | 'progressToMilestone'
  | 'spent' | 'income' | 'expense' | 'search' | 'filter' | 'thisYear' | 'custom'
  | 'expenseAdded' | 'expenseDeleted' | 'selectCategory' | 'selectPayment' | 'note'
  | 'openCamera' | 'addReceipt' | 'receipt' | 'customers' | 'petty' | 'loans' | 'cheques'
  | 'inventory' | 'gst' | 'reminders' | 'daily' | 'switchMode' | 'switchToPersonal' | 'switchToBusiness'
  | 'rupee' | 'gstin' | 'openingCash' | 'openingUpi' | 'businessName' | 'businessType'
  | 'salaried' | 'freelancer' | 'smallBusiness' | 'student' | 'homemaker' | 'other'
  | 'selectLanguage' | 'selectCurrency' | 'enterName' | 'continueBtn' | 'spendingPatterns'
  | 'topCategories' | 'paymentMethods' | 'dailyAverage' | 'incomeVsExpense' | 'noDataYet'
  | 'viewCalendar' | 'viewReports' | 'viewTrends' | 'moreTools' | 'extraFeatures' | 'quickStats'
  | 'resetAll' | 'confirmReset' | 'areYouSure' | 'back' | 'next' | 'skip' | 'finish' | 'letsGo';

const translations: Record<Language, Record<TKey, string>> = {
  en: {
    appName: 'RUVA', tagline: 'Fast Expense Tracker for India',
    home: 'Home', expenses: 'Expenses', reports: 'Reports', trends: 'Trends', more: 'More', settings: 'Settings',
    addExpense: 'Add Expense', addIncome: 'Add Income', amount: 'Amount', description: 'Description', category: 'Category', date: 'Date', save: 'Save', cancel: 'Cancel',
    today: 'Today', yesterday: 'Yesterday', thisMonth: 'This Month', thisWeek: 'This Week', totalSpent: 'Total Spent', totalIncome: 'Total Income', net: 'Net', count: 'Count',
    addFirstExpense: 'Add your first expense to get started', noExpenses: 'No expenses yet',
    budget: 'Budget', setBudget: 'Set Budget', budgetExceeded: 'Budget exceeded',
    exportCSV: 'Export CSV', exportPDF: 'Export PDF', export: 'Export', import: 'Import',
    language: 'Language', currency: 'Currency', theme: 'Theme',
    light: 'Light', dark: 'Dark', name: 'Name', welcome: 'Welcome', getStarted: 'Get Started',
    personal: 'Personal', business: 'Business', recurring: 'Recurring', subBudgets: 'Sub-budgets',
    cash: 'Cash', upi: 'UPI', card: 'Card', other: 'Other', allCategories: 'All Categories',
    recent: 'Recent', seeAll: 'See all', addNew: 'Add new', delete: 'Delete', edit: 'Edit', done: 'Done', close: 'Close',
    monthlyBudget: 'Monthly Budget', setMonthlyBudget: 'Set monthly budget', budgetLeft: 'Budget left', overBudget: 'Over budget',
    spent: 'Spent', income: 'Income', expense: 'Expense', search: 'Search', filter: 'Filter', thisYear: 'This year', custom: 'Custom',
    expenseAdded: 'Expense added', expenseDeleted: 'Expense deleted', selectCategory: 'Select category', selectPayment: 'Select payment', note: 'Note',
    openCamera: 'Camera', addReceipt: 'Add receipt', receipt: 'Receipt', customers: 'Customers', petty: 'Petty Cash', loans: 'Loans/EMI', cheques: 'Cheques',
    inventory: 'Inventory', gst: 'GST', reminders: 'Reminders', daily: 'Daily Book', switchMode: 'Switch Mode', switchToPersonal: 'Switch to Personal', switchToBusiness: 'Switch to Business',
    rupee: 'Rupee', gstin: 'GSTIN', openingCash: 'Opening Cash', openingUpi: 'Opening UPI', businessName: 'Business Name', businessType: 'Business Type',
    salaried: 'Salaried', freelancer: 'Freelancer', smallBusiness: 'Small Business', student: 'Student', homemaker: 'Homemaker',
    selectLanguage: 'Select Language', selectCurrency: 'Select Currency', enterName: 'Enter your name', continueBtn: 'Continue', spendingPatterns: 'Your spending patterns',
    topCategories: 'Top Categories', paymentMethods: 'Payment Methods', dailyAverage: 'Daily Average', incomeVsExpense: 'Income vs Expense', noDataYet: 'No data yet',
    viewCalendar: 'Calendar', viewReports: 'Reports', viewTrends: 'Trends', moreTools: 'More Tools', extraFeatures: 'Extra features for power users', quickStats: 'Quick Stats',
    resetAll: 'Reset All Data', confirmReset: 'Confirm reset', areYouSure: 'Are you sure? This cannot be undone.',
    back: 'Back', next: 'Next', skip: 'Skip', finish: 'Finish', letsGo: "Let's Go",
    active: 'Active', inactive: 'Inactive', frequency: 'Frequency', dailyLabel: 'Daily', weeklyLabel: 'Weekly',
    businessDetails: 'Business Details', openingBalances: 'Opening Balances', saveChanges: 'Save Changes',
    autoCalculated: 'Auto-calculated from category budgets', budgetExceededAlert: 'Budget exceeded!', budgetWarning: 'Budget warning', alreadyOvershot: 'Already overshot!', saveAnyway: 'Save anyway', reduceAmount: 'Reduce amount', overshotItems: 'Overshot items', manageSubBudgets: 'Manage sub-budgets', noBudget: 'No budget set', addBudget: 'Add budget', addFirstBudget: 'Add your first budget to start tracking', totalBudget: 'Total budget', progressToMilestone: 'Progress to next milestone',
  },
  ta: {
    appName: 'ரூவா', tagline: 'இந்தியாவுக்கான விரைவு செலவு கண்காணிப்பு',
    home: 'முகப்பு', expenses: 'செலவுகள்', reports: 'அறிக்கைகள்', trends: 'போக்குகள்', more: 'மேலும்', settings: 'அமைப்புகள்',
    addExpense: 'செலவு சேர்', addIncome: 'வருமானம் சேர்', amount: 'தொகை', description: 'விவரம்', category: 'வகை', date: 'தேதி', save: 'சேமி', cancel: 'ரத்து',
    today: 'இன்று', yesterday: 'நேற்று', thisMonth: 'இந்த மாதம்', thisWeek: 'இந்த வாரம்', totalSpent: 'மொத்த செலவு', totalIncome: 'மொத்த வருமானம்', net: 'நிகர', count: 'எண்ணிக்கை',
    addFirstExpense: 'தொடங்குவதற்கு முதல் செலவைச் சேர்க்கவும்', noExpenses: 'இன்னும் செலவுகள் இல்லை',
    budget: 'பட்ஜெட்', setBudget: 'பட்ஜெட் அமை', budgetExceeded: 'பட்ஜெட் மீறப்பட்டது',
    exportCSV: 'CSV ஏற்றுமதி', exportPDF: 'PDF ஏற்றுமதி', export: 'ஏற்றுமதி', import: 'இறக்குமதி',
    language: 'மொழி', currency: 'நாணயம்', theme: 'தீம்',
    light: 'ஒளி', dark: 'இருள்', name: 'பெயர்', welcome: 'வரவேற்கிறோம்', getStarted: 'தொடங்கு',
    personal: 'தனிப்பட்ட', business: 'வணிகம்', recurring: 'தொடர்ச்சியான', subBudgets: 'துணை பட்ஜெட்',
    cash: 'பணம்', upi: 'UPI', card: 'கார்டு', other: 'மற்றவை', allCategories: 'அனைத்து வகைகள்',
    recent: 'சமீபத்திய', seeAll: 'அனைத்தும்', addNew: 'புதியது சேர்', delete: 'நீக்கு', edit: 'திருத்து', done: 'முடிந்தது', close: 'மூடு',
    monthlyBudget: 'மாதாந்திர பட்ஜெட்', setMonthlyBudget: 'மாதாந்திர பட்ஜெட் அமை', budgetLeft: 'மீதமுள்ள பட்ஜெட்', overBudget: 'பட்ஜெட் மீறல்',
    spent: 'செலவு', income: 'வருமானம்', expense: 'செலவு', search: 'தேடு', filter: 'வடிகட்டு', thisYear: 'இந்த ஆண்டு', custom: 'தனிப்பயன்',
    expenseAdded: 'செலவு சேர்க்கப்பட்டது', expenseDeleted: 'செலவு நீக்கப்பட்டது', selectCategory: 'வகையைத் தேர்ந்தெடு', selectPayment: 'கட்டணத்தைத் தேர்ந்தெடு', note: 'குறிப்பு',
    openCamera: 'கேமரா', addReceipt: 'ரசீது சேர்', receipt: 'ரசீது', customers: 'வாடிக்கையாளர்கள்', petty: 'சிறு பணம்', loans: 'கடன்கள்/EMI', cheques: 'காசோலைகள்',
    inventory: 'சரக்கு', gst: 'GST', reminders: 'நினைவூட்டிகள்', daily: 'தினப்பதிவு', switchMode: 'முறை மாற்று', switchToPersonal: 'தனிப்பட்ட முறைக்கு மாற்று', switchToBusiness: 'வணிக முறைக்கு மாற்று',
    rupee: 'ரூபாய்', gstin: 'GSTIN', openingCash: 'தொடக்க பணம்', openingUpi: 'தொடக்க UPI', businessName: 'வணிக பெயர்', businessType: 'வணிக வகை',
    salaried: 'ஊதியம் பெறுபவர்', freelancer: 'ஃப்ரீலான்ஸர்', smallBusiness: 'சிறு வணிகம்', student: 'மாணவர்', homemaker: 'இல்லத்தரசி',
    selectLanguage: 'மொழியைத் தேர்ந்தெடு', selectCurrency: 'நாணயத்தைத் தேர்ந்தெடு', enterName: 'உங்கள் பெயரை உள்ளிடவும்', continueBtn: 'தொடரு', spendingPatterns: 'உங்கள் செலவு பழக்கங்கள்',
    topCategories: 'முக்கிய வகைகள்', paymentMethods: 'கட்டண முறைகள்', dailyAverage: 'தினசரி சராசரி', incomeVsExpense: 'வருமானம் vs செலவு', noDataYet: 'தரவு இல்லை',
    viewCalendar: 'நாட்காட்டி', viewReports: 'அறிக்கைகள்', viewTrends: 'போக்குகள்', moreTools: 'கூடுதல் கருவிகள்', extraFeatures: 'கூடுதல் அம்சங்கள்', quickStats: 'விரைவு புள்ளிவிவரங்கள்',
    resetAll: 'அனைத்தையும் மீட்டமை', confirmReset: 'மீட்டமைப்பை உறுதிப்படுத்து', areYouSure: 'நீங்கள் உறுதியாக இருக்கிறீர்களா? இதை மாற்ற முடியாது.',
    back: 'பின்', next: 'அடுத்து', skip: 'தவிர்', finish: 'முடி', letsGo: 'செல்வோம்',
    active: 'செயலில்', inactive: 'செயலற்றது', frequency: 'அதிர்வெண்', dailyLabel: 'தினமும்', weeklyLabel: 'வாராந்திர',
    businessDetails: 'வணிக விவரங்கள்', openingBalances: 'தொடக்க இருப்பு', saveChanges: 'மாற்றங்களை சேமி',
    autoCalculated: 'வகை பட்ஜெட்களிலிருந்து தானாக கணக்கிடப்படுகிறது', budgetExceededAlert: 'பட்ஜெட் மீறப்பட்டது!', budgetWarning: 'பட்ஜெட் எச்சரிக்கை', alreadyOvershot: 'ஏற்கனவே மீறியது!', saveAnyway: 'எப்படியும் சேமி', reduceAmount: 'தொகையை குறை', overshotItems: 'மீறிய உருப்படிகள்', manageSubBudgets: 'துணை பட்ஜெட்களை நிர்வகி', noBudget: 'பட்ஜெட் அமைக்கப்படவில்லை', addBudget: 'பட்ஜெட் சேர்', addFirstBudget: 'கண்காணிக்க தொடங்க உங்கள் முதல் பட்ஜெட்டைச் சேர்க்கவும்', totalBudget: 'மொத்த பட்ஜெட்', progressToMilestone: 'அடுத்த மைல்கல்லுக்கு முன்னேற்றம்',
  },
  hi: {
    appName: 'रुवा', tagline: 'भारत के लिए तेज़ खर्च ट्रैकर',
    home: 'होम', expenses: 'खर्च', reports: 'रिपोर्ट', trends: 'रुझान', more: 'और', settings: 'सेटिंग्स',
    addExpense: 'खर्च जोड़ें', addIncome: 'आय जोड़ें', amount: 'राशि', description: 'विवरण', category: 'श्रेणी', date: 'तारीख', save: 'सहेजें', cancel: 'रद्द करें',
    today: 'आज', yesterday: 'कल', thisMonth: 'इस महीने', thisWeek: 'इस हफ्ते', totalSpent: 'कुल खर्च', totalIncome: 'कुल आय', net: 'शुद्ध', count: 'गिनती',
    addFirstExpense: 'शुरू करने के लिए अपना पहला खर्च जोड़ें', noExpenses: 'अभी तक कोई खर्च नहीं',
    budget: 'बजट', setBudget: 'बजट सेट करें', budgetExceeded: 'बजट पार',
    exportCSV: 'CSV निर्यात', exportPDF: 'PDF निर्यात', export: 'निर्यात', import: 'आयात',
    language: 'भाषा', currency: 'मुद्रा', theme: 'थीम',
    light: 'हल्की', dark: 'गहरी', name: 'नाम', welcome: 'स्वागत', getStarted: 'शुरू करें',
    personal: 'व्यक्तिगत', business: 'व्यवसाय', recurring: 'आवर्ती', subBudgets: 'उप-बजट',
    cash: 'नकद', upi: 'UPI', card: 'कार्ड', other: 'अन्य', allCategories: 'सभी श्रेणियाँ',
    recent: 'हाल का', seeAll: 'सभी देखें', addNew: 'नया जोड़ें', delete: 'हटाएं', edit: 'संपादित करें', done: 'हो गया', close: 'बंद करें',
    monthlyBudget: 'मासिक बजट', setMonthlyBudget: 'मासिक बजट सेट करें', budgetLeft: 'बजट शेष', overBudget: 'बजट से अधिक',
    spent: 'खर्च', income: 'आय', expense: 'खर्च', search: 'खोजें', filter: 'फ़िल्टर', thisYear: 'इस वर्ष', custom: 'कस्टम',
    expenseAdded: 'खर्च जोड़ा गया', expenseDeleted: 'खर्च हटाया गया', selectCategory: 'श्रेणी चुनें', selectPayment: 'भुगतान चुनें', note: 'नोट',
    openCamera: 'कैमरा', addReceipt: 'रसीद जोड़ें', receipt: 'रसीद', customers: 'ग्राहक', petty: 'पेटी कैश', loans: 'ऋण/EMI', cheques: 'चेक',
    inventory: 'इन्वेंटरी', gst: 'GST', reminders: 'रिमाइंडर', daily: 'दैनिक बही', switchMode: 'मोड बदलें', switchToPersonal: 'व्यक्तिगत पर स्विच करें', switchToBusiness: 'व्यवसाय पर स्विच करें',
    rupee: 'रुपया', gstin: 'GSTIN', openingCash: 'प्रारंभिक नकद', openingUpi: 'प्रारंभिक UPI', businessName: 'व्यवसाय का नाम', businessType: 'व्यवसाय का प्रकार',
    salaried: 'वेतनभोगी', freelancer: 'फ्रीलांसर', smallBusiness: 'छोटा व्यवसाय', student: 'छात्र', homemaker: 'गृहिणी',
    selectLanguage: 'भाषा चुनें', selectCurrency: 'मुद्रा चुनें', enterName: 'अपना नाम दर्ज करें', continueBtn: 'जारी रखें', spendingPatterns: 'आपकी खर्च आदतें',
    topCategories: 'मुख्य श्रेणियाँ', paymentMethods: 'भुगतान विधियाँ', dailyAverage: 'दैनिक औसत', incomeVsExpense: 'आय बनाम खर्च', noDataYet: 'अभी तक कोई डेटा नहीं',
    viewCalendar: 'कैलेंडर', viewReports: 'रिपोर्ट', viewTrends: 'रुझान', moreTools: 'अधिक उपकरण', extraFeatures: 'अतिरिक्त सुविधाएँ', quickStats: 'त्वरित आँकड़े',
    resetAll: 'सब डेटा रीसेट करें', confirmReset: 'रीसेट की पुष्टि करें', areYouSure: 'क्या आप निश्चित हैं? यह पूर्ववत नहीं किया जा सकता।',
    back: 'वापस', next: 'अगला', skip: 'छोड़ें', finish: 'समाप्त', letsGo: 'चलो शुरू करें',
    active: 'सक्रिय', inactive: 'निष्क्रिय', frequency: 'आवृत्ति', dailyLabel: 'दैनिक', weeklyLabel: 'साप्ताहिक',
    businessDetails: 'व्यवसाय विवरण', openingBalances: 'प्रारंभिक शेष', saveChanges: 'परिवर्तन सहेजें',
    autoCalculated: 'श्रेणी बजट से स्वचालित रूप से गणना', budgetExceededAlert: 'बजट पार हो गया!', budgetWarning: 'बजट चेतावनी', alreadyOvershot: 'पहले से पार!', saveAnyway: 'फिर भी सहेजें', reduceAmount: 'राशि कम करें', overshotItems: 'पार की गई श्रेणियां', manageSubBudgets: 'उप-बजट प्रबंधित करें', noBudget: 'कोई बजट नहीं', addBudget: 'बजट जोड़ें', addFirstBudget: 'ट्रैकिंग शुरू करने के लिए अपना पहला बजट जोड़ें', totalBudget: 'कुल बजट', progressToMilestone: 'अगले मील के लिए प्रगति',
  },
  te: {
    appName: 'రువా', tagline: 'భారతదేశం కోసం ఫాస్ట్ ఖర్చు ట్రాకర్',
    home: 'హోమ్', expenses: 'ఖర్చులు', reports: 'రిపోర్ట్‌లు', trends: 'ట్రెండ్‌లు', more: 'మరిన్ని', settings: 'సెట్టింగ్‌లు',
    addExpense: 'ఖర్చు జోడించు', addIncome: 'ఆదాయం జోడించు', amount: 'మొత్తం', description: 'వివరణ', category: 'వర్గం', date: 'తేదీ', save: 'సేవ్', cancel: 'రద్దు',
    today: 'ఈరోజు', yesterday: 'నిన్న', thisMonth: 'ఈ నెల', thisWeek: 'ఈ వారం', totalSpent: 'మొత్తం ఖర్చు', totalIncome: 'మొత్తం ఆదాయం', net: 'నికర', count: 'లెక్క',
    addFirstExpense: 'ప్రారంభించడానికి మీ మొదటి ఖర్చును జోడించండి', noExpenses: 'ఇంకా ఖర్చులు లేవు',
    budget: 'బడ్జెట్', setBudget: 'బడ్జెట్ సెట్ చేయండి', budgetExceeded: 'బడ్జెట్ మించిపోయింది',
    exportCSV: 'CSV ఎగుమతి', exportPDF: 'PDF ఎగుమతి', export: 'ఎగుమతి', import: 'దిగుమతి',
    language: 'భాష', currency: 'కరెన్సీ', theme: 'థీమ్',
    light: 'లైట్', dark: 'డార్క్', name: 'పేరు', welcome: 'స్వాగతం', getStarted: 'ప్రారంభించండి',
    personal: 'వ్యక్తిగత', business: 'వ్యాపార', recurring: 'పునరావృత', subBudgets: 'ఉప-బడ్జెట్‌లు',
    cash: 'నగదు', upi: 'UPI', card: 'కార్డ్', other: 'ఇతర', allCategories: 'అన్ని వర్గాలు',
    recent: 'ఇటీవలి', seeAll: 'అన్నీ చూడండి', addNew: 'కొత్తది జోడించు', delete: 'తొలగించు', edit: 'సవరించు', done: 'పూర్తి', close: 'మూసివేయి',
    monthlyBudget: 'నెలవారీ బడ్జెట్', setMonthlyBudget: 'నెలవారీ బడ్జెట్ సెట్ చేయండి', budgetLeft: 'మిగిలిన బడ్జెట్', overBudget: 'బడ్జెట్ మించి',
    spent: 'ఖర్చు', income: 'ఆదాయం', expense: 'ఖర్చు', search: 'శోధన', filter: 'ఫిల్టర్', thisYear: 'ఈ సంవత్సరం', custom: 'కస్టమ్',
    expenseAdded: 'ఖర్చు జోడించబడింది', expenseDeleted: 'ఖర్చు తొలగించబడింది', selectCategory: 'వర్గాన్ని ఎంచుకోండి', selectPayment: 'చెల్లింపును ఎంచుకోండి', note: 'నోట్',
    openCamera: 'కెమెరా', addReceipt: 'రసీదు జోడించు', receipt: 'రసీదు', customers: 'కస్టమర్‌లు', petty: 'చిన్న నగదు', loans: 'రుణాలు/EMI', cheques: 'చెక్కులు',
    inventory: 'ఇన్వెంటరీ', gst: 'GST', reminders: 'రిమైండర్‌లు', daily: 'రోజువారీ పుస్తకం', switchMode: 'మోడ్ మార్చండి', switchToPersonal: 'వ్యక్తిగతానికి మార్చండి', switchToBusiness: 'వ్యాపారానికి మార్చండి',
    rupee: 'రూపాయి', gstin: 'GSTIN', openingCash: 'ప్రారంభ నగదు', openingUpi: 'ప్రారంభ UPI', businessName: 'వ్యాపార పేరు', businessType: 'వ్యాపార రకం',
    salaried: 'జీతగాడు', freelancer: 'ఫ్రీలాన్సర్', smallBusiness: 'చిన్న వ్యాపారం', student: 'విద్యార్థి', homemaker: 'గృహిణి',
    selectLanguage: 'భాషను ఎంచుకోండి', selectCurrency: 'కరెన్సీని ఎంచుకోండి', enterName: 'మీ పేరు నమోదు చేయండి', continueBtn: 'కొనసాగించు', spendingPatterns: 'మీ ఖర్చు అలవాట్లు',
    topCategories: 'ముఖ్య వర్గాలు', paymentMethods: 'చెల్లింపు పద్ధతులు', dailyAverage: 'రోజువారీ సగటు', incomeVsExpense: 'ఆదాయం vs ఖర్చు', noDataYet: 'ఇంకా డేటా లేదు',
    viewCalendar: 'క్యాలెండర్', viewReports: 'రిపోర్ట్‌లు', viewTrends: 'ట్రెండ్‌లు', moreTools: 'మరిన్ని సాధనాలు', extraFeatures: 'అదనపు లక్షణాలు', quickStats: 'త్వరిత గణాంకాలు',
    resetAll: 'అన్ని డేటాను రీసెట్ చేయి', confirmReset: 'రీసెట్ నిర్ధారించు', areYouSure: 'మీరు ఖచ్చితంగా ఉన్నారా? దీన్ని రద్దు చేయలేరు.',
    back: 'వెనుకకు', next: 'తదుపరి', skip: 'దాటవేయి', finish: 'ముగించు', letsGo: 'బయలుదేరు',
    active: 'యాక్టివ్', inactive: 'ఇన్‌యాక్టివ్', frequency: 'ఫ్రీక్వెన్సీ', dailyLabel: 'రోజువారీ', weeklyLabel: 'వారపు',
    businessDetails: 'వ్యాపార వివరాలు', openingBalances: 'ప్రారంభ బ్యాలెన్స్', saveChanges: 'మార్పులను సేవ్ చేయండి',
    autoCalculated: 'కేటగిరీ బడ్జెట్‌ల నుండి ఆటోమేటిక్ గణన', budgetExceededAlert: 'బడ్జెట్ మించిపోయింది!', budgetWarning: 'బడ్జెట్ హెచ్చరిక', alreadyOvershot: 'ఇప్పటికే మించిపోయింది!', saveAnyway: 'ఎలాగైనా సేవ్ చేయి', reduceAmount: 'మొత్తం తగ్గించు', overshotItems: 'మించిన అంశాలు', manageSubBudgets: 'ఉప-బడ్జెట్‌లను నిర్వహించండి', noBudget: 'బడ్జెట్ సెట్ చేయలేదు', addBudget: 'బడ్జెట్ జోడించండి', addFirstBudget: 'ట్రాకింగ్ ప్రారంభించడానికి మీ మొదటి బడ్జెట్‌ను జోడించండి', totalBudget: 'మొత్తం బడ్జెట్', progressToMilestone: 'తదుపరి మైలురాయికి ప్రగతి',
  },
  kn: {
    appName: 'ರುವಾ', tagline: 'ಭಾರತಕ್ಕಾಗಿ ವೇಗದ ವೆಚ್ಚ ಟ್ರ್ಯಾಕರ್',
    home: 'ಮುಖಪುಟ', expenses: 'ವೆಚ್ಚಗಳು', reports: 'ವರದಿಗಳು', trends: 'ಪ್ರವೃತ್ತಿಗಳು', more: 'ಇನ್ನಷ್ಟು', settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    addExpense: 'ವೆಚ್ಚ ಸೇರಿಸಿ', addIncome: 'ಆದಾಯ ಸೇರಿಸಿ', amount: 'ಮೊತ್ತ', description: 'ವಿವರಣೆ', category: 'ವರ್ಗ', date: 'ದಿನಾಂಕ', save: 'ಉಳಿಸಿ', cancel: 'ರದ್ದು',
    today: 'ಇಂದು', yesterday: 'ನಿನ್ನೆ', thisMonth: 'ಈ ತಿಂಗಳು', thisWeek: 'ಈ ವಾರ', totalSpent: 'ಒಟ್ಟು ವೆಚ್ಚ', totalIncome: 'ಒಟ್ಟು ಆದಾಯ', net: 'ನಿವ್ವಳ', count: 'ಎಣಿಕೆ',
    addFirstExpense: 'ಪ್ರಾರಂಭಿಸಲು ನಿಮ್ಮ ಮೊದಲ ವೆಚ್ಚವನ್ನು ಸೇರಿಸಿ', noExpenses: 'ಇನ್ನೂ ವೆಚ್ಚಗಳಿಲ್ಲ',
    budget: 'ಬಜೆಟ್', setBudget: 'ಬಜೆಟ್ ಹೊಂದಿಸಿ', budgetExceeded: 'ಬಜೆಟ್ ಮೀರಿದೆ',
    exportCSV: 'CSV ರಫ್ತು', exportPDF: 'PDF ರಫ್ತು', export: 'ರಫ್ತು', import: 'ಆಮದು',
    language: 'ಭಾಷೆ', currency: 'ಕರೆನ್ಸಿ', theme: 'ಥೀಮ್',
    light: 'ಬೆಳಕು', dark: 'ಕತ್ತಲು', name: 'ಹೆಸರು', welcome: 'ಸ್ವಾಗತ', getStarted: 'ಪ್ರಾರಂಭಿಸಿ',
    personal: 'ವೈಯಕ್ತಿಕ', business: 'ವ್ಯಾಪಾರ', recurring: 'ಪುನರಾವರ್ತಿತ', subBudgets: 'ಉಪ-ಬಜೆಟ್‌ಗಳು',
    cash: 'ನಗದು', upi: 'UPI', card: 'ಕಾರ್ಡ್', other: 'ಇತರ', allCategories: 'ಎಲ್ಲಾ ವರ್ಗಗಳು',
    recent: 'ಇತ್ತೀಚಿನ', seeAll: 'ಎಲ್ಲಾ ನೋಡಿ', addNew: 'ಹೊಸದನ್ನು ಸೇರಿಸಿ', delete: 'ಅಳಿಸಿ', edit: 'ಸಂಪಾದಿಸಿ', done: 'ಮುಗಿದಿದೆ', close: 'ಮುಚ್ಚಿ',
    monthlyBudget: 'ಮಾಸಿಕ ಬಜೆಟ್', setMonthlyBudget: 'ಮಾಸಿಕ ಬಜೆಟ್ ಹೊಂದಿಸಿ', budgetLeft: 'ಉಳಿದ ಬಜೆಟ್', overBudget: 'ಬಜೆಟ್ ಮೀರಿದೆ',
    spent: 'ಖರ್ಚು', income: 'ಆದಾಯ', expense: 'ವೆಚ್ಚ', search: 'ಹುಡುಕಿ', filter: 'ಫಿಲ್ಟರ್', thisYear: 'ಈ ವರ್ಷ', custom: 'ಕಸ್ಟಮ್',
    expenseAdded: 'ವೆಚ್ಚ ಸೇರಿಸಲಾಗಿದೆ', expenseDeleted: 'ವೆಚ್ಚ ಅಳಿಸಲಾಗಿದೆ', selectCategory: 'ವರ್ಗ ಆಯ್ಕೆಮಾಡಿ', selectPayment: 'ಪಾವತಿ ಆಯ್ಕೆಮಾಡಿ', note: 'ಟಿಪ್ಪಣಿ',
    openCamera: 'ಕ್ಯಾಮೆರಾ', addReceipt: 'ರಸೀದಿ ಸೇರಿಸಿ', receipt: 'ರಸೀದಿ', customers: 'ಗ್ರಾಹಕರು', petty: 'ಸಣ್ಣ ನಗದು', loans: 'ಸಾಲಗಳು/EMI', cheques: 'ಚೆಕ್‌ಗಳು',
    inventory: 'ದಾಸ್ತಾನು', gst: 'GST', reminders: 'ರಿಮೈಂಡರ್‌ಗಳು', daily: 'ದೈನಂದಿನ ಪುಸ್ತಕ', switchMode: 'ಮೋಡ್ ಬದಲಾಯಿಸಿ', switchToPersonal: 'ವೈಯಕ್ತಿಕಕ್ಕೆ ಬದಲಾಯಿಸಿ', switchToBusiness: 'ವ್ಯಾಪಾರಕ್ಕೆ ಬದಲಾಯಿಸಿ',
    rupee: 'ರೂಪಾಯಿ', gstin: 'GSTIN', openingCash: 'ಆರಂಭಿಕ ನಗದು', openingUpi: 'ಆರಂಭಿಕ UPI', businessName: 'ವ್ಯಾಪಾರದ ಹೆಸರು', businessType: 'ವ್ಯಾಪಾರದ ವಿಧ',
    salaried: 'ಸಂಬಳ', freelancer: 'ಫ್ರೀಲಾನ್ಸರ್', smallBusiness: 'ಸಣ್ಣ ವ್ಯಾಪಾರ', student: 'ವಿದ್ಯಾರ್ಥಿ', homemaker: 'ಗೃಹಿಣಿ',
    selectLanguage: 'ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ', selectCurrency: 'ಕರೆನ್ಸಿ ಆಯ್ಕೆಮಾಡಿ', enterName: 'ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ', continueBtn: 'ಮುಂದುವರಿಸಿ', spendingPatterns: 'ನಿಮ್ಮ ಖರ್ಚು ಅಭ್ಯಾಸಗಳು',
    topCategories: 'ಪ್ರಮುಖ ವರ್ಗಗಳು', paymentMethods: 'ಪಾವತಿ ವಿಧಾನಗಳು', dailyAverage: 'ದೈನಂದಿನ ಸರಾಸರಿ', incomeVsExpense: 'ಆದಾಯ vs ವೆಚ್ಚ', noDataYet: 'ಇನ್ನೂ ಡೇಟಾ ಇಲ್ಲ',
    viewCalendar: 'ಕ್ಯಾಲೆಂಡರ್', viewReports: 'ವರದಿಗಳು', viewTrends: 'ಪ್ರವೃತ್ತಿಗಳು', moreTools: 'ಹೆಚ್ಚಿನ ಸಾಧನಗಳು', extraFeatures: 'ಹೆಚ್ಚುವರಿ ವೈಶಿಷ್ಟ್ಯಗಳು', quickStats: 'ತ್ವರಿತ ಅಂಕಿಅಂಶಗಳು',
    resetAll: 'ಎಲ್ಲಾ ಡೇಟಾ ಮರುಹೊಂದಿಸಿ', confirmReset: 'ಮರುಹೊಂದಿಕೆ ದೃಢೀಕರಿಸಿ', areYouSure: 'ನೀವು ಖಚಿತವಾಗಿದ್ದೀರಾ? ಇದನ್ನು ರದ್ದುಗೊಳಿಸಲಾಗುವುದಿಲ್ಲ.',
    back: 'ಹಿಂದೆ', next: 'ಮುಂದೆ', skip: 'ಬಿಟ್ಟುಬಿಡಿ', finish: 'ಮುಗಿಸಿ', letsGo: 'ಹೋಗೋಣ',
    active: 'ಸಕ್ರಿಯ', inactive: 'ನಿಷ್ಕ್ರಿಯ', frequency: 'ಆವರ್ತನ', dailyLabel: 'ದೈನಂದಿನ', weeklyLabel: 'ಸಾಪ್ತಾಹಿಕ',
    businessDetails: 'ವ್ಯಾಪಾರ ವಿವರಗಳು', openingBalances: 'ಆರಂಭಿಕ ಬಾಕಿ', saveChanges: 'ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ',
    autoCalculated: 'ವರ್ಗ ಬಜೆಟ್‌ಗಳಿಂದ ಸ್ವಯಂ ಲೆಕ್ಕಹಾಕಿ', budgetExceededAlert: 'ಬಜೆಟ್ ಮೀರಿದೆ!', budgetWarning: 'ಬಜೆಟ್ ಎಚ್ಚರಿಕೆ', alreadyOvershot: 'ಈಗಾಗಲೇ ಮೀರಿದೆ!', saveAnyway: 'ಹೇಗಾದರೂ ಉಳಿಸಿ', reduceAmount: 'ಮೊತ್ತವನ್ನು ಕಡಿಮೆ ಮಾಡಿ', overshotItems: 'ಮೀರಿದ ವಸ್ತುಗಳು', manageSubBudgets: 'ಉಪ-ಬಜೆಟ್‌ಗಳನ್ನು ನಿರ್ವಹಿಸಿ', noBudget: 'ಯಾವುದೇ ಬಜೆಟ್ ಇಲ್ಲ', addBudget: 'ಬಜೆಟ್ ಸೇರಿಸಿ', addFirstBudget: 'ಟ್ರ್ಯಾಕಿಂಗ್ ಪ್ರಾರಂಭಿಸಲು ನಿಮ್ಮ ಮೊದಲ ಬಜೆಟ್ ಸೇರಿಸಿ', totalBudget: 'ಒಟ್ಟು ಬಜೆಟ್', progressToMilestone: 'ಮುಂದಿನ ಮೈಲಿಗಲ್ಲಿಗೆ ಪ್ರಗತಿ',
  },
  ml: {
    appName: 'രുവ', tagline: 'ഇന്ത്യയ്ക്കുള്ള ദ്രുത ചെലവ് ട്രാക്കർ',
    home: 'ഹോം', expenses: 'ചെലവുകൾ', reports: 'റിപ്പോർട്ടുകൾ', trends: 'ട്രെൻഡുകൾ', more: 'കൂടുതൽ', settings: 'ക്രമീകരണങ്ങൾ',
    addExpense: 'ചെലവ് ചേർക്കുക', addIncome: 'വരുമാനം ചേർക്കുക', amount: 'തുക', description: 'വിവരണം', category: 'വിഭാഗം', date: 'തീയതി', save: 'സംരക്ഷിക്കുക', cancel: 'റദ്ദാക്കുക',
    today: 'ഇന്ന്', yesterday: 'ഇന്നലെ', thisMonth: 'ഈ മാസം', thisWeek: 'ഈ ആഴ്ച', totalSpent: 'മൊത്തം ചെലവ്', totalIncome: 'മൊത്തം വരുമാനം', net: 'നിവ്വളം', count: 'എണ്ണം',
    addFirstExpense: 'ആരംഭിക്കാൻ നിങ്ങളുടെ ആദ്യ ചെലവ് ചേർക്കുക', noExpenses: 'ഇതുവരെ ചെലവുകളില്ല',
    budget: 'ബജറ്റ്', setBudget: 'ബജറ്റ് സജ്ജമാക്കുക', budgetExceeded: 'ബജറ്റ് കവിഞ്ഞു',
    exportCSV: 'CSV കയറ്റുമതി', exportPDF: 'PDF കയറ്റുമതി', export: 'കയറ്റുമതി', import: 'ഇറക്കുമതി',
    language: 'ഭാഷ', currency: 'കറൻസി', theme: 'തീം',
    light: 'ലൈറ്റ്', dark: 'ഡാർക്ക്', name: 'പേര്', welcome: 'സ്വാഗതം', getStarted: 'തുടങ്ങാം',
    personal: 'വ്യക്തിഗത', business: 'ബിസിനസ്', recurring: 'ആവർത്തന', subBudgets: 'ഉപ-ബജറ്റുകൾ',
    cash: 'ക്യാഷ്', upi: 'UPI', card: 'കാർഡ്', other: 'മറ്റുള്ളവ', allCategories: 'എല്ലാ വിഭാഗങ്ങളും',
    recent: 'സമീപകാലം', seeAll: 'എല്ലാം കാണുക', addNew: 'പുതിയത് ചേർക്കുക', delete: 'ഇല്ലാതാക്കുക', edit: 'എഡിറ്റ്', done: 'പൂർത്തിയായി', close: 'അടയ്ക്കുക',
    monthlyBudget: 'മാസിക ബജറ്റ്', setMonthlyBudget: 'മാസിക ബജറ്റ് സജ്ജമാക്കുക', budgetLeft: 'ശേഷിക്കുന്ന ബജറ്റ്', overBudget: 'ബജറ്റ് കവിഞ്ഞു',
    spent: 'ചെലവ്', income: 'വരുമാനം', expense: 'ചെലവ്', search: 'തിരയുക', filter: 'ഫിൽട്ടർ', thisYear: 'ഈ വർഷം', custom: 'ഇഷ്ടാനുസൃതം',
    expenseAdded: 'ചെലവ് ചേർത്തു', expenseDeleted: 'ചെലവ് ഇല്ലാതാക്കി', selectCategory: 'വിഭാഗം തിരഞ്ഞെടുക്കുക', selectPayment: 'പേയ്‌മെന്റ് തിരഞ്ഞെടുക്കുക', note: 'കുറിപ്പ്',
    openCamera: 'ക്യാമറ', addReceipt: 'രസീത് ചേർക്കുക', receipt: 'രസീത്', customers: 'ഉപഭോക്താക്കൾ', petty: 'ചെറിയ പണം', loans: 'വായ്പകൾ/EMI', cheques: 'ചെക്കുകൾ',
    inventory: 'ഇൻവെന്ററി', gst: 'GST', reminders: 'റിമൈൻഡറുകൾ', daily: 'ദൈനിക പുസ്തകം', switchMode: 'മോഡ് മാറ്റുക', switchToPersonal: 'വ്യക്തിഗതത്തിലേക്ക് മാറ്റുക', switchToBusiness: 'ബിസിനസ്സിലേക്ക് മാറ്റുക',
    rupee: 'രൂപ', gstin: 'GSTIN', openingCash: 'തുടക്ക ക്യാഷ്', openingUpi: 'തുടക്ക UPI', businessName: 'ബിസിനസ്സ് പേര്', businessType: 'ബിസിനസ്സ് തരം',
    salaried: 'ശമ്പളക്കാരൻ', freelancer: 'ഫ്രീലാൻസർ', smallBusiness: 'ചെറിയ ബിസിനസ്', student: 'വിദ്യാർത്ഥി', homemaker: 'ഗൃഹനാഥ',
    selectLanguage: 'ഭാഷ തിരഞ്ഞെടുക്കുക', selectCurrency: 'കറൻസി തിരഞ്ഞെടുക്കുക', enterName: 'നിങ്ങളുടെ പേര് നൽകുക', continueBtn: 'തുടരുക', spendingPatterns: 'നിങ്ങളുടെ ചെലവ് ശീലങ്ങൾ',
    topCategories: 'പ്രധാന വിഭാഗങ്ങൾ', paymentMethods: 'പേയ്‌മെന്റ് രീതികൾ', dailyAverage: 'ദൈനിക ശരാശരി', incomeVsExpense: 'വരുമാനം vs ചെലവ്', noDataYet: 'ഇതുവരെ ഡാറ്റയില്ല',
    viewCalendar: 'കലണ്ടർ', viewReports: 'റിപ്പോർട്ടുകൾ', viewTrends: 'ട്രെൻഡുകൾ', moreTools: 'കൂടുതൽ ഉപകരണങ്ങൾ', extraFeatures: 'അധിക സവിശേഷതകൾ', quickStats: 'ദ്രുത സ്ഥിതിവിവരക്കണക്കുകൾ',
    resetAll: 'എല്ലാ ഡാറ്റയും പുനഃസജ്ജമാക്കുക', confirmReset: 'പുനഃസജ്ജമാക്കൽ സ്ഥിരീകരിക്കുക', areYouSure: 'നിങ്ങൾക്ക് ഉറപ്പാണോ? ഇത് പഴയപടിയാക്കാൻ കഴിയില്ല.',
    back: 'പിന്നിലേക്ക്', next: 'അടുത്തത്', skip: 'ഒഴിവാക്കുക', finish: 'പൂർത്തിയാക്കുക', letsGo: 'നമുക്ക് പോകാം',
    active: 'സജീവം', inactive: 'നിഷ്ക്രിയം', frequency: 'ആവൃത്തി', dailyLabel: 'ദിവസേന', weeklyLabel: 'ആഴ്ചതോറും',
    businessDetails: 'ബിസിനസ്സ് വിശദാംശങ്ങൾ', openingBalances: 'തുടക്ക ബാലൻസ്', saveChanges: 'മാറ്റങ്ങൾ സംരക്ഷിക്കുക',
    autoCalculated: 'വിഭാഗം ബജറ്റിൽ നിന്ന് സ്വയം കണക്കാക്കൽ', budgetExceededAlert: 'ബജറ്റ് കവിഞ്ഞു!', budgetWarning: 'ബജറ്റ് മുന്നറിയിപ്പ്', alreadyOvershot: 'ഇതിനകം കവിഞ്ഞു!', saveAnyway: 'എന്തായാലും സംരക്ഷിക്കുക', reduceAmount: 'തുക കുറയ്ക്കുക', overshotItems: 'കവിഞ്ഞ ഇനങ്ങൾ', manageSubBudgets: 'ഉപ-ബജറ്റുകൾ കൈകാര്യം ചെയ്യുക', noBudget: 'ബജറ്റ് ഇല്ല', addBudget: 'ബജറ്റ് ചേർക്കുക', addFirstBudget: 'ട്രാക്കിംഗ് ആരംഭിക്കാൻ നിങ്ങളുടെ ആദ്യ ബജറ്റ് ചേർക്കുക', totalBudget: 'ആകെ ബജറ്റ്', progressToMilestone: 'അടുത്ത നാഴികക്കല്ലിലേക്കുള്ള പുരോഗതി',
  },
};

export function t(key: TKey, language: Language = 'en'): string {
  return translations[language]?.[key] || translations.en[key] || key;
}

export interface LanguageInfo {
  name: string;
  nativeName: string;
  flag: string;
  script: string;
}

export const LANGUAGE_INFO: Record<Language, LanguageInfo> = {
  en: { name: 'English',   nativeName: 'English',  flag: '🇬🇧', script: 'A' },
  ta: { name: 'Tamil',     nativeName: 'தமிழ்',    flag: '🇮🇳', script: 'அ' },
  hi: { name: 'Hindi',     nativeName: 'हिन्दी',    flag: '🇮🇳', script: 'अ' },
  te: { name: 'Telugu',    nativeName: 'తెలుగు',   flag: '🇮🇳', script: 'అ' },
  kn: { name: 'Kannada',   nativeName: 'ಕನ್ನಡ',   flag: '🇮🇳', script: 'ಅ' },
  ml: { name: 'Malayalam', nativeName: 'മലയാളം', flag: '🇮🇳', script: 'അ' },
};

export const FUTURE_LANGUAGES: { flag: string; name: string; country: string }[] = [
  { flag: '🇧🇩', name: 'Bengali', country: 'Bangladesh' },
  { flag: '🇮🇳', name: 'Marathi', country: 'India' },
  { flag: '🇮🇳', name: 'Gujarati', country: 'India' },
  { flag: '🇮🇳', name: 'Punjabi', country: 'India' },
  { flag: '🇵🇰', name: 'Urdu', country: 'Pakistan' },
  { flag: '🇪🇸', name: 'Spanish', country: 'Spain' },
];
