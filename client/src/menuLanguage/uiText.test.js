import { UI_TEXT } from './uiText';
import { INGREDIENT_GROUPS, OTHER_GROUP } from '../components/BarMenuList/cocktailLogic';

const keysOf = (obj) => Object.keys(obj).sort();

test('every fixed Bar Menu text exists in German and English', () => {
  expect(keysOf(UI_TEXT.de)).toEqual(keysOf(UI_TEXT.en));
  for (const language of ['de', 'en']) {
    for (const [key, value] of Object.entries(UI_TEXT[language])) {
      if (typeof value === 'object') {
        expect(keysOf(value), `${language}.${key}`).toEqual(keysOf(UI_TEXT.en[key]));
        Object.entries(value).forEach(([id, text]) => expect(text, `${language}.${key}.${id}`).toBeTruthy());
      } else {
        expect(typeof value === 'function' ? value(2) : value, `${language}.${key}`).toBeTruthy();
      }
    }
  }
});

test('every ingredient group has a heading in both languages', () => {
  const groupIds = [...INGREDIENT_GROUPS.map(([name]) => name), OTHER_GROUP].sort();
  expect(Object.keys(UI_TEXT.en.groups).sort()).toEqual(groupIds);
  expect(UI_TEXT.de.groups.Spirits).toBe('Spirituosen');
});

test('the filter counter reads naturally in both languages', () => {
  expect(UI_TEXT.en.cocktailsSelected(12)).toBe('12 cocktails selected');
  expect(UI_TEXT.de.cocktailsSelected(12)).toBe('12 Cocktails ausgewählt');
  expect(UI_TEXT.de.cocktailsSelected(1)).toBe('1 Cocktail ausgewählt');
});
