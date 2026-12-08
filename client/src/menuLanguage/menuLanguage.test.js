import { initialMenuLanguage } from './menuLanguage';

test('a stored choice wins over the browser language', () => {
  expect(initialMenuLanguage('en', ['de-DE'])).toBe('en');
  expect(initialMenuLanguage('de', ['en-US'])).toBe('de');
});

test('without a stored choice, a German browser gets German', () => {
  expect(initialMenuLanguage(null, ['de-AT', 'en'])).toBe('de');
  expect(initialMenuLanguage(undefined, ['de'])).toBe('de');
});

test('without a stored choice, a non-German browser gets English', () => {
  expect(initialMenuLanguage(null, ['en-US', 'de'])).toBe('en');
  expect(initialMenuLanguage(null, ['fr-FR'])).toBe('en');
});

test('with no information at all, German', () => {
  expect(initialMenuLanguage(null, [])).toBe('de');
  expect(initialMenuLanguage(null, undefined)).toBe('de');
});

test('an unknown stored value is ignored', () => {
  expect(initialMenuLanguage('fr', ['en-US'])).toBe('en');
});
