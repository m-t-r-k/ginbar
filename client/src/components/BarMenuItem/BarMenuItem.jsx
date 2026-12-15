import React from 'react';
import './BarMenuItem.scss';
import { useMenuLanguage } from '../../menuLanguage/MenuLanguageContext';
import { displayRecipe } from '../../menuLanguage/displayRecipe';
import { uiText } from '../../menuLanguage/uiText';
import { isTextureAgent } from '../BarMenuList/cocktailLogic';

const BarMenuItem = (props) => {
  const { menuLanguage } = useMenuLanguage();
  const { ingredients } = displayRecipe({ ingredients: (props.ingredients || []).filter(i => !isTextureAgent(i.ingredient)) }, menuLanguage);
  return (
    <section class="recipe-item" id={props.id} onClick={props.onClick}>
      {props.isNew && <span class="new-badge">{uiText(menuLanguage).newBadge}</span>}
      <span class="recipe-title">{props.title}</span>
      <div class="seperator"/>
      <div class="recipe-ingredients">
        {ingredients.map((line, i) =>
          <span key={i} class="simple_text">{line.name}</span>
        )}
      </div>
      {props.onAddToOrder && (
        <button
          type="button"
          className="add-to-order"
          aria-label={uiText(menuLanguage).addToOrder(props.title)}
          onClick={event => { event.stopPropagation(); props.onAddToOrder(); }}
        >{uiText(menuLanguage).orderButton}</button>
      )}
    </section>
  );
};

export default BarMenuItem;
