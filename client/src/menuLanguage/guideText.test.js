import recipes from '../data/cocktail-recipes.json';
import {
  STRENGTH_OPTIONS, FLAVOR_PROFILES, SPIRIT_OPTIONS, LENGTH_OPTIONS, getNearMisses,
} from '../components/BarMenuList/cocktailLogic';
import { GUIDE_TEXT, optionText, nearMissReason } from './guideText';

const OPTIONS = { strength: STRENGTH_OPTIONS, flavors: FLAVOR_PROFILES, spirits: SPIRIT_OPTIONS, length: LENGTH_OPTIONS };

const shape = (value) => (value && typeof value === 'object'
  ? Object.fromEntries(Object.keys(value).sort().map(k => [k, shape(value[k])]))
  : typeof value);

test('every fixed Cocktail Guide text exists in German and English', () => {
  expect(shape(GUIDE_TEXT.de)).toEqual(shape(GUIDE_TEXT.en));
});

test('every guide option has a German label (and hint where English has one)', () => {
  for (const [key, options] of Object.entries(OPTIONS)) {
    for (const option of options) {
      const de = optionText(key, option, 'de');
      expect(de.label, `${key}.${option.id}`).toBeTruthy();
      expect(!!de.hint, `${key}.${option.id} hint`).toBe(!!option.hint);
    }
  }
  expect(optionText('spirits', { id: 'vodka', label: 'vodka' }, 'de').label).toBe('Wodka');
});

test('English options look exactly as today', () => {
  expect(optionText('strength', STRENGTH_OPTIONS[0], 'en')).toBe(STRENGTH_OPTIONS[0]);
});

test('near-miss reasons are German in German and unchanged in English', () => {
  const answers = { strength: 'light', flavors: [], spirits: ['gin'], length: 'long' };
  const near = getNearMisses(recipes, answers);
  expect(near.length).toBeGreaterThan(0);
  near.forEach(miss => {
    expect(nearMissReason(miss, 'en')).toBe(miss.reason);
    expect(nearMissReason(miss, 'de')).toMatch(/^(etwas stärker als gewünscht|etwas leichter|mit .+|wird (lang|kurz) serviert|anderer Geschmack: .+)$/);
  });
  const flavorMiss = { criterion: 'flavor', recipe: { flavors: ['sour', 'bitter'] }, evaluation: {} };
  expect(nearMissReason(flavorMiss, 'de')).toBe('anderer Geschmack: Frisch & sauer, Bitter & aromatisch');
  const spiritMiss = { criterion: 'spirits', recipe: {}, evaluation: { spirits: { disliked: ['rum', 'brandy'] } } };
  expect(nearMissReason(spiritMiss, 'de')).toBe('mit Rum & Weinbrand');
});
