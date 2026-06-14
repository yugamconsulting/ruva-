// Core Types for RUVA Expense Tracker
export type TransactionType = 'expense' | 'income';
export type Language = 'en' | 'ta' | 'hi' | 'te' | 'kn' | 'ml';
export type AppMode = 'personal' | 'business';
export type BusinessType = 'salaried' | 'freelancer' | 'small-business' | 'student' | 'homemaker' | 'other';
export type PaymentMethod = 'cash' | 'upi' | 'card' | 'other';
export type Theme = 'light' | 'dark';

export interface Expense {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  paymentMethod: PaymentMethod;
  type: TransactionType;
  note?: string;
  isRecurring?: boolean;
}

export interface Category {
  id: string;
  name: string;
  nameTamil?: string;
  nameHindi?: string;
  nameTelugu?: string;
  nameKannada?: string;
  nameMalayalam?: string;
  icon: string;
  color: string;
  isDefault: boolean;
  group?: string;
}

export interface ParsedExpense {
  amount: number;
  description: string;
  category?: string;
  confidence: number;
}

export interface DailySummary {
  date: string;
  total: number;
  income: number;
  net: number;
  count: number;
  byCategory: Record<string, number>;
}

export interface MonthlySummary {
  month: string; // YYYY-MM
  total: number;
  income: number;
  net: number;
  count: number;
  dailyAverage: number;
  byCategory: Record<string, number>;
  byPaymentMethod: Record<string, number>;
}

export interface AppSettings {
  language: Language;
  currency: string;
  theme: Theme;
  showAds: boolean;
  userName?: string;
  monthlyBudget?: number;
  appMode?: AppMode;
  businessType?: BusinessType;
  businessName?: string;
  gstin?: string;
  openingCash?: number;
  openingUpi?: number;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  notes?: string;
  createdAt: number;
}

export interface CreditTransaction {
  id: string;
  customerId: string;
  type: 'credit' | 'payment';
  amount: number;
  description?: string;
  date: string;
  timestamp: number;
}

export interface PettyCashEntry {
  id: string;
  type: 'in' | 'out';
  amount: number;
  description: string;
  category?: string;
  currency?: string;
  date: string;
  timestamp: number;
  receiptImage?: string;
}

export interface Loan {
  id: string;
  type: 'emi' | 'loan';
  name: string;
  lender?: string;
  totalAmount: number;
  emiAmount: number;
  interestRate?: number;
  startDate: string;
  endDate?: string;
  remainingEMIs?: number;
  categoryId: string;
  autoDeduct: boolean;
  paidEMIs?: string[];
}

export interface CategoryBudget {
  categoryId: string;
  amount: number;
  period: 'monthly' | 'weekly';
}

export interface RecurringExpense {
  id: string;
  amount: number;
  description: string;
  category: string;
  paymentMethod: PaymentMethod;
  frequency: 'daily' | 'weekly' | 'monthly';
  startDate: string;
  lastAdded?: string;
  active: boolean;
}

export interface Cheque {
  id: string;
  type: 'incoming' | 'outgoing';
  partyName: string;
  amount: number;
  chequeNumber: string;
  bankName?: string;
  chequeDate: string;
  clearanceDate?: string;
  status: 'pending' | 'cleared' | 'bounced' | 'cancelled';
  notes?: string;
  receiptImage?: string;
  createdAt: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  category?: string;
  unit: string;
  costPrice: number;
  sellingPrice: number;
  stock: number;
  lowStockThreshold: number;
  sku?: string;
  createdAt: number;
}

export interface Receipt {
  id: string;
  expenseId: string;
  dataUrl: string;
  filename?: string;
  timestamp: number;
}

