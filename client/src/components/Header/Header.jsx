import React, { useState, useEffect } from "react";
import { NavLink } from "react-router";
import './Header.scss';
import Logo from "../Logo/Logo";
import { useLocation } from "react-router";
import { MENU_LANGUAGES } from "../../menuLanguage/menuLanguage";
import { useMenuLanguage } from "../../menuLanguage/MenuLanguageContext";

// Sprachumschalter nur auf der Bar-Menu-Seite: der Rest der Seite ist (noch) nur deutsch
const LanguageSwitch = () => {
  const { menuLanguage, setMenuLanguage } = useMenuLanguage();
  return (
    <span className="languageSwitch" role="group" aria-label="Sprache / Language">
      {MENU_LANGUAGES.map(language => (
        <button
          key={language}
          type="button"
          className={language === menuLanguage ? "active" : ""}
          aria-pressed={language === menuLanguage}
          onClick={() => setMenuLanguage(language)}
        >
          {language.toUpperCase()}
        </button>
      ))}
    </span>
  );
};

function Header(darkHeader) {

  const location = useLocation();

  const [activeMobileNav, setActiveMobileNav] = useState(false)
  const [mobileNavActive, setMobileNavActive] = useState("")
  const [headerClasses, setHeaderClasses] = useState("")
  
  const toggleNav = event => {
    setActiveMobileNav(current => !current);
  };

  const locationHome = location.pathname === '/' ? "dark" : "";

  useEffect(() => {
    setMobileNavActive(activeMobileNav ? "activeNav" : "")
  }, [activeMobileNav]);

  useEffect(() => {
    setHeaderClasses(`${locationHome} ${mobileNavActive}`)
  }, [locationHome, mobileNavActive]);

  // The Service Station is a full-screen work surface for the operator
  if (location.pathname.startsWith('/service-station')) return null;

  return (
    <header className={headerClasses}>
      <div className="navWrap clearfix">
        <div className="navigation">
          <div className="logo">
            <NavLink to="/">
              <Logo />
            </NavLink>
          </div>
          <nav className="clearfix">
            <NavLink to="/gin-types/" onClick={toggleNav}>Gin Sorten</NavLink>
            <NavLink to="/how-to-taste/" onClick={toggleNav}>Gin Verkostung</NavLink>
            <NavLink to="/gins/" onClick={toggleNav}>Gin Empfehlungen</NavLink>
            <NavLink to="/bar-menu/" onClick={toggleNav}>Bar Menu</NavLink>
            {/* Show dev edit link only when running on localhost */}
            {(window.location && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) && (
              <NavLink to="/dev-edit-recipes/" onClick={toggleNav}>Edit Recipes</NavLink>
            )}
            <NavLink to="/imprint/" className={"imprint"} onClick={toggleNav}>Impressum</NavLink>
            {location.pathname.startsWith('/bar-menu') && <LanguageSwitch />}
          </nav>
          <div className="mobileNavWrap" onClick={toggleNav}>
            <div className="mobileNav">
              <span className="st"></span>
              <span className="nd"></span>
              <span className="rd"></span>
            </div>
          </div>
        </div>
      </div>
   </header>
  );
}

export default Header;