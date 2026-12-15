import React, { useEffect, useState } from 'react';
import './MyOrders.scss';
import RecipesData from '../../data/cocktail-recipes.json';
import { useMenuLanguage } from '../../menuLanguage/MenuLanguageContext';
import { uiText } from '../../menuLanguage/uiText';
import { fetchOrderStatus } from '../../ordering/client';
import { keepOnly, readMyOrders } from '../../ordering/myOrders';
import { timeLabel } from '../../ordering/board';

const POLL_MS = 5000;
const STEPS = ['pending', 'wip', 'done'];
const titleOf = (recipeId) => RecipesData.find(recipe => recipe.id === recipeId)?.title ?? `#${recipeId}`;

// Order Status of the orders sent from this device (last 12 hours). On trial (spec: ordering).
// `version` changes whenever this device places an order.
const MyOrders = ({ version }) => {
  const { menuLanguage } = useMenuLanguage();
  const text = uiText(menuLanguage);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    let timer;
    let stopped = false;
    const poll = async () => {
      const ids = readMyOrders().map(entry => entry.id);
      try {
        const found = (await fetchOrderStatus(ids)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        if (stopped) return;
        keepOnly(found.map(order => order.id));
        setOrders(found);
        // Poll only while something is still on its way
        if (found.some(order => order.status !== 'done')) timer = setTimeout(poll, POLL_MS);
      } catch {
        if (!stopped) timer = setTimeout(poll, POLL_MS);
      }
    };
    poll();
    return () => { stopped = true; clearTimeout(timer); };
  }, [version]);

  if (orders.length === 0) return null;

  return (
    <section className="myOrders fixed_width">
      <h2>{text.myOrdersTitle}</h2>
      <ul>
        {orders.map(order => (
          <li key={order.id} className={`myOrder ${order.status}`}>
            <div className="myOrderHead">
              <span>{order.tag ? `${order.tag} · ` : ''}{timeLabel(order.createdAt).split(' · ')[0]}</span>
              <span className="myOrderStatus">{text.orderStatus[order.status]}</span>
            </div>
            <div className="myOrderDrinks">
              {order.items.map(item => `${item.quantity}× ${titleOf(item.recipeId)}`).join(', ')}
            </div>
            <ol className="myOrderSteps" aria-hidden="true">
              {STEPS.map((step, i) => <li key={step} className={i <= STEPS.indexOf(order.status) ? 'reached' : ''} />)}
            </ol>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default MyOrders;
