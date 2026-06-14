// Categories utility — extracted from main types for organization
import type { Category } from '../types';
import { DEFAULT_CATEGORIES, getCategoryName } from '../types';

export { DEFAULT_CATEGORIES, getCategoryName };

export interface CategoryGroup {
  id: string;
  label: string;
  categories: Category[];
}

export function getCategoriesByGroup(): CategoryGroup[] {
  const groups: Record<string, Category[]> = {};
  DEFAULT_CATEGORIES.forEach(c => {
    const g = c.group || 'misc';
    if (!groups[g]) groups[g] = [];
    groups[g].push(c);
  });
  const order = ['food', 'transport', 'housing', 'shopping', 'health', 'education', 'entertainment', 'personal', 'financial', 'religious', 'family', 'misc'];
  return order
    .filter(g => groups[g]?.length)
    .map(g => ({
      id: g,
      label: g.charAt(0).toUpperCase() + g.slice(1),
      categories: groups[g],
    }));
}

export function getCategoryById(id: string): Category | undefined {
  return DEFAULT_CATEGORIES.find(c => c.id === id);
}
