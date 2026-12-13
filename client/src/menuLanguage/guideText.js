import { displayTerm } from './displayRecipe';

// Feste Texte des Cocktail Guides. Englische Optionen kommen unverändert aus cocktailLogic,
// deutsche sind über dieselben IDs zugeordnet (ADR 0001). Spirituosen nutzen die zentrale Wörterliste.
export const GUIDE_TEXT = {
  en: {
    questions: {
      strength: 'How strong would you like it?',
      flavors: 'What are you in the mood for?',
      spirits: 'Which spirits do you like?',
      length: 'Short & intense or long & refreshing?',
    },
    hints: {
      flavors: 'Pick as many as you like – or none to be surprised.',
      spirits: 'Pick none if you like them all.',
    },
    title: 'Cocktail Guide',
    dialogLabel: 'Cocktail guide',
    progressLabel: 'Progress',
    closeLabel: 'Close guide',
    picks: 'Our picks for you',
    noPerfectMatch: 'No perfect match – but you might like these',
    nothingFits: 'Nothing fits all your answers – try fewer restrictions.',
    alsoInteresting: 'Also interesting',
    viewRecipe: 'View recipe →',
    back: 'Back',
    startOver: 'Start over',
    recommendNow: 'Recommend now',
    next: 'Next',
  },
  de: {
    questions: {
      strength: 'Wie stark darf es sein?',
      flavors: 'Worauf hast du Lust?',
      spirits: 'Welche Spirituosen magst du?',
      length: 'Kurz & intensiv oder lang & erfrischend?',
    },
    hints: {
      flavors: 'Wähle so viele du magst – oder keine, um dich überraschen zu lassen.',
      spirits: 'Wähle keine, wenn du alle magst.',
    },
    title: 'Cocktail-Guide',
    dialogLabel: 'Cocktail-Guide',
    progressLabel: 'Fortschritt',
    closeLabel: 'Guide schließen',
    picks: 'Unsere Empfehlungen für dich',
    noPerfectMatch: 'Kein perfekter Treffer – aber vielleicht gefallen dir diese',
    nothingFits: 'Nichts passt zu allen Antworten – versuch es mit weniger Einschränkungen.',
    alsoInteresting: 'Auch interessant',
    viewRecipe: 'Zum Rezept →',
    back: 'Zurück',
    startOver: 'Neu starten',
    recommendNow: 'Jetzt empfehlen',
    next: 'Weiter',
  },
};

const GERMAN_OPTIONS = {
  strength: {
    nonalc: { label: 'Alkoholfrei', hint: 'Ganz ohne Alkohol' },
    light: { label: 'Leicht', hint: 'Entspannt, wenig Alkohol' },
    balanced: { label: 'Ausgewogen', hint: 'Spürbar, aber rund' },
    strong: { label: 'Kräftig', hint: 'Stark, vor allem Spirituose' },
  },
  flavors: {
    sour: { label: 'Frisch & Sauer' },
    fruity: { label: 'Fruchtig' },
    herbal: { label: 'Kräutrig & Floral' },
    bitter: { label: 'Bitter & Aromatisch' },
    sweet: { label: 'Süß & Cremig' },
  },
  length: {
    short: { label: 'Kurz & Intensiv', hint: 'Pur oder auf Eis' },
    long: { label: 'Lang & Erfrischend', hint: 'Hohes Glas, viel Eis' },
  },
};

// Option (aus cocktailLogic) in der Menüsprache: { id, label, hint }
export const optionText = (stepKey, option, menuLanguage) => {
  if (menuLanguage !== 'de') return option;
  if (stepKey === 'spirits') return { id: option.id, label: displayTerm(option.id, 'de') };
  return { id: option.id, ...GERMAN_OPTIONS[stepKey][option.id] };
};

const flavorNames = (recipe) => (recipe.flavors || []).map(id => GERMAN_OPTIONS.flavors[id]?.label || id).join(', ');
const GERMAN_NEAR_MISS = {
  length: (e) => `wird ${e.length.actual === 'long' ? 'lang' : 'kurz'} serviert`,
  spirits: (e) => `mit ${e.spirits.disliked.map(s => displayTerm(s, 'de')).join(' & ')}`,
  flavor: (e, recipe) => `anderer Geschmack: ${flavorNames(recipe)}`,
  strength: (e) => (e.strength.diff > 0 ? 'etwas stärker als gewünscht' : 'etwas leichter'),
};

// Englisch: unverändert der Text aus der Logik; Deutsch: aus Kriterium und Bewertung gebaut
export const nearMissReason = ({ reason, criterion, evaluation, recipe }, menuLanguage) =>
  (menuLanguage === 'de' ? GERMAN_NEAR_MISS[criterion](evaluation, recipe) : reason);

export const guideText = (menuLanguage) => GUIDE_TEXT[menuLanguage];
