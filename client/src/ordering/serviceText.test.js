import { SERVICE_TEXT, serviceText } from './serviceText';

const keysOf = (obj) => Object.keys(obj).sort();

test('every Barkeeper View text exists in English and German', () => {
  expect(keysOf(SERVICE_TEXT.de)).toEqual(keysOf(SERVICE_TEXT.en));
  for (const language of ['de', 'en']) {
    for (const [key, value] of Object.entries(SERVICE_TEXT[language])) {
      if (typeof value === 'object') {
        expect(keysOf(value), `${language}.${key}`).toEqual(keysOf(SERVICE_TEXT.en[key]));
        Object.values(value).forEach(text => expect(text, `${language}.${key}`).toBeTruthy());
      } else {
        expect(typeof value === 'function' ? value('x') : value, `${language}.${key}`).toBeTruthy();
      }
    }
  }
});

test('falls back to English for an unknown language', () => {
  expect(serviceText('fr')).toBe(SERVICE_TEXT.en);
});
