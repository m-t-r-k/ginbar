import recipes from '../data/cocktail-recipes.json';
import germanNames from '../data/german-names.json';
import { getActiveRecipes, getFilterLabel, normalizeName } from '../components/BarMenuList/cocktailLogic';
import { decimalToFraction, displayRecipe, displayTerm, germanName, sortByDisplayName } from './displayRecipe';

const byTitle = (title) => recipes.find(r => r.title === title);
const line = (lines, name) => lines.find(l => l.name === name);

test('German shows oz as cl, rounded to 0.5 cl with a decimal comma', () => {
  const martini = displayRecipe(byTitle('Martini (1930s)'), 'de');
  expect(line(martini.ingredients, 'Gin')).toEqual({ amount: '4,5', unit: 'cl', name: 'Gin' });

  const espresso = displayRecipe(byTitle('Espresso Martini'), 'de');
  expect(line(espresso.ingredients, 'Demerara-Sirup')).toMatchObject({ amount: '1', unit: 'cl' });

  const lines = displayRecipe({ ingredients: [0.75, 0.66, 2].map(amount => ({ amount, unit: 'oz', ingredient: 'gin' })) }, 'de').ingredients;
  expect(lines.map(l => l.amount)).toEqual(['2,5', '2', '6']);
});

test('German maps the small units', () => {
  const units = ['teaspoon', 'dashes', 'drops', 'leaves', 'sprig', 'twig', '']
    .map(unit => displayRecipe({ ingredients: [{ amount: 2, unit, ingredient: 'basil' }] }, 'de').ingredients[0].unit);
  expect(units).toEqual(['BL', 'Dash', 'Tropfen', 'Blätter', 'Zweig', 'Zweig', '']);
});

test('German shows ingredients and garnishes by their German Name', () => {
  const martini = displayRecipe(byTitle('Martini (1930s)'), 'de');
  expect(martini.ingredients.map(l => l.name)).toEqual(['Gin', 'trockener Wermut', 'Orangen-Bitters']);
  expect(martini.garnish).toEqual([{ amount: '1', unit: '', name: 'Zitronenzeste' }]);
  expect(martini.title).toBe('Martini (1930s)');
});

test('English looks exactly as today', () => {
  const martini = displayRecipe(byTitle('Martini (1930s)'), 'en');
  expect(martini.ingredients[0]).toEqual({ amount: '1½', unit: 'oz', name: 'gin' });
  expect(martini.ingredients[2]).toEqual({ amount: '2', unit: 'dashes', name: 'orange bitters' });
  expect(martini.garnish).toEqual([{ amount: '1', unit: '', name: 'lemon twist' }]);
});

test('a missing amount stays empty in both languages', () => {
  const recipe = { ingredients: [{ amount: '', unit: 'oz', ingredient: 'soda water' }] };
  expect(displayRecipe(recipe, 'de').ingredients[0]).toEqual({ amount: '', unit: 'cl', name: 'Sodawasser' });
  expect(displayRecipe(recipe, 'en').ingredients[0].amount).toBe('');
});

test('German Names ignore case, like ingredient matching does', () => {
  expect(germanName('APEROL')).toBe(germanName('Aperol'));
});

test('every ingredient, garnish, glassware and unit of an active recipe has a German Name', () => {
  const active = getActiveRecipes(recipes);
  const missing = [
    ...active.flatMap(r => [...r.ingredients, ...(r.garnish || [])].map(i => i.ingredient)).filter(name => !germanName(name)),
    ...active.map(r => r.glassware).filter(glass => !germanNames.glassware[glass]),
    ...active.flatMap(r => [...r.ingredients, ...(r.garnish || [])].map(i => i.unit)).filter(unit => !(unit in germanNames.units)),
  ];
  expect(missing).toEqual([]);
});

test('instructions follow the Menu Language and keep their uppercase keywords', () => {
  const negroni = byTitle('Negroni');
  expect(displayRecipe(negroni, 'en').instructions).toBe(negroni.instructions);
  expect(displayRecipe(negroni, 'de').instructions).toBe(negroni.instructionsDe);
  expect(negroni.instructionsDe).toMatch(/\bRÜHREN\b.*\bABSEIHEN\b/);
});

test('every active recipe has German instructions; archived recipes are exempt', () => {
  const missing = getActiveRecipes(recipes).filter(r => !(r.instructionsDe || '').trim()).map(r => r.title);
  expect(missing).toEqual([]);
});

test('every filter chip of an active recipe has a German Name, including collapsed spirits', () => {
  const labels = getActiveRecipes(recipes).flatMap(r => r.ingredients.map(i => getFilterLabel(i.ingredient)));
  expect(labels.filter(label => !germanName(label))).toEqual([]);
  expect(displayTerm('whiskey', 'de')).toBe('Whiskey');
  expect(displayTerm('whiskey', 'en')).toBe('whiskey');
});

test('filter chips sort by the name shown in the Menu Language', () => {
  const chips = ['vodka', 'lemon juice', 'gin'];
  expect(sortByDisplayName(chips, 'en')).toEqual(['gin', 'lemon juice', 'vodka']);
  expect(sortByDisplayName(chips, 'de')).toEqual(['gin', 'vodka', 'lemon juice']); // Gin, Wodka, Zitronensaft
});

test('each term appears exactly once in the German dictionary', () => {
  const keys = Object.keys(germanNames.terms).map(normalizeName);
  expect(keys.length).toBe(new Set(keys).size);
});

test('thirds show as fractions, however they were rounded', () => {
  expect(['0.33', 0.3333, 0.33333].map(decimalToFraction)).toEqual(['⅓', '⅓', '⅓']);
  expect([0.66, 0.66667, 1.66667].map(decimalToFraction)).toEqual(['⅔', '⅔', '1⅔']);
});

test('the glassware is shown in the Menu Language', () => {
  expect(displayRecipe(byTitle('Martini (1930s)'), 'de').glassware).toBe('Cocktailglas');
  expect(displayRecipe(byTitle('Martini (1930s)'), 'en').glassware).toBe('Cocktail glass');
});
