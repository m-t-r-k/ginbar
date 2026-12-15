import React, { useEffect, useState } from "react";
import './BarMenu.scss';
import MotionWrapper from "../../MotionWrapper";
import BgImgTextBannerAltStyle from "../../BgImgTextBannerAltStyle/BgImgTextBannerAltStyle";
import WebsiteData from '../../../data/website-data.json';
import BarMenuList from "../../BarMenuList/BarMenuList";
import { fetchBarState } from "../../../ordering/client";

const BarMenu = () => {
	
	// Ordering is only offered while the operator has the bar open (ADR 0002)
	const [barOpen, setBarOpen] = useState(false);

	useEffect(() => {
		window.scrollTo(0, 0)
		fetchBarState().then(({ open }) => setBarOpen(open));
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

			<BarMenuList barOpen={barOpen} />
		</section>
	</MotionWrapper>
  )
}

export default BarMenu;