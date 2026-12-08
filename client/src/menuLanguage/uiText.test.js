import { UI_TEXT } from './uiText';

const keysOf = (obj) => Object.keys(obj).sort();

test('every fixed Bar Menu text exists in German and English', () => {
  expect(keysOf(UI_TEXT.de)).toEqual(keysOf(UI_TEXT.en));
  for (const language of ['de', 'en']) {
    for (const [key, value] of Object.entries(UI_TEXT[language])) {
      const text = typeof value === 'function' ? value(2) : value;
      expect(typeof text === 'object' ? keysOf(text) : text, `${language}.${key}`).toBeTruthy();
    }
  }
});

test('the filter counter reads naturally in both languages', () => {
  expect(UI_TEXT.en.cocktailsSelected(12)).toBe('12 cocktails selected');
  expect(UI_TEXT.de.cocktailsSelected(12)).toBe('12 Cocktails ausgewählt');
  expect(UI_TEXT.de.cocktailsSelected(1)).toBe('1 Cocktail ausgewählt');
});
