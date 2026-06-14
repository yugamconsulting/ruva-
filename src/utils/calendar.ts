// Calendar utilities — month generation, date math, locale formatting

export function getMonthName(month: number, language: string = 'en'): string {
  const localeMap: Record<string, string> = {
    en: 'en-IN', ta: 'ta-IN', hi: 'hi-IN', te: 'te-IN', kn: 'kn-IN', ml: 'ml-IN',
  };
  const locale = localeMap[language] || 'en-IN';
  const date = new Date(2000, month, 1);
  return date.toLocaleDateString(locale, { month: 'long' });
}

export function getMonthYear(year: number, month: number, language: string = 'en'): string {
  return `${getMonthName(month, language)} ${year}`;
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

export function generateMonthGrid(year: number, month: number): (number | null)[] {
  const firstDay = getFirstDayOfMonth(year, month);
  const daysInMonth = getDaysInMonth(year, month);
  const grid: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) grid.push(null);
  for (let i = 1; i <= daysInMonth; i++) grid.push(i);
  return grid;
}

export function formatDateISO(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}

export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  return d;
}

export function formatDateLong(dateStr: string, language: string = 'en'): string {
  const localeMap: Record<string, string> = {
    en: 'en-IN', ta: 'ta-IN', hi: 'hi-IN', te: 'te-IN', kn: 'kn-IN', ml: 'ml-IN',
  };
  const locale = localeMap[language] || 'en-IN';
  const d = new Date(dateStr);
  return d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatDateShort(dateStr: string, language: string = 'en'): string {
  const localeMap: Record<string, string> = {
    en: 'en-IN', ta: 'ta-IN', hi: 'hi-IN', te: 'te-IN', kn: 'kn-IN', ml: 'ml-IN',
  };
  const locale = localeMap[language] || 'en-IN';
  const d = new Date(dateStr);
  return d.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
}
