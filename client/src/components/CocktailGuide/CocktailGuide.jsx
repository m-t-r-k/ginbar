import React, { useEffect, useMemo, useState } from 'react';
import './CocktailGuide.scss';
import {
  STRENGTH_OPTIONS, FLAVOR_PROFILES, SPIRIT_OPTIONS, LENGTH_OPTIONS,
  getCandidates, recommend, getNearMisses
} from '../BarMenuList/cocktailLogic';
import { useMenuLanguage } from '../../menuLanguage/MenuLanguageContext';
import { guideText, optionText, nearMissReason } from '../../menuLanguage/guideText';
import { displayTerm } from '../../menuLanguage/displayRecipe';

// Radio-Schritte springen beim Antippen weiter, Mehrfachauswahl braucht "Next"
// Fragen und Hinweise stehen in der Menüsprache in guideText (gleiche Schlüssel)
export const STEPS = [
  { key: 'strength', type: 'radio', options: STRENGTH_OPTIONS },
  { key: 'flavors', type: 'multi', options: FLAVOR_PROFILES },
  { key: 'spirits', type: 'multi', options: SPIRIT_OPTIONS },
  { key: 'length', type: 'radio', options: LENGTH_OPTIONS },
];

const EMPTY_ANSWERS = { flavors: [], spirits: [] };

// Beim Zurückgehen die Antworten des verlassenen Schritts löschen, sonst filtern sie unsichtbar weiter
export const clearStep = (answers, step) => ({ ...answers, [step.key]: EMPTY_ANSWERS[step.key] });
const MAX_RESULTS = 3;

const shuffle = (list) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const CocktailGuide = ({ recipes, onSelect, onClose }) => {
  // Einmal mischen, damit Gleichstände im Ranking nicht immer dieselben Drinks liefern
  const pool = useMemo(() => shuffle(recipes), [recipes]);
  const { menuLanguage } = useMenuLanguage();
  const text = guideText(menuLanguage);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState(EMPTY_ANSWERS);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const step = STEPS[stepIndex];
  const candidateCount = getCandidates(pool, answers).length;

  // Radio-Frage überspringen, wenn keine Antwort die Kandidaten weiter eingrenzt
  // (z.B. "short or long?", wenn alle übrigen Drinks ohnehin short sind)
  const canNarrow = (s, current) => {
    const count = getCandidates(pool, current).length;
    return s.type !== 'radio' || s.options.some(o => getCandidates(pool, { ...current, [s.key]: o.id }).length < count);
  };

  const advance = (nextAnswers) => {
    setAnswers(nextAnswers);
    let next = stepIndex + 1;
    while (next < STEPS.length && !canNarrow(STEPS[next], nextAnswers)) next++;
    const done = getCandidates(pool, nextAnswers).length <= MAX_RESULTS
      || next >= STEPS.length;
    if (done) setShowResults(true);
    else setStepIndex(next);
  };

  const pickRadio = (id) => advance({ ...answers, [step.key]: id });

  const toggleMulti = (key, id) => {
    const current = answers[key];
    setAnswers({
      ...answers,
      [key]: current.includes(id) ? current.filter(x => x !== id) : [...current, id]
    });
  };

  const back = () => {
    if (showResults) setShowResults(false);
    else if (stepIndex > 0) {
      setAnswers(clearStep(answers, step));
      setStepIndex(stepIndex - 1);
    }
  };

  const restart = () => {
    setAnswers(EMPTY_ANSWERS);
    setStepIndex(0);
    setShowResults(false);
  };

  const isSelected = (key, id) => Array.isArray(answers[key]) ? answers[key].includes(id) : answers[key] === id;

  const renderOptions = (key, options, type) => (
    <div className={type === 'radio' ? 'guide_options cards' : 'guide_options chips'}>
      {options.map(option => optionText(key, option, menuLanguage)).map(option => (
        <button
          key={option.id}
          className={isSelected(key, option.id) ? 'selected' : ''}
          aria-pressed={isSelected(key, option.id)}
          onClick={() => type === 'radio' ? pickRadio(option.id) : toggleMulti(key, option.id)}
        >
          <strong>{option.label}</strong>
          {option.hint && <span>{option.hint}</span>}
        </button>
      ))}
    </div>
  );

  const renderCard = (recipe, reason) => (
    <button key={recipe.id} className="result_card" onClick={() => onSelect(recipe)}>
      <strong>{recipe.title}</strong>
      {reason && <span className="result_reason">{reason}</span>}
      <span className="result_ingredients">
        {(recipe.ingredients || []).map(i => i.ingredient).filter(Boolean).map(name => displayTerm(name, menuLanguage)).join(' · ')}
      </span>
      <span className="result_link">{text.viewRecipe}</span>
    </button>
  );

  const picks = showResults ? recommend(pool, answers, MAX_RESULTS) : [];
  const nearMisses = showResults ? getNearMisses(pool, answers, MAX_RESULTS) : [];

  return (
    <div className="cocktail_guide" role="dialog" aria-modal="true" aria-label={text.dialogLabel} onClick={onClose}>
      <div className="guide_panel" onClick={e => e.stopPropagation()}>
        <div className="guide_header">
          <span className="guide_title">{text.title}</span>
          <ol className="guide_progress" aria-label={text.progressLabel}>
            {STEPS.map((s, i) => (
              <li key={s.key} className={showResults || i <= stepIndex ? 'done' : ''}></li>
            ))}
          </ol>
          <button className="guide_close" onClick={onClose} aria-label={text.closeLabel}>
            <span></span><span></span>
          </button>
        </div>

        <div className="guide_body">
          {!showResults ? (
            <fieldset>
              <legend>{text.questions[step.key]}</legend>
              {text.hints[step.key] && <p className="guide_hint">{text.hints[step.key]}</p>}
              {renderOptions(step.key, step.options, step.type)}
            </fieldset>
          ) : (
            <div className="guide_results">
              {picks.length > 0 ? (
                <>
                  <h3>{text.picks}</h3>
                  {picks.map(recipe => renderCard(recipe))}
                </>
              ) : nearMisses.length > 0 ? (
                <h3>{text.noPerfectMatch}</h3>
              ) : (
                <p className="guide_hint">{text.nothingFits}</p>
              )}
              {nearMisses.length > 0 && (
                <div className="guide_also">
                  {picks.length > 0 && <h4>{text.alsoInteresting}</h4>}
                  {nearMisses.map(miss => renderCard(miss.recipe, nearMissReason(miss, menuLanguage)))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="guide_footer">
          <button className="ghost" onClick={back} disabled={!showResults && stepIndex === 0}>{text.back}</button>
          {showResults ? (
            <button className="primary" onClick={restart}>{text.startOver}</button>
          ) : (
            <>
              <button className="ghost" onClick={() => setShowResults(true)}>
                {text.recommendNow} <span>({candidateCount})</span>
              </button>
              {step.type === 'multi' && (
                <button className="primary" onClick={() => advance(answers)}>{text.next}</button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CocktailGuide;
