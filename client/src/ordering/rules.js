// Ordering rules shared by the server (api.js) and the browser (GLOSSARY: Order, Order Status).
import RECIPES from '../data/cocktail-recipes.json';

export const ORDER_STATUSES = ['pending', 'wip', 'done'];

const ALLOWED_MOVES = new Set(['pending>wip', 'wip>done', 'wip>pending', 'done>wip']);
export const isAllowedMove = (from, to) => ALLOWED_MOVES.has(`${from}>${to}`);

export const MAX_QUANTITY = 20;
export const MAX_TAG = 40;
export const MAX_NOTE = 200;

export const recipeById = (recipeId) => RECIPES.find(recipe => recipe.id === recipeId);
