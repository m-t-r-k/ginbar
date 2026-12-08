import React from 'react';
import './BarMenuListItemDetail.scss';
import { useMenuLanguage } from '../../menuLanguage/MenuLanguageContext';
import { displayRecipe } from '../../menuLanguage/displayRecipe';

const highlightKeyWord = (string) => {
  return string.split(' ').map((word, i) => {
    if (word === word.toUpperCase() && word.match(/[A-Z]/)) {
      return <span>{word} </span>;
    }
    return word + ' ';
  });
};

const BarMenuListItemDetail = (props) => {
  const { menuLanguage } = useMenuLanguage();
  const recipe = displayRecipe(props.selectedRecipe, menuLanguage);
  return (
    <div className={`fullscreen_overlay${props.visible ? ' visible' : ''}`}>
      <div class="overlay_wrapper fixed_width">
        <div class="close-btn" onClick={props.handleCloseOverlay}><span></span><span></span></div>
        <div class="overlay_content">
          <h2>{recipe.title}</h2>
          <div class="seperator"></div>
          <div>
            <div>
              <ul>
                {[...recipe.ingredients, ...recipe.garnish].map((line, i) => (
                  <li key={i}>
                    {line.amount !== '' && <span>{line.amount}</span>}
                    {line.unit !== '' && <span>{line.unit}</span>}
                    {line.name}
                  </li>
                ))}
              </ul>
            </div>
            <p class="simple_text">{highlightKeyWord(props.selectedRecipe.instructions)}</p>
          </div>
        </div>
      </div>
      <div class="bg" onClick={props.handleCloseOverlay}></div>
    </div>
  );
};

export default BarMenuListItemDetail;
