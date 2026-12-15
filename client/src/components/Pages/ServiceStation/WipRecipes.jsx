import React, { useState } from "react";
import { displayRecipe } from "../../../menuLanguage/displayRecipe";
import { highlightKeyWord } from "../../../menuLanguage/highlightKeyWord";
import { recipeById } from "../../../ordering/rules";

const RecipeBody = ({ recipe, language, text }) => {
  const shown = displayRecipe(recipe, language);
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
      {shown.glassware && <p className="recipeGlass"><span>{text.glass}:</span> {shown.glassware}</p>}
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
        const recipe = recipeById(item.recipeId);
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
