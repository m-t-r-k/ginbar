import GERMAN_NAMES from '../data/german-names.json';
import { normalizeName } from '../components/BarMenuList/cocktailLogic';

// Anzeigeschicht (ADR 0001): kanonische englische Namen rein, Text für die Menüsprache raus.
// Keine Rückfalllogik auf Englisch – fehlende deutsche Namen fängt der Vollständigkeits-Test.

const FRACTIONS = {
  '0.25': '¼', '0.33': '⅓', '0.50': '½', '0.66': '⅔', '0.67': '⅔', '0.75': '¾',
  '1.25': '1¼', '1.33': '1⅓', '1.50': '1½', '1.66': '1⅔', '1.67': '1⅔', '1.75': '1¾',
  '2.25': '2¼', '2.33': '2⅓', '2.50': '2½', '2.66': '2⅔', '2.67': '2⅔', '2.75': '2¾',
};

export const decimalToFraction = (input) => {
  if (input === null || input === undefined || input === '') return '';
  const num = Number(input);
  if (Number.isNaN(num)) return input;
  return FRACTIONS[num.toFixed(2)] || String(num);
};

const TERMS = new Map(Object.entries(GERMAN_NAMES.terms).map(([en, de]) => [normalizeName(en), de]));
export const germanName = (term) => TERMS.get(normalizeName(term));
export const germanGlassware = (glass) => GERMAN_NAMES.glassware[glass];

// Ein einzelner Begriff (z. B. Filter-Chip) in der Menüsprache; die Identität bleibt der kanonische Name
export const displayTerm = (term, menuLanguage) => (menuLanguage === 'de' ? germanName(term) : term);
export const sortByDisplayName = (terms, menuLanguage) =>
  [...terms].sort((a, b) => displayTerm(a, menuLanguage).localeCompare(displayTerm(b, menuLanguage), menuLanguage));

const CL_PER_OZ = 3;
// 1 oz = 3 cl, auf 0,5 cl gerundet, mit Komma
const toCl = (amount) => String(Math.round(Number(amount) * CL_PER_OZ * 2) / 2).replace('.', ',');

const germanLine = ({ amount, unit, ingredient }) => ({
  amount: !amount ? '' : unit === 'oz' ? toCl(amount) : decimalToFraction(amount).replace('.', ','),
  unit: GERMAN_NAMES.units[unit],
  name: germanName(ingredient),
});

const englishLine = ({ amount, unit, ingredient }) => ({
  amount: amount ? decimalToFraction(amount) : '',
  unit,
  name: ingredient,
});

// Alles, was ein Gast zu einem Rezept sieht, in der gewählten Menüsprache
export const displayRecipe = (recipe, menuLanguage) => {
  const german = menuLanguage === 'de';
  const toLine = german ? germanLine : englishLine;
  return {
    title: recipe.title,
    ingredients: (recipe.ingredients || []).map(toLine),
    garnish: (recipe.garnish || []).map(toLine),
    glassware: german ? germanGlassware(recipe.glassware) : recipe.glassware,
    instructions: german ? recipe.instructionsDe : recipe.instructions,
  };
};
