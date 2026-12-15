import React, { useEffect, useState } from 'react';
import './MyOrders.scss';
import { useMenuLanguage } from '../../menuLanguage/MenuLanguageContext';
import { uiText } from '../../menuLanguage/uiText';
import { fetchOrderStatus } from '../../ordering/client';
import { inDisplayOrder, keepOnly, readMyOrders } from '../../ordering/myOrders';
import { clockTime } from '../../ordering/board';
import { recipeById } from '../../ordering/rules';

const POLL_MS = 5000;
// Up to this width (phones) the list starts folded to save space
const PHONE = '(max-width: 680px)';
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
  const ready = orders.filter(order => order.status === 'done').length;

  return (
    // Same grid as the filter section below: fixed_width + padding_for_filter
    <section className="myOrders fixed_width">
      <details className="padding_for_filter" open={!window.matchMedia(PHONE).matches}>
        <summary>
          <h2>{text.myOrdersTitle} ({orders.length})</h2>
          {ready > 0 && <span className="myOrdersReady">{text.myOrdersReady(ready)}</span>}
        </summary>
        <ul>
          {orders.map(order => (
            <li key={order.id} className={`myOrder ${order.status}`}>
              <span className="myOrderTime">{clockTime(order.createdAt)}</span>
              <span className="myOrderDrinks">
                {order.tag && <span className="myOrderTag">{order.tag}</span>}
                <span className="myOrderItems">
                  {order.items.map(item => <span key={item.recipeId}>{item.quantity}× {titleOf(item.recipeId)}</span>)}
                </span>
              </span>
              <span className="myOrderStatus">{text.orderStatus[order.status]}</span>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
};

export default MyOrders;
