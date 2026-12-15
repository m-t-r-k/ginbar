import React from "react";
import { Link } from "react-router";
import './Footer.scss';
import { useLocation } from "react-router";
  
function Footer() {

    const location = useLocation();

    if (location.pathname.startsWith('/service-station')) return null;

    return (
        <footer className="full-width">
            <section className={location.pathname === '/' ? "footer-home" : ""}>
                <Link to={`/imprint`}>Impressum</Link>
            </section>                
        </footer>
    );
}

export default Footer;