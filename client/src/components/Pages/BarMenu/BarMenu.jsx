import React, { useEffect, useState } from "react";
import './BarMenu.scss';
import MotionWrapper from "../../MotionWrapper";
import BgImgTextBannerAltStyle from "../../BgImgTextBannerAltStyle/BgImgTextBannerAltStyle";
import WebsiteData from '../../../data/website-data.json';
import BarMenuList from "../../BarMenuList/BarMenuList";
import { fetchBarState } from "../../../ordering/client";
import OrderCart from "../../OrderCart/OrderCart";
import MyOrders from "../../MyOrders/MyOrders";
import { rememberOrder } from "../../../ordering/myOrders";
import { MAX_QUANTITY } from "../../../ordering/rules";

const BAR_POLL_MS = 10000;

const BarMenu = () => {
	
	// Ordering is only offered while the operator has the bar open (ADR 0002)
	const [barOpen, setBarOpen] = useState(false);
	const [cart, setCart] = useState([]);
	const [placedCount, setPlacedCount] = useState(0);

	const addToCart = (recipeId) => setCart(current =>
		current.some(item => item.recipeId === recipeId)
			? current.map(item => item.recipeId === recipeId ? { ...item, quantity: Math.min(item.quantity + 1, MAX_QUANTITY) } : item)
			: [...current, { recipeId, quantity: 1 }]);

	useEffect(() => {
		window.scrollTo(0, 0)
	}, [])

	// The bar can open or close while a guest is on the page: poll it (ADR 0002)
	useEffect(() => {
		const check = () => fetchBarState().then(({ open }) => setBarOpen(open));
		check();
		const timer = setInterval(check, BAR_POLL_MS);
		return () => clearInterval(timer);
	}, [])

	const barMenu = WebsiteData.barMenu;

  return(
    <MotionWrapper>
		<section id="bar_menu" className='pageWrapper'>
			<BgImgTextBannerAltStyle
				dark={true} 
				right={false}
				imgOverlay={true}
				bgImage={barMenu.bgImage}>
				<h1>{barMenu.headline}</h1>
			</BgImgTextBannerAltStyle>

			{barOpen && <MyOrders version={placedCount} />}
			<BarMenuList onAddToOrder={barOpen ? addToCart : undefined} />
			<OrderCart barOpen={barOpen} cart={cart} setCart={setCart} onBarClosed={() => setBarOpen(false)}
				onPlaced={(order) => { rememberOrder(order); setPlacedCount(n => n + 1); }} />
		</section>
	</MotionWrapper>
  )
}

export default BarMenu;