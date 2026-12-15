import React, { useCallback, useEffect, useRef, useState } from "react";
import './ServiceStation.scss';
import { checkPin, deleteOrders, fetchBarState, fetchOrders, moveOrder, setBarOpen, storedPin, storePin } from "../../../ordering/client";
import { boardColumns, canMove, canStart, hasNewOrders, timeLabel } from "../../../ordering/board";
import { keepScreenOn, playNewOrderSound, unlockSound } from "../../../ordering/attention";
import { serviceText } from "../../../ordering/serviceText";
import RecipesData from "../../../data/cocktail-recipes.json";
import WipRecipes from "./WipRecipes";

// Barkeeper View (GLOSSARY): operator page on the live site, PIN-protected, not linked anywhere
const POLL_MS = 4000;
const recipeById = (recipeId) => RecipesData.find(recipe => recipe.id === recipeId);

const PinGate = ({ text, onUnlock }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      if (await checkPin(pin)) {
        storePin(pin);
        onUnlock(pin);
      } else {
        setError(text.wrongPin);
      }
    } catch {
      setError(text.unreachable);
    }
  };

  return (
    <form className="pinGate" onSubmit={submit}>
      <h1>{text.title}</h1>
      <input
        type="password"
        inputMode="numeric"
        autoComplete="current-password"
        maxLength={4}
        placeholder="PIN"
        aria-label="PIN"
        value={pin}
        onChange={event => setPin(event.target.value.replace(/\D/g, ''))}
        autoFocus
      />
      <button type="submit" disabled={pin.length !== 4}>{text.unlock}</button>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
};

const OrderCard = ({ order, text, actions, onDelete, onDragStart, onDragEnd }) => (
  <li className="orderCard" draggable onDragStart={onDragStart} onDragEnd={onDragEnd}>
    <div className="orderMeta">
      <span className="orderTag">{order.tag}</span>
      <span className="orderTime">{timeLabel(order.createdAt)}</span>
      <button type="button" className="deleteOrder" aria-label={text.deleteOrder} title={text.deleteOrder} onClick={onDelete}>×</button>
    </div>
    <ul className="orderDrinks">
      {order.items.map(item => (
        <li key={item.recipeId}>{item.quantity}× {recipeById(item.recipeId)?.title ?? text.unknownRecipe(item.recipeId)}</li>
      ))}
    </ul>
    {order.note && <div className="orderNote">{order.note}</div>}
    <div className="orderActions">
      {actions.map(action => (
        <button key={action.label} type="button" className={action.primary ? 'primary' : ''} disabled={action.disabled} onClick={action.onClick}>
          {action.label}
        </button>
      ))}
    </div>
  </li>
);

// The Barkeeper View has its own language, English by default (stored apart from the Menu Language)
const LANGUAGE_KEY = 'serviceLanguage';
const storedLanguage = () => {
  try { return window.localStorage.getItem(LANGUAGE_KEY) === 'de' ? 'de' : 'en'; } catch { return 'en'; }
};

const LanguageSwitch = ({ language, onChange }) => (
  <span className="serviceLanguage" role="group" aria-label="Language / Sprache">
    {['de', 'en'].map(option => (
      <button key={option} type="button" className={option === language ? 'active' : ''}
        aria-pressed={option === language} onClick={() => onChange(option)}>{option.toUpperCase()}</button>
    ))}
  </span>
);

