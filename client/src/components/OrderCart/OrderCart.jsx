import React, { useEffect, useState } from 'react';
import './OrderCart.scss';
import { useMenuLanguage } from '../../menuLanguage/MenuLanguageContext';
import { uiText } from '../../menuLanguage/uiText';
import { placeOrder } from '../../ordering/client';
import { MAX_QUANTITY, MAX_TAG, recipeById } from '../../ordering/rules';

const titleOf = (recipeId) => recipeById(recipeId)?.title ?? `#${recipeId}`;

// The cart (list of { recipeId, quantity }) lives in the Bar Menu page; this is its order panel.
// Stays mounted when the bar closes, so the "bar is closed" message can still be shown.
const OrderCart = ({ barOpen, cart, setCart, onBarClosed, onPlaced }) => {
  const { menuLanguage } = useMenuLanguage();
  const text = uiText(menuLanguage);
  const [tag, setTag] = useState('');
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState(null);

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  // The bar closed while drinks were in the cart: drop them and say why
  useEffect(() => {
    if (barOpen || cart.length === 0) return;
    setCart([]);
    setMessage(text.orderBarClosed);
  }, [barOpen, cart.length, setCart, text.orderBarClosed]);

  const changeQuantity = (recipeId, delta) => setCart(current => current
    .map(item => item.recipeId === recipeId ? { ...item, quantity: item.quantity + delta } : item)
    .filter(item => item.quantity > 0));

  const send = async (event) => {
    event.preventDefault();
    setSending(true);
    try {
      const result = await placeOrder({ items: cart, tag });
      setCart([]);
      if (result.closed) {
        setMessage(text.orderBarClosed);
        onBarClosed();
      } else {
        setTag('');
        setMessage(text.orderSent);
        onPlaced(result.order);
      }
    } catch {
      setMessage(text.orderFailed);
    } finally {
      setSending(false);
    }
  };

  const showPanel = barOpen && count > 0;
  if (!showPanel && !message) return null;

  // Docked at the bottom of the Bar Menu (sticky, so it stops above the footer); always open while it holds drinks
  return (
    <div className="orderPanel">
      {message && <div className="orderMessage" role="status">{message}</div>}
      {showPanel && (
        <form className="orderForm" onSubmit={send}>
          <h2>{text.orderTitle}</h2>
          <ul className="orderItems">
            {cart.map(item => (
              <li key={item.recipeId}>
                <span className="orderItemTitle">{titleOf(item.recipeId)}</span>
                <span className="orderQuantity">
                  <button type="button" aria-label={text.orderDecrease} onClick={() => changeQuantity(item.recipeId, -1)}>−</button>
                  <span>{item.quantity}</span>
                  <button type="button" aria-label={text.orderIncrease} disabled={item.quantity >= MAX_QUANTITY} onClick={() => changeQuantity(item.recipeId, 1)}>+</button>
                </span>
              </li>
            ))}
          </ul>
          <div className="orderSendRow">
            <input type="text" maxLength={MAX_TAG} placeholder={text.orderTag} aria-label={text.orderTag} value={tag} onChange={event => setTag(event.target.value)} />
            <button type="submit" className="orderSend" disabled={sending}>{text.orderSend}</button>
          </div>
        </form>
      )}
    </div>
  );
};

export default OrderCart;
