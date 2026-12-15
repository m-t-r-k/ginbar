import React, { useEffect, useState } from 'react';
import './MyOrders.scss';
import { useMenuLanguage } from '../../menuLanguage/MenuLanguageContext';
import { uiText } from '../../menuLanguage/uiText';
import { fetchOrderStatus } from '../../ordering/client';
import { inDisplayOrder, keepOnly, readMyOrders } from '../../ordering/myOrders';
import { clockTime } from '../../ordering/board';
import { recipeById } from '../../ordering/rules';

const POLL_MS = 5000;
const titleOf = (recipeId) => recipeById(recipeId)?.title ?? `#${recipeId}`;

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
        const found = inDisplayOrder(await fetchOrderStatus(ids));
        if (stopped) return;
        keepOnly(found.map(order => order.id));
        setOrders(found);
        // Poll while anything is listed, so deleted orders vanish and an undone Done shows up again
        if (found.length > 0) timer = setTimeout(poll, POLL_MS);
      } catch {
        if (!stopped) timer = setTimeout(poll, POLL_MS);
      }
    };
    poll();
    return () => { stopped = true; clearTimeout(timer); };
  }, [version]);

  if (orders.length === 0) return null;

  return (
    // Same grid as the filter section below: fixed_width + padding_for_filter
    <section className="myOrders fixed_width">
      <div className="padding_for_filter">
        <h2>{text.myOrdersTitle}</h2>
        <ul>
          {orders.map(order => (
            <li key={order.id} className={`myOrder ${order.status}`}>
              <span className="myOrderTime">{clockTime(order.createdAt)}</span>
              <span className="myOrderDrinks">
                {order.tag && <span className="myOrderTag">{order.tag}</span>}
                {order.items.map(item => `${item.quantity}× ${titleOf(item.recipeId)}`).join(', ')}
              </span>
              <span className="myOrderStatus">{text.orderStatus[order.status]}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default MyOrders;
