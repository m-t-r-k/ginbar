import { normalizeAmount } from './EditRecipes';

test('amounts accept decimals and fractions', () => {
  expect(normalizeAmount('1,5')).toBe(1.5);
  expect(normalizeAmount('.5')).toBe(0.5);
  expect(normalizeAmount('1/3')).toBe(0.33333);
  expect(normalizeAmount('2/3')).toBe(0.66667);
  expect(normalizeAmount('1 1/2')).toBe(1.5);
  expect(normalizeAmount(' 3 / 4 ')).toBe(0.75);
  expect(normalizeAmount('1/0')).toBe('1/0');
  expect(normalizeAmount('top up')).toBe('top up');
});
