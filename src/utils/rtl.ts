// RTL (Right-to-Left) support utilities

const RTL_LANGUAGES = ['ar', 'ur', 'he', 'fa', 'yi'];

export function isRTL(language: string): boolean {
  return RTL_LANGUAGES.includes(language);
}

export function getDirection(language: string): 'ltr' | 'rtl' {
  return isRTL(language) ? 'rtl' : 'ltr';
}

export function applyDirectionToRoot(language: string) {
  document.documentElement.dir = getDirection(language);
}
