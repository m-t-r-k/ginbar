import React, { useCallback, useEffect, useState } from 'react';
import './EditRecipes.scss';
import { SPIRITS, FLAVOR_TAGS, MAX_RECIPE_FLAVORS, normalizeName, findIngredient, estimateIngredient, suggestFlavors } from '../../BarMenuList/cocktailLogic';
// Nur lokal (Route existiert in Production nicht). Validierung macht server/dev-server.js.

const API_BASE = import.meta.env.VITE_DEV_API || 'http://localhost:3001';

const emptyIngredient = () => ({ amount: '', unit: 'oz', ingredient: '' });
const emptyGarnish = () => ({ amount: '', unit: '', ingredient: '' });
const emptyForm = () => ({ title: '', glassware: '', instructions: '', instructionsDe: '', archived: false, flavors: [], ingredients: [emptyIngredient()], garnish: [emptyGarnish()] });
const EMPTY_GERMAN = { terms: {}, glassware: {}, units: {} };

// Deutsche Namen (ADR 0001): terms = Zutaten + Garnituren (Groß-/Kleinschreibung egal), glassware, units
const germanFor = (german, section, term) => {
  if (section !== 'terms') return german[section][term];
  const key = Object.keys(german.terms).find(k => normalizeName(k) === normalizeName(term));
  return key === undefined ? undefined : german.terms[key];
};
const draftKey = (section, term) => `${section}:${section === 'terms' ? normalizeName(term) : term}`;

// Eingabefeld für den deutschen Namen eines Begriffs, der noch keinen hat
function GermanNameField({ section, term, german, drafts, setDrafts }) {
  if (germanFor(german, section, term) !== undefined) return null;
  const key = draftKey(section, term);
  return (
    <label className="german-name">
      German name for “{term}” <input value={drafts[key] || ''} placeholder={term} onChange={e => setDrafts(prev => ({ ...prev, [key]: e.target.value }))} />
    </label>
  );
}

// Nur gesetzte optionale Felder speichern, damit ingredients.json schlank bleibt
const cleanEntry = ({ abv, spirit, flavors, filler }) =>
  ({ abv, ...(spirit && { spirit }), flavors, ...(filler && { filler: true }) });
const validAbv = (abv) => typeof abv === 'number' && abv >= 0 && abv <= 100;
const describeEntry = (e) => [`${e.abv}%`, e.spirit, ...e.flavors, e.filler && 'filler'].filter(Boolean).join(' · ');

// ABV, Spirituose, Geschmack, Auffüller – im Rezeptformular für neue Zutaten und im Reiter "Ingredients"
function IngredientFields({ entry, onChange }) {
  const set = (field, value) => onChange({ ...entry, [field]: value });
  const toggleFlavor = (tag) => set('flavors', entry.flavors.includes(tag) ? entry.flavors.filter(t => t !== tag) : [...entry.flavors, tag]);
  return (
    <span className="ingredient-fields">
      <label>ABV <input type="number" min="0" max="100" step="0.1" value={entry.abv}
        onChange={e => set('abv', e.target.value === '' ? '' : Number(e.target.value))} /></label>
      <select value={entry.spirit || ''} onChange={e => set('spirit', e.target.value || undefined)} aria-label="Spirit">
        <option value="">no base spirit</option>
        {SPIRITS.map(sp => <option key={sp} value={sp}>{sp}</option>)}
      </select>
      {FLAVOR_TAGS.map(tag => (
        <button type="button" key={tag} className={entry.flavors.includes(tag) ? 'small tag active' : 'small tag'}
          aria-pressed={entry.flavors.includes(tag)} onClick={() => toggleFlavor(tag)}>{tag}</button>
      ))}
      <label><input type="checkbox" checked={!!entry.filler} onChange={e => set('filler', e.target.checked || undefined)} /> Filler (topped up)</label>
    </span>
  );
}

// "1,5" -> 1.5, ".5" -> 0.5, "1/3" -> 0.33333, "1 1/2" -> 1.5; Nicht-Zahlen ("top up") bleiben Text
export const normalizeAmount = (amount) => {
  const str = (amount ?? '').toString().trim().replace(',', '.');
  if (str === '') return '';
  const fraction = str.match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/);
  if (fraction && Number(fraction[3]) !== 0) {
    const [, whole = 0, num, den] = fraction;
    return Math.round((Number(whole) + Number(num) / Number(den)) * 1e5) / 1e5;
  }
  const num = Number(str.startsWith('.') ? '0' + str : str);
  return Number.isNaN(num) ? str : num;
};

