import React, { useState } from "react";
import RecipesData from "../../../data/cocktail-recipes.json";
import { displayRecipe, germanGlassware } from "../../../menuLanguage/displayRecipe";
import { highlightKeyWord } from "../../BarMenuListItemDetail/BarMenuListItemDetail";

const RecipeBody = ({ recipe, language, text }) => {
  const shown = displayRecipe(recipe, language);
  const glass = language === 'de' ? germanGlassware(recipe.glassware) : recipe.glassware;
  return (
    <div className="recipeBody">
      <ul className="recipeLines">
        {[...shown.ingredients, ...shown.garnish].map((line, i) => (
          <li key={i}>
            <span className="amount">{[line.amount, line.unit].filter(Boolean).join(' ')}</span>
            <span>{line.name}</span>
          </li>
        ))}
      </ul>
      {glass && <p className="recipeGlass"><span>{text.glass}:</span> {glass}</p>}
      <p className="recipeInstructions">{highlightKeyWord(shown.instructions)}</p>
    </div>
  );
};

// The order in WIP as an accordion: exactly one drink open, the first by default.
// Mounted with key={order.id}, so a new WIP order starts at its first drink again.
const WipRecipes = ({ order, language, text }) => {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <ul className="wipRecipes">
      {order.items.map((item, index) => {
        const recipe = RecipesData.find(r => r.id === item.recipeId);
        const open = index === openIndex;
        return (
          <li key={item.recipeId} className={open ? 'open' : ''}>
            <button type="button" aria-expanded={open} onClick={() => setOpenIndex(index)}>
              {item.quantity}× {recipe?.title ?? text.unknownRecipe(item.recipeId)}
            </button>
            {open && recipe && <RecipeBody recipe={recipe} language={language} text={text} />}
          </li>
        );
      })}
    </ul>
  );
};

export default WipRecipes;