const ServiceStation = () => {
  const [language, setLanguageState] = useState(storedLanguage);
  const text = serviceText(language);
  const setLanguage = (next) => {
    setLanguageState(next);
    try { window.localStorage.setItem(LANGUAGE_KEY, next); } catch { /* private mode */ }
  };
  const seenIds = useRef(null);
  const [pin, setPin] = useState(storedPin);
  const [unlocked, setUnlocked] = useState(false);
  const [barOpen, setBarOpenState] = useState(null);
  const [error, setError] = useState('');
  const [orders, setOrders] = useState([]);
  const [dragging, setDragging] = useState(null);

  const lock = useCallback(() => { storePin(''); setPin(''); setUnlocked(false); }, []);

  // A stored PIN may be outdated (PIN changed in Netlify): check it once before trusting it
  useEffect(() => {
    if (!pin || unlocked) return;
    checkPin(pin)
      .then(ok => (ok ? setUnlocked(true) : lock()))
      .catch(() => setError(text.unreachable));
  }, [pin, unlocked, lock, text.unreachable]);

  useEffect(() => {
    if (unlocked) fetchBarState().then(({ open }) => setBarOpenState(open));
  }, [unlocked]);

  const refresh = useCallback(() => fetchOrders(pin)
    .then(list => {
      if (hasNewOrders(seenIds.current, list)) playNewOrderSound();
      seenIds.current = list.map(order => order.id);
      setOrders(list);
    })
    .catch(e => { if (e.message === 'unauthorized') lock(); }), [pin, lock]);

  // Polling instead of push (ADR 0002); also keeps the "+x min" labels current
  useEffect(() => {
    if (!unlocked) return undefined;
    refresh();
    const timer = setInterval(refresh, POLL_MS);
    return () => clearInterval(timer);
  }, [unlocked, refresh]);

  const toggleBar = async () => {
    setError('');
    try {
      const { open } = await setBarOpen(!barOpen, pin);
      setBarOpenState(open);
    } catch (e) {
      if (e.message === 'unauthorized') lock();
      else setError(text.barToggleFailed);
    }
  };

  const move = async (order, to) => {
    setError('');
    try {
      const result = await moveOrder(order.id, order.status, to, pin);
      if (result.error) setError(text.moveErrors[result.error] ?? text.moveErrors.failed);
    } catch (e) {
      if (e.message === 'unauthorized') return lock();
      setError(text.moveErrors.failed);
    }
    return refresh();
  };

  // Every delete asks first (native confirm dialog)
  const remove = async (target, question) => {
    if (!window.confirm(question)) return;
    setError('');
    try {
      await deleteOrders(target, pin);
    } catch (e) {
      if (e.message === 'unauthorized') return lock();
      setError(text.deleteFailed);
    }
    return refresh();
  };

  useEffect(() => (unlocked ? keepScreenOn() : undefined), [unlocked]);

  if (!unlocked) {
    return (
      <section id="service_station" onPointerDown={unlockSound} onKeyDown={unlockSound}>
        <PinGate text={text} onUnlock={(p) => { setPin(p); setUnlocked(true); }} />
        {error && <p className="error" role="alert">{error}</p>}
      </section>
    );
  }

  const columns = boardColumns(orders);
  const startAllowed = canStart(orders);
  const actionsFor = {
    pending: (order) => [{ label: text.start, primary: true, disabled: !startAllowed, onClick: () => move(order, 'wip') }],
    wip: (order) => [
      { label: text.back, onClick: () => move(order, 'pending') },
      { label: text.finish, primary: true, onClick: () => move(order, 'done') },
    ],
    done: (order) => [{ label: text.back, disabled: !startAllowed, onClick: () => move(order, 'wip') }],
  };

  return (
    <section id="service_station" onPointerDown={unlockSound} onKeyDown={unlockSound}>
      <div className="toolbar">
        <h1>{text.title}</h1>
        <LanguageSwitch language={language} onChange={setLanguage} />
        <label className={barOpen ? "barSwitch open" : "barSwitch"}>
          <input type="checkbox" checked={barOpen === true} disabled={barOpen === null} onChange={toggleBar} />
          <span>{barOpen ? text.barOpen : text.barClosed}</span>
        </label>
        <button type="button" className="deleteAll" disabled={orders.length === 0}
          onClick={() => remove({}, text.confirmDeleteAll)}>{text.deleteAll}</button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="board">
        {['pending', 'wip', 'done'].map(status => (
          <div
            key={status}
            className={`column ${status}${dragging ? (canMove(dragging, status, orders) ? ' dropTarget' : ' noDrop') : ''}`}
            // Drag and drop does exactly what the buttons do; refused drops never reach the server
            onDragOver={event => { if (dragging && canMove(dragging, status, orders)) event.preventDefault(); }}
            onDrop={event => {
              event.preventDefault();
              const order = dragging;
              setDragging(null);
              if (order && canMove(order, status, orders)) move(order, status);
            }}
          >
            <div className="columnHeader">
              <h2>{text.columns[status]} <span className="count">{columns[status].length}</span></h2>
              {columns[status].length > 0 && (
                <button type="button" className="clearColumn"
                  onClick={() => remove({ status }, text.confirmClearColumn(text.columns[status]))}>{text.clearColumn}</button>
              )}
            </div>
            <ul className="orderList">
              {columns[status].map(order => (
                <OrderCard key={order.id} order={order} text={text} actions={actionsFor[status](order)}
                  onDragStart={event => { event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', order.id); setDragging(order); }}
                  onDragEnd={() => setDragging(null)}
                  onDelete={() => remove({ id: order.id }, text.confirmDeleteOrder)} />
              ))}
            </ul>
            {status === 'wip' && (columns.wip[0]
              ? <WipRecipes key={columns.wip[0].id} order={columns.wip[0]} language={language} text={text} />
              : <p className="emptyWip">{text.nothingInWip}</p>)}
          </div>
        ))}
      </div>
    </section>
  );
};

export default ServiceStation;
