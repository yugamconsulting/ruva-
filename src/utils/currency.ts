import type { AppSettings } from '../types';

const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: '₹', USD: '$', EUR: '€', GBP: '£', JPY: '¥', AUD: 'A$', CAD: 'C$', AED: 'د.إ', SGD: 'S$',
};

export function formatCurrency(amount: number, currency: string = 'INR', compact = false): string {
  const symbol = CURRENCY_SYMBOLS[currency] || currency;
  const abs = Math.abs(amount);
  if (compact && abs >= 100000) {
    return `${symbol}${(abs / 100000).toFixed(1)}L`;
  } else if (compact && abs >= 1000) {
    return `${symbol}${(abs / 1000).toFixed(1)}K`;
  }
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(abs);
  return `${symbol}${formatted}`;
}

export function getCurrencySymbol(currency: string): string {
  return CURRENCY_SYMBOLS[currency] || currency;
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-IN').format(num);
}

export function formatSettingsCurrency(amount: number, settings: AppSettings, compact = false): string {
  return formatCurrency(amount, settings.currency, compact);
}