export interface CustomerReminder {
  id: string;
  customerId: string;
  amount: number;
  dueDate: string;
  message?: string;
  sent: boolean;
  createdAt: number;
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'tea', name: 'Tea', nameTamil: 'டீ', nameHindi: 'चाय', nameTelugu: 'టీ', nameKannada: 'ಚಹಾ', nameMalayalam: 'ചായ', icon: '☕', color: '#D97706', isDefault: true, group: 'food' },
  { id: 'food', name: 'Food', nameTamil: 'உணவு', nameHindi: 'भोजन', nameTelugu: 'ఆహారం', nameKannada: 'ಊಟ', nameMalayalam: 'ഭക്ഷണം', icon: '🍛', color: '#DC2626', isDefault: true, group: 'food' },
  { id: 'petrol', name: 'Petrol', nameTamil: 'பெட்ரோல்', nameHindi: 'पेट्रोल', nameTelugu: 'పెట్రోల్', nameKannada: 'ಪೆಟ್ರೋಲ್', nameMalayalam: 'പെട്രോൾ', icon: '⛽', color: '#7C3AED', isDefault: true, group: 'transport' },
  { id: 'auto', name: 'Auto', nameTamil: 'ஆட்டோ', nameHindi: 'ऑटो', nameTelugu: 'ఆటో', nameKannada: 'ಆಟೋ', nameMalayalam: 'ഓട്ടോ', icon: '🛺', color: '#2563EB', isDefault: true, group: 'transport' },
  { id: 'groceries', name: 'Groceries', nameTamil: 'மளிகை', nameHindi: 'किराना', nameTelugu: 'గ్రాసరీ', nameKannada: 'ಕಿರಾಣಿ', nameMalayalam: 'ഗ്രോസറി', icon: '🛒', color: '#16A34A', isDefault: true, group: 'food' },
  { id: 'rent', name: 'Rent', nameTamil: 'வாடகை', nameHindi: 'किराया', nameTelugu: 'అద్దె', nameKannada: 'ಬಾಡಿಗೆ', nameMalayalam: 'വാടക', icon: '🏠', color: '#0891B2', isDefault: true, group: 'housing' },
  { id: 'eb-bill', name: 'EB Bill', nameTamil: 'மின்சாரம்', nameHindi: 'बिजली बिल', nameTelugu: 'కరెంట్ బిల్లు', nameKannada: 'ವಿದ್ಯುತ್ ಬಿಲ್', nameMalayalam: 'വൈദ്യുതി ബില്ല്', icon: '💡', color: '#FBBF24', isDefault: true, group: 'housing' },
  { id: 'water', name: 'Water Can', nameTamil: 'தண்ணீர்', nameHindi: 'पानी', nameTelugu: 'నీళ్లు', nameKannada: 'ನೀರು', nameMalayalam: 'വെള്ളം', icon: '💧', color: '#0EA5E9', isDefault: true, group: 'food' },
  { id: 'temple', name: 'Temple', nameTamil: 'கோவில்', nameHindi: 'मंदिर', nameTelugu: 'గుడి', nameKannada: 'ದೇವಸ್ಥಾನ', nameMalayalam: 'ക്ഷേത്രം', icon: '🛕', color: '#EC4899', isDefault: true, group: 'religious' },
  { id: 'medical', name: 'Medical', nameTamil: 'மருந்து', nameHindi: 'दवा', nameTelugu: 'ఔషధం', nameKannada: 'ಔಷಧಿ', nameMalayalam: 'മരുന്ന്', icon: '💊', color: '#EF4444', isDefault: true, group: 'health' },
  { id: 'emi', name: 'EMI', nameTamil: 'EMI', nameHindi: 'ईएमआई', nameTelugu: 'ఈఎంఐ', nameKannada: 'ಇಎಂಐ', nameMalayalam: 'ഇഎംഐ', icon: '💳', color: '#6366F1', isDefault: true, group: 'financial' },
  { id: 'salary', name: 'Salary', nameTamil: 'சம்பளம்', nameHindi: 'वेतन', nameTelugu: 'జీతం', nameKannada: 'ಸಂಬಳ', nameMalayalam: 'ശമ്പളം', icon: '💰', color: '#22C55E', isDefault: true, group: 'financial' },
  { id: 'shopping', name: 'Shopping', nameTamil: 'ஷாப்பிங்', nameHindi: 'शॉपिंग', nameTelugu: 'షాపింగ్', nameKannada: 'ಶಾಪಿಂಗ್', nameMalayalam: 'ഷോപ്പിംഗ്', icon: '🛍️', color: '#A855F7', isDefault: true, group: 'shopping' },
  { id: 'entertainment', name: 'Entertainment', nameTamil: 'பொழுதுபோக்கு', nameHindi: 'मनोरंजन', nameTelugu: 'వినోదం', nameKannada: 'ಮನರಂಜನೆ', nameMalayalam: 'വിനോദം', icon: '🎬', color: '#F97316', isDefault: true, group: 'entertainment' },
  { id: 'education', name: 'Education', nameTamil: 'கல்வி', nameHindi: 'शिक्षा', nameTelugu: 'విద్య', nameKannada: 'ಶಿಕ್ಷಣ', nameMalayalam: 'വിദ്യാഭ്യാസം', icon: '📚', color: '#06B6D4', isDefault: true, group: 'education' },
  { id: 'family', name: 'Family', nameTamil: 'குடும்பம்', nameHindi: 'परिवार', nameTelugu: 'కుటుంబం', nameKannada: 'ಕುಟುಂಬ', nameMalayalam: 'കുടുംബം', icon: '👨‍👩‍👧', color: '#84CC16', isDefault: true, group: 'family' },
  { id: 'internet-bill', name: 'Internet/WiFi', nameTamil: 'இணையம்', nameHindi: 'इंटरनेट', nameTelugu: 'ఇంటర్నెట్', nameKannada: 'ಇಂಟರ್ನೆಟ್', nameMalayalam: 'ഇന്റര്‍നെറ്റ്', icon: '📶', color: '#3B82F6', isDefault: false, group: 'housing' },
  { id: 'mobile-recharge', name: 'Mobile Recharge', nameTamil: 'மொபைல் ரீசார்ஜ்', nameHindi: 'मोबाइल रिचार्ज', nameTelugu: 'మొబైల్ రీచార్జ్', nameKannada: 'ಮೊಬೈಲ್ ರಿಚಾರ್ಜ್', nameMalayalam: 'മൊബൈല്‍ റീചാര്‍ജ്', icon: '📱', color: '#10B981', isDefault: false, group: 'housing' },
  { id: 'ride-sharing', name: 'Ola/Uber', nameTamil: 'ஓலா/உபெர்', nameHindi: 'ओला/उबर', nameTelugu: 'ఓలా/ఉబెర్', nameKannada: 'ಓಲಾ/ಉಬೆರ್', nameMalayalam: 'ഓള/ഉബെര്‍', icon: '🚗', color: '#8B5CF6', isDefault: false, group: 'transport' },
  { id: 'ott', name: 'OTT/Streaming', nameTamil: 'OTT', nameHindi: 'OTT', nameTelugu: 'OTT', nameKannada: 'OTT', nameMalayalam: 'OTT', icon: '📺', color: '#EC4899', isDefault: false, group: 'entertainment' },
  { id: 'misc', name: 'Miscellaneous', nameTamil: 'பிற', nameHindi: 'विविध', nameTelugu: 'ఇతర', nameKannada: 'ಇತರ', nameMalayalam: 'മറ്റ്', icon: '📦', color: '#6B7280', isDefault: true, group: 'misc' },
];