// Eindeutige Werte, häufigste zuerst, dann alphabetisch
const byFrequency = (values) => {
  const counts = new Map();
  values.map(v => (v || '').toString().trim()).filter(Boolean)
    .forEach(v => counts.set(v, (counts.get(v) || 0) + 1));
  return [...counts.entries()].sort((a, b) => (b[1] - a[1]) || a[0].localeCompare(b[0])).map(([v]) => v);
};

// Eingabefeld mit Vorschlagsliste: Tippen filtert, ▾ zeigt alle, Pfeiltasten/Enter/Esc
function Combobox({ value, onChange, options, className, ...inputProps }) {
  const [open, setOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [highlight, setHighlight] = useState(-1);

  const visible = showAll ? options : options.filter(o => o.toLowerCase().includes((value || '').toLowerCase()));

  const openList = (all) => { setOpen(true); setShowAll(all); setHighlight(-1); };
  const close = () => { setOpen(false); setHighlight(-1); };
  const select = (option) => { onChange(option); close(); };

  const handleKeyDown = (e) => {
    if (!open) return;
    if (e.key === 'ArrowDown') setHighlight(h => (h < visible.length - 1 ? h + 1 : 0));
    else if (e.key === 'ArrowUp') setHighlight(h => (h > 0 ? h - 1 : visible.length - 1));
    else if (e.key === 'Enter' && visible[highlight]) select(visible[highlight]);
    else if (e.key === 'Escape') close();
    else return;
    e.preventDefault();
  };

  return (
    <div className={className}>
      <input {...inputProps} autoComplete="off" autoCorrect="off" spellCheck={false} value={value}
        onChange={e => { onChange(e.target.value); openList(false); }}
        onFocus={() => openList(false)}
        onBlur={close}
        onKeyDown={handleKeyDown} />
      {/* onMouseDown + preventDefault: Fokus bleibt im Input, onBlur schließt nicht vor dem Klick */}
      <button type="button" className="small show-options" tabIndex={-1}
        onMouseDown={e => { e.preventDefault(); open && showAll ? close() : openList(true); }}>▾</button>
      {open && visible.length > 0 && (
        <ul className="options-dropdown">
          {visible.map((option, idx) => (
            <li key={option} className={highlight === idx ? 'highlighted' : ''}>
              <button type="button" tabIndex={-1} onMouseDown={e => { e.preventDefault(); select(option); }}>{option}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EditRecipes() {
  const [recipes, setRecipes] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [ingredientList, setIngredientList] = useState({});
  // Entwürfe für Zutaten ohne Eintrag, Schlüssel = normalisierter Name
  const [pending, setPending] = useState({});
  const [tab, setTab] = useState('recipes');
  const [german, setGerman] = useState(EMPTY_GERMAN);
  // Entwürfe deutscher Namen für neue Begriffe, Schlüssel = draftKey(section, term)
  const [germanDrafts, setGermanDrafts] = useState({});

  const fetchRecipes = useCallback(async () => {
    try {
      setLoading(true);
      const [res, ingRes, deRes] = await Promise.all([
        fetch(`${API_BASE}/api/dev/recipes`),
        fetch(`${API_BASE}/api/dev/ingredients`),
        fetch(`${API_BASE}/api/dev/german-names`),
      ]);
      if (!res.ok || !ingRes.ok || !deRes.ok) throw new Error();
      setIngredientList(await ingRes.json());
      setGerman(await deRes.json());
      const data = await res.json();
      data.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }));
      setRecipes(data);
    } catch {
      setError('Failed to load recipes. Is the dev server running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchRecipes(); }, [fetchRecipes]);

  const allIngredients = recipes.flatMap(r => r.ingredients || []);
  const glassOptions = byFrequency(recipes.map(r => r.glassware));
  const unitOptions = byFrequency(allIngredients.map(i => i.unit));
  const ingredientOptions = byFrequency(allIngredients.map(i => i.ingredient));
  // Garnituren zuerst, danach alle Zutaten als Vorschlag
  const garnishOptions = [...new Set([...byFrequency(recipes.flatMap(r => r.garnish || []).map(i => i.ingredient)), ...ingredientOptions])];

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  // list = 'ingredients' | 'garnish'
  const handleIngredientChange = (list, idx, field, value) => {
    setForm(prev => {
      const rows = [...prev[list]];
      rows[idx] = { ...rows[idx], [field]: value };
      return { ...prev, [list]: rows };
    });
  };

  const addIngredient = (list) => setForm(prev => ({ ...prev, [list]: [...prev[list], list === 'garnish' ? emptyGarnish() : emptyIngredient()] }));
  const removeIngredient = (list, idx) => setForm(prev => ({ ...prev, [list]: prev[list].filter((_, i) => i !== idx) }));

  const resetMessages = () => { setError(''); setSuccess(''); };

  const draftFor = (name) => pending[normalizeName(name)] ?? estimateIngredient(name);
  const setDraft = (name, entry) => setPending(prev => ({ ...prev, [normalizeName(name)]: entry }));
  const usageCount = (name) => recipes.filter(r => [...(r.ingredients || []), ...(r.garnish || [])].some(i => normalizeName(i.ingredient) === normalizeName(name))).length;

  // Kopieren = wie Bearbeiten, aber ohne ID: Speichern legt ein neues Rezept an
  const handleEdit = (recipe, copy = false) => {
    setForm({
      title: copy ? `${recipe.title} (copy)` : recipe.title || '',
      glassware: recipe.glassware || '',
      instructions: recipe.instructions || '',
      instructionsDe: recipe.instructionsDe || '',
      archived: !!recipe.archived,
      flavors: recipe.flavors || [],
      ingredients: recipe.ingredients && recipe.ingredients.length ? recipe.ingredients : [emptyIngredient()],
      garnish: recipe.garnish && recipe.garnish.length ? recipe.garnish : [emptyGarnish()],
    });
    setEditingId(copy ? null : recipe.id);
    resetMessages();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm());
    setPending({});
    setGermanDrafts({});
    resetMessages();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    resetMessages();

    // Leere Zeilen fallen weg; Garnitur darf ohne Menge sein ("orange peel")
    const cleanRows = (rows) => rows.map(i => ({
      amount: normalizeAmount(i.amount),
      unit: (i.unit || '').toString().trim(),
      ingredient: (i.ingredient || '').toString().trim(),
    })).filter(i => i.ingredient !== '');
    const ingredients = cleanRows(form.ingredients).filter(i => i.amount !== '');
    const garnish = cleanRows(form.garnish);

    const payload = {
      title: form.title.trim(),
      glassware: form.glassware.trim(),
      instructions: form.instructions.trim(),
      ...(form.instructionsDe.trim() && { instructionsDe: form.instructionsDe.trim() }),
      ingredients,
      ...(garnish.length > 0 && { garnish }),
      flavors: form.flavors,
      ...(form.archived && { archived: true }),
    };

    // Neue Zutaten (je Name einmal) brauchen einen Eintrag, bei aktiven Rezepten mit gültigem ABV
    const newNames = [...new Map(ingredients
      .filter(i => !findIngredient(i.ingredient, ingredientList))
      .map(i => [normalizeName(i.ingredient), i.ingredient])).values()];
    const invalid = newNames.find(name => !validAbv(draftFor(name).abv));
    if (!form.archived && form.flavors.length === 0) {
      setError('Please pick one or two primary flavors.');
      return;
    }
    if (invalid && !form.archived) {
      setError(`Please enter an ABV (0–100) for "${invalid}".`);
      return;
    }
    const newEntries = Object.fromEntries(newNames.filter(name => validAbv(draftFor(name).abv))
      .map(name => [name, cleanEntry(draftFor(name))]));

    // Neue Begriffe ohne deutschen Namen: bei aktiven Rezepten Pflicht (wie ABV), jeder Begriff genau einmal
    const newGerman = [
      ...[...ingredients, ...garnish].map(i => ['terms', i.ingredient]),
      ...(payload.glassware ? [['glassware', payload.glassware]] : []),
      ...[...ingredients, ...garnish].map(i => ['units', i.unit]),
    ].filter(([section, term]) => germanFor(german, section, term) === undefined)
      .filter(([section, term], i, all) => all.findIndex(([s, t]) => draftKey(s, t) === draftKey(section, term)) === i);
    if (!form.archived && !payload.instructionsDe) {
      setError('Please enter the German instructions.');
      return;
    }
    // Leer gelassen = deutscher Name ist der englische (z. B. "Gin", "Highball")
    const germanAdditions = {};
    newGerman.forEach(([section, term]) => {
      const de = (germanDrafts[draftKey(section, term)] || '').trim() || term;
      germanAdditions[section] = { ...germanAdditions[section], [term]: de };
    });

    const isUpdate = editingId !== null;
    try {
      setLoading(true);
      // Erst die deutschen Namen speichern – der Server lehnt aktive Rezepte ohne sie ab
      if (Object.keys(germanAdditions).length) {
        const merged = Object.fromEntries(['terms', 'glassware', 'units']
          .map(section => [section, { ...german[section], ...germanAdditions[section] }]));
        const deRes = await fetch(`${API_BASE}/api/dev/german-names`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(merged),
        });
        const deData = await deRes.json().catch(() => ({}));
        if (!deRes.ok) {
          setError(`Saving German names failed: ${deData.error || deRes.statusText}`);
          return;
        }
        setGerman(deData);
      }
      // Erst die Zutaten speichern – der Server lehnt Rezepte mit unbekannten Zutaten ab
      if (Object.keys(newEntries).length) {
        const ingRes = await fetch(`${API_BASE}/api/dev/ingredients`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...ingredientList, ...newEntries }),
        });
        const ingData = await ingRes.json().catch(() => ({}));
        if (!ingRes.ok) {
          setError(`Saving ingredients failed: ${ingData.error || ingRes.statusText}`);
          return;
        }
        setIngredientList(ingData);
      }
      const res = await fetch(`${API_BASE}/api/dev/recipes${isUpdate ? `/${editingId}` : ''}`, {
        method: isUpdate ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(`${isUpdate ? 'Update' : 'Save'} failed: ${data.error || res.statusText} (status ${res.status})`);
        return;
      }
      setSuccess(`Recipe ${isUpdate ? 'updated' : 'saved'} successfully (id ${data.id})`);
      setEditingId(null);
      setForm(emptyForm());
      setPending({});
      setGermanDrafts({});
      fetchRecipes();
    } catch (err) {
      setError(err.message || 'Error saving');
    } finally {
      setLoading(false);
    }
  };

  const saveIngredientList = async () => {
    resetMessages();
    const bad = Object.entries(ingredientList).find(([, e]) => !validAbv(e.abv));
    if (bad) { setError(`Please enter an ABV (0–100) for "${bad[0]}".`); return; }
    const body = Object.fromEntries(Object.entries(ingredientList).map(([name, e]) => [name, cleanEntry(e)]));
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/dev/ingredients`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(`Saving ingredients failed: ${data.error || res.statusText}`); return; }
      setIngredientList(data);
      const deRes = await fetch(`${API_BASE}/api/dev/german-names`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(german),
      });
      const deData = await deRes.json().catch(() => ({}));
      if (!deRes.ok) { setError(`Saving German names failed: ${deData.error || deRes.statusText}`); return; }
      setGerman(deData);
      setSuccess('Ingredients saved');
    } catch (err) {
      setError(err.message || 'Error saving ingredients');
    } finally {
      setLoading(false);
    }
  };

  // Ein Klick verschiebt zwischen Active/Inactive (inaktiv = "archived": true, bleibt in der Datei erhalten)
  const toggleActive = async (recipe) => {
    resetMessages();
    const { id, archived, ...rest } = recipe;
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/dev/recipes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(archived ? rest : { ...rest, archived: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(`${recipe.title}: ${data.error || res.statusText}`); return; }
      // Ist das Rezept gerade im Formular offen, dort mitziehen – sonst überschreibt "Update" den neuen Stand
      if (editingId === id) setForm(prev => ({ ...prev, archived: !archived }));
      setSuccess(`${recipe.title} ${archived ? 'activated' : 'deactivated'}`);
      fetchRecipes();
    } catch (err) {
      setError(err.message || 'Error saving');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete recipe?')) return;
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/dev/recipes/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      setSuccess('Recipe deleted');
      fetchRecipes();
    } catch (err) {
      setError(err.message || 'Error deleting');
    } finally {
      setLoading(false);
    }
  };

  const germanProps = { german, drafts: germanDrafts, setDrafts: setGermanDrafts };

  // Zeile für Zutaten und Garnitur; nur Zutaten brauchen einen Eintrag in ingredients.json
  const renderRow = (list, ing, i, options) => (
    <div className="ingredient-row" key={i}>
      <input placeholder="Amount" value={ing.amount} onChange={e => handleIngredientChange(list, i, 'amount', e.target.value)} />
      <Combobox className="small-select-wrapper" placeholder="Unit" value={ing.unit} options={unitOptions}
        onChange={value => handleIngredientChange(list, i, 'unit', value)} />
      <Combobox className="small-select-wrapper ingredient-name-wrapper" placeholder="Ingredient" value={ing.ingredient} options={options}
        onChange={value => handleIngredientChange(list, i, 'ingredient', value)} />
      {form[list].length > 1 && <button type="button" className="small" onClick={() => removeIngredient(list, i)}>Remove</button>}
      {ing.ingredient.trim() !== '' && <GermanNameField section="terms" term={ing.ingredient.trim()} {...germanProps} />}
      <GermanNameField section="units" term={(ing.unit || '').trim()} {...germanProps} />
      {list === 'ingredients' && ing.ingredient.trim() !== '' && (findIngredient(ing.ingredient, ingredientList)
        ? <span className="ingredient-hint">{describeEntry(findIngredient(ing.ingredient, ingredientList))}</span>
        : <div className="new-ingredient">
            <span>New ingredient – please check:</span>
            <IngredientFields entry={draftFor(ing.ingredient)} onChange={entry => setDraft(ing.ingredient, entry)} />
          </div>)}
    </div>
  );

  return (
    <section className="pageWrapper">
      <div className="fixed_width">
        <div className="edit-recipes">
          <h2>Developer: Edit Recipes (local)</h2>
          <div className="tabs">
            <button type="button" className={tab === 'recipes' ? 'active' : ''} onClick={() => setTab('recipes')}>Recipes</button>
            <button type="button" className={tab === 'ingredients' ? 'active' : ''} onClick={() => setTab('ingredients')}>Ingredients</button>
          </div>
          {tab === 'ingredients' ? (
            <div className="ingredient-table">
              <table>
                <thead><tr><th>Name</th><th>German name</th><th>ABV · spirit · flavors · filler</th><th>Recipes</th><th></th></tr></thead>
                <tbody>
                  {Object.entries(ingredientList)
                    .sort(([a], [b]) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
                    .map(([name, entry]) => {
                      const used = usageCount(name);
                      return (
                        <tr key={name}>
                          <td>{name}</td>
                          <td><input aria-label={`German name for ${name}`} value={germanFor(german, 'terms', name) ?? ''}
                            onChange={e => setGerman(prev => {
                              const key = Object.keys(prev.terms).find(k => normalizeName(k) === normalizeName(name)) ?? name;
                              return { ...prev, terms: { ...prev.terms, [key]: e.target.value } };
                            })} /></td>
                          <td><IngredientFields entry={entry} onChange={e => setIngredientList(prev => ({ ...prev, [name]: e }))} /></td>
                          <td>{used}</td>
                          <td>
                            <button type="button" className="small danger" disabled={used > 0}
                              title={used > 0 ? 'Used by recipes' : 'Delete entry'}
                              onClick={() => setIngredientList(({ [name]: _removed, ...rest }) => rest)}>Delete</button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
              <div className="actions">
                <button type="button" onClick={saveIngredientList} disabled={loading}>Save ingredients</button>
                <button type="button" onClick={fetchRecipes} disabled={loading}>Discard changes</button>
              </div>
              {error && <p className="error">{error}</p>}
              {success && <p className="success">{success}</p>}
            </div>
          ) : (
          <div className="container">
            <div className="left-column">
              <form className="recipe-form" onSubmit={handleSubmit} autoComplete="off">
                <div className="row">
                  <label>Name</label>
                  <input name="title" value={form.title} onChange={handleFormChange} />
                </div>
                <div className="row select-row">
                  <label>Glass</label>
                  <Combobox className="select-wrapper" name="glassware" value={form.glassware} options={glassOptions}
                    onChange={value => setForm(prev => ({ ...prev, glassware: value }))} />
                  {form.glassware.trim() !== '' && <GermanNameField section="glassware" term={form.glassware.trim()} {...germanProps} />}
                </div>
                <div className="row">
                  <label>Instructions</label>
                  <textarea name="instructions" value={form.instructions} onChange={handleFormChange} />
                </div>
                <div className="row">
                  <label>German instructions (keywords in UPPERCASE, e.g. SHAKEN, RÜHREN)</label>
                  <textarea name="instructionsDe" value={form.instructionsDe} onChange={handleFormChange} />
                </div>

                <div className="ingredients">
                  <label>Ingredients</label>
                  {form.ingredients.map((ing, i) => renderRow('ingredients', ing, i, ingredientOptions))}
                  <button type="button" onClick={() => addIngredient('ingredients')}>Add Ingredient</button>
                </div>

                <div className="ingredients">
                  <label>Garnish (recipe view only, not in overview/ABV/flavors)</label>
                  {form.garnish.map((ing, i) => renderRow('garnish', ing, i, garnishOptions))}
                  <button type="button" onClick={() => addIngredient('garnish')}>Add Garnish</button>
                </div>

                <div className="row flavor-row">
                  <label>Primary flavors (max {MAX_RECIPE_FLAVORS}, the most intense)</label>
                  <div>
                    {FLAVOR_TAGS.map(tag => {
                      const checked = form.flavors.includes(tag);
                      return (
                        <label key={tag} className="flavor-option">
                          <input type="checkbox" checked={checked}
                            disabled={!checked && form.flavors.length >= MAX_RECIPE_FLAVORS}
                            onChange={() => setForm(prev => ({
                              ...prev,
                              flavors: checked ? prev.flavors.filter(f => f !== tag) : [...prev.flavors, tag],
                            }))} /> {tag}
                        </label>
                      );
                    })}
                    <button type="button" className="small"
                      onClick={() => setForm(prev => ({ ...prev, flavors: suggestFlavors(prev) }))}>
                      Suggest from ingredients
                    </button>
                  </div>
                </div>

                <label className="archived-toggle">
                  <input type="checkbox" checked={!form.archived} onChange={e => setForm(prev => ({ ...prev, archived: !e.target.checked }))} />
                  {' '}Active (shown in bar menu and guide)
                </label>

                <div className="actions">
                  <button type="submit" disabled={loading}>{loading ? 'Saving...' : (editingId !== null ? 'Update Recipe' : 'Save Recipe')}</button>
                  {editingId !== null && <button type="button" onClick={handleCancelEdit}>Cancel</button>}
                </div>

                {error && <p className="error">{error}</p>}
                {success && <p className="success">{success}</p>}
              </form>
            </div>

            <div className="recipe-list">
              {[['Active', false], ['Inactive', true]].map(([heading, archived]) => {
                const list = recipes.filter(r => !!r.archived === archived);
                return (
                  <div key={heading}>
                    <h3>{heading} ({list.length})</h3>
                    {loading && <p>Loading…</p>}
                    <ul>
                      {list.map(r => (
                        <li key={r.id}>
                          <span>{r.title}{r.new && <em className="new-marker"> new</em>}</span>
                          <div className="icon-buttons">
                            <button className={archived ? 'small move activate' : 'small move deactivate'} disabled={loading} onClick={() => toggleActive(r)}
                              role="switch" aria-checked={!archived}
                              title={archived ? 'Activate' : 'Deactivate'} aria-label="Active">{archived ? '☐' : '☑'}</button>
                            <button className="small edit" onClick={() => handleEdit(r)}>Edit</button>
                            <button className="small edit" onClick={() => handleEdit(r, true)}>Copy</button>
                            <button className="small danger" onClick={() => handleDelete(r.id)}>Delete</button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default EditRecipes;
