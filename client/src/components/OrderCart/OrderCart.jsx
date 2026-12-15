import React, { useEffect, useState } from 'react';
import './OrderCart.scss';
import RecipesData from '../../data/cocktail-recipes.json';
import { useMenuLanguage } from '../../menuLanguage/MenuLanguageContext';
import { uiText } from '../../menuLanguage/uiText';
import { placeOrder } from '../../ordering/client';

const titleOf = (recipeId) => RecipesData.find(recipe => recipe.id === recipeId)?.title ?? `#${recipeId}`;

// The cart (list of { recipeId, quantity }) lives in the Bar Menu page; this is its bar and form.
const OrderCart = ({ cart, setCart, onBarClosed, onPlaced }) => {
  const { menuLanguage } = useMenuLanguage();
  const text = uiText(menuLanguage);
  const [formOpen, setFormOpen] = useState(false);
  const [tag, setTag] = useState('');
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState(null);

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    if (count === 0) setFormOpen(false);
  }, [count]);

  const changeQuantity = (recipeId, delta) => setCart(current => current
    .map(item => item.recipeId === recipeId ? { ...item, quantity: item.quantity + delta } : item)
    .filter(item => item.quantity > 0));

  const send = async (event) => {
    event.preventDefault();
    setSending(true);
    try {
      const result = await placeOrder({ items: cart, tag, note });
      setCart([]);
      setFormOpen(false);
      if (result.closed) {
        setMessage(text.orderBarClosed);
        onBarClosed();
      } else {
        setTag('');
        setNote('');
        setMessage(text.orderSent);
        onPlaced(result.order);
      }
    } catch {
      setMessage(text.orderFailed);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {message && <div className="orderMessage" role="status">{message}</div>}

      {count > 0 && !formOpen && (
        <button type="button" className="orderBar" onClick={() => setFormOpen(true)}>
          <span>{text.orderBar(count)}</span>
          <span className="orderBarAction">{text.orderButton}</span>
        </button>
      )}

      {formOpen && (
        <div className="orderOverlay" onClick={() => setFormOpen(false)}>
          <form className="orderForm" onSubmit={send} onClick={event => event.stopPropagation()}>
            <div className="orderFormHeader">
              <h2>{text.orderTitle}</h2>
              <button type="button" className="orderClose" aria-label={text.orderClose} onClick={() => setFormOpen(false)}>×</button>
            </div>
            <ul className="orderItems">
              {cart.map(item => (
                <li key={item.recipeId}>
                  <span className="orderItemTitle">{titleOf(item.recipeId)}</span>
                  <span className="orderQuantity">
                    <button type="button" aria-label={text.orderDecrease} onClick={() => changeQuantity(item.recipeId, -1)}>−</button>
                    <span>{item.quantity}</span>
                    <button type="button" aria-label={text.orderIncrease} disabled={item.quantity >= 20} onClick={() => changeQuantity(item.recipeId, 1)}>+</button>
                  </span>
                </li>
              ))}
            </ul>
            <label>
              <span>{text.orderTag}</span>
              <input type="text" maxLength={40} value={tag} onChange={event => setTag(event.target.value)} />
            </label>
            <label>
              <span>{text.orderNote}</span>
              <input type="text" maxLength={200} placeholder={text.orderNotePlaceholder} value={note} onChange={event => setNote(event.target.value)} />
            </label>
            <button type="submit" className="orderSend" disabled={sending}>{text.orderSend}</button>
          </form>
        </div>
      )}
    </>
  );
};

export default OrderCart;
