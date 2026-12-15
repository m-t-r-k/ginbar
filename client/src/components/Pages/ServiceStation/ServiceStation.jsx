import React, { useCallback, useEffect, useRef, useState } from "react";
import './ServiceStation.scss';
import { checkPin, deleteOrders, fetchBarState, fetchOrders, moveOrder, setBarOpen, storedPin, storePin } from "../../../ordering/client";
import { boardColumns, canMove, canStart, hasNewOrders, timeLabel } from "../../../ordering/board";
import { keepScreenOn, playNewOrderSound, unlockSound } from "../../../ordering/attention";
import { serviceText } from "../../../ordering/serviceText";
import { ORDER_STATUSES, recipeById } from "../../../ordering/rules";
import WipRecipes from "./WipRecipes";
import Logo from "../../Logo/Logo";
import PinGate from "./PinGate";

// Barkeeper View (GLOSSARY): operator page on the live site, PIN-protected, not linked anywhere
const POLL_MS = 4000;

const OrderCard = ({ order, text, actions, onDelete, onDragStart, onDragEnd }) => (
  <li className="orderCard" draggable onDragStart={onDragStart} onDragEnd={onDragEnd}>
    <div className="orderMeta">
      {/* The bar between clock and time since is set apart in white */}
      <span className="orderTime">{timeLabel(order.createdAt).split('|').map((part, i) => (
        <React.Fragment key={i}>{i > 0 && <span className="timeBar">|</span>}{part}</React.Fragment>
      ))}</span>
      {order.tag && <span className="orderTag"><span className="tagFor">{text.tagFor}</span> {order.tag}</span>}
    </div>
    {/* In Mixing the drinks are listed below the card with their recipes, so the card leaves them out */}
    {order.status !== 'wip' && (
      <ul className="orderDrinks">
        {order.items.map(item => (
          <li key={item.recipeId}><span className="quantity">{item.quantity}×</span> {recipeById(item.recipeId)?.title ?? text.unknownRecipe(item.recipeId)}</li>
        ))}
      </ul>
    )}
    <div className="orderActions">
      <button type="button" className="cancelOrder" title={text.deleteOrder} onClick={onDelete}>{text.cancelOrder}</button>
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
    // Closing deletes every order that is not done (server side), so ask first when there are any
    const unfinished = orders.filter(order => order.status !== 'done').length;
    if (barOpen && unfinished > 0 && !window.confirm(text.confirmCloseBar(unfinished))) return;
    try {
      const { open } = await setBarOpen(!barOpen, pin);
      setBarOpenState(open);
      if (!open) refresh();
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
      {/* Logo and title left, the bar state in the middle (the control that matters most), language right */}
      <div className="toolbar">
        <div className="brand">
          <Logo color="#F5F5F5" />
          <h1>{text.title}</h1>
        </div>
        <button type="button" role="switch" aria-checked={barOpen === true} disabled={barOpen === null}
          className={barOpen ? 'barToggle open' : 'barToggle'} onClick={toggleBar}>
          <span className="barLight" aria-hidden="true" />
          <span className="barToggleText">
            <strong>{barOpen ? text.barOpen : text.barClosed}</strong>
            <small>{barOpen ? text.barOpenHint : text.barClosedHint}</small>
          </span>
          <svg className="barGlass" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16l-8 9zM12 13v7M8 20h8M15 4l3-3" /></svg>
        </button>
        <LanguageSwitch language={language} onChange={setLanguage} />
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="board">
        {ORDER_STATUSES.map(status => (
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
      <div className="footerActions">
        <button type="button" className="deleteAll" disabled={orders.length === 0}
          onClick={() => remove({}, text.confirmDeleteAll)}>{text.deleteAll}</button>
      </div>
    </section>
  );
};

export default ServiceStation;