export const CATEGORY_KEYWORDS: Record<string, string[]> = {
  tea: ['tea', 'காபி', 'coffee', 'chai', 'snacks', 'चाय', 'చాయ', 'ಕಾಫಿ', 'ചായ'],
  food: ['food', 'lunch', 'dinner', 'breakfast', 'meal', 'சாப்பாடு', 'உணவு', 'hotel', 'restaurant', 'खाना', 'भोजन', 'ఆహారం', 'ಊಟ', 'ഭക്ഷണം'],
  petrol: ['petrol', 'fuel', 'diesel', 'பெட்ரோல்', 'पेट्रोल', 'పెట్రోల్', 'ಪೆಟ್ರೋಲ್', 'പെട്രോൾ'],
  auto: ['auto', 'rickshaw', 'taxi', 'ola', 'uber', 'ஆட்டோ', 'ऑटो', 'ఆటో', 'ಆಟೋ', 'ഓട്ടോ'],
  groceries: ['grocery', 'vegetables', 'fruits', 'market', 'milk', 'bread', 'eggs', 'மளிகை', 'किराना', 'గ్రాసరీ', 'ಕಿರಾಣಿ', 'ഗ്രോസറി', 'பால்', 'दूध', 'పాలు', 'ಹಾಲು', 'പാൽ'],
  rent: ['rent', 'house', 'home', 'வாடகை', 'किराया', 'అద్దె', 'ಬಾಡಿಗೆ', 'വാടക'],
  'eb-bill': ['eb', 'electricity', 'bill', 'power', 'மின்சாரம்', 'बिजली', 'కరెంట్', 'ವಿದ್ಯುತ್', 'വൈദ്യുതി'],
  water: ['water', 'can', 'drinking', 'தண்ணீர்', 'पानी', 'నీళ్లు', 'ನೀರು', 'വെള്ളം'],
  temple: ['temple', 'pooja', 'donation', 'கோவில்', 'मंदिर', 'గుడి', 'ದೇವಸ್ಥಾನ', 'ക്ഷേത്രം'],
  medical: ['medical', 'medicine', 'doctor', 'hospital', 'மருந்து', 'दवा', 'ఔషధం', 'ಔಷಧಿ', 'മരുന്ന്'],
  emi: ['emi', 'loan', 'installment', 'ईएमआई', 'ఈఎంఐ', 'ಇಎಂಐ', 'ഇഎംഐ'],
  salary: ['salary', 'income', 'சம்பளம்', 'वेतन', 'జీతం', 'ಸಂಬಳ', 'ശമ്പളം'],
  shopping: ['shopping', 'clothes', 'mall', 'ஷாப்பிங்', 'शॉपिंग', 'షాపింగ్', 'ಶಾಪಿಂಗ್', 'ഷോപ്പിംഗ്'],
  entertainment: ['movie', 'cinema', 'entertainment', 'படம்', 'मनोरंजन', 'వినోదం', 'ಮನರಂಜನೆ', 'വിനോദം'],
  education: ['education', 'school', 'college', 'fees', 'books', 'கல்வி', 'शिक्षा', 'విద్య', 'ಶಿಕ್ಷಣ', 'വിദ്യാഭ്യാസം'],
  family: ['family', 'parents', 'children', 'குடும்பம்', 'परिवार', 'కుటుంబం', 'ಕುಟುಂಬ', 'കുടുംബം'],
  'internet-bill': ['internet', 'broadband', 'wifi', 'fiber', 'jio', 'airtel', 'இணையம்', 'इंटरनेट', 'ಇಂಟರ್ನೆಟ್', 'ഇന്റര്‍നെറ്റ്'],
  'mobile-recharge': ['mobile', 'recharge', 'phone', 'sim', 'prepaid', 'ரீசார்ஜ்', 'रिचार्ज', 'రిచార్జ్', 'ರಿಚಾರ್ಜ್', 'റീചാര്‍ജ്'],
  'ride-sharing': ['ola', 'uber', 'rapido', 'cab', 'ride', 'ओला', 'उबर', 'ఓలా', 'ಓಲಾ', 'ഓള'],
  ott: ['ott', 'netflix', 'prime', 'hotstar', 'sonyliv', 'zee5', 'streaming', 'நெட்ஃபிக்ஸ்', 'ನೆಟ್‌ಫ್ಲಿಕ್ಸ്', 'പ്രൈം'],
  misc: ['misc', 'other', 'miscellaneous', 'பிற', 'विविध', 'ఇతర', 'ಇತರ', 'മറ്റ്'],
};

export function getCategoryName(category: Category, language: string): string {
  switch (language) {
    case 'ta': return category.nameTamil || category.name;
    case 'hi': return category.nameHindi || category.name;
    case 'te': return category.nameTelugu || category.name;
    case 'kn': return category.nameKannada || category.name;
    case 'ml': return category.nameMalayalam || category.name;
    default: return category.name;
  }
}

export const PAYMENT_METHODS = {
  cash: { id: 'cash', name: 'Cash', nameTa: 'பணம்', icon: '💵', color: '#16A34A' },
  upi: { id: 'upi', name: 'UPI', nameTa: 'UPI', icon: '📱', color: '#3B82F6' },
  card: { id: 'card', name: 'Card', nameTa: 'கார்டு', icon: '💳', color: '#A855F7' },
  other: { id: 'other', name: 'Other', nameTa: 'பிற', icon: '📦', color: '#6B7280' },
} as const;
