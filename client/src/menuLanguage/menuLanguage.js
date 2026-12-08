// Menüsprache des Bar Menus (siehe GLOSSARY.md, ADR 0001). Der Rest der Seite ist deutsch.
export const MENU_LANGUAGES = ['de', 'en'];
export const STORAGE_KEY = 'menuLanguage';

// Gespeicherte Wahl gewinnt, sonst Deutsch für deutsche Browser, sonst Englisch. Ohne Info: Deutsch.
export const initialMenuLanguage = (stored, browserLanguages) => {
  if (MENU_LANGUAGES.includes(stored)) return stored;
  const preferred = (browserLanguages || [])[0];
  if (!preferred) return 'de';
  return preferred.toLowerCase().startsWith('de') ? 'de' : 'en';
};
