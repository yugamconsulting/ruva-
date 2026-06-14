// Smart expense parser
// "Spent 250 on Swiggy" → { amount: 250, description: 'Swiggy', category: 'food' }
// "Tea 30" → { amount: 30, description: 'Tea', category: 'tea' }
import { CATEGORY_KEYWORDS } from '../types';

export interface ParsedExpense {
  amount: number;
  description: string;
  category?: string;
  confidence: number;
}

export function parseExpenseText(input: string): ParsedExpense {
  const text = input.trim();
  if (!text) return { amount: 0, description: '', confidence: 0 };

  // Extract amount: look for numbers
  const amountMatch = text.match(/(\d+(?:[,.\d]*)?)/);
  const amount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, '')) : 0;

  // Remove the amount and common stop words
  let description = text
    .replace(/spent|paid|rs\.?|inr|₹|\$|for|on|at|bought/gim, ' ')
    .replace(/\d+(?:[.,]\d+)?/g, ' ')
    .replace(/[^\w\s\u0900-\u097F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Detect category from description
  let detectedCategory: string | undefined;
  let confidence = 0;
  const lower = description.toLowerCase();
  for (const [catId, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lower.includes(keyword.toLowerCase())) {
        detectedCategory = catId;
        confidence = 0.8;
        break;
      }
    }
    if (detectedCategory) break;
  }

  // Lower confidence if no category found
  if (!detectedCategory) confidence = 0.3;

  return {
    amount: isNaN(amount) ? 0 : amount,
    description: description || text,
    category: detectedCategory,
    confidence,
  };
}

export function detectCategoryFromText(text: string): string | undefined {
  const lower = text.toLowerCase();
  for (const [catId, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some(k => lower.includes(k.toLowerCase()))) {
      return catId;
    }
  }
  return undefined;
}
