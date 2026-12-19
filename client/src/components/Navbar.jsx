import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={close}>
          <span className="brand-mark">G</span>
          <span>Garage<b>.tn</b></span>
        </Link>

        <button type="button" className="menu-toggle" aria-label="Menu" onClick={() => setOpen(!open)}>
          ☰
        </button>

        <nav className={`nav-links ${open ? "open" : ""}`}>
          <NavLink to="/" end onClick={close}>Accueil</NavLink>
          <NavLink to="/cars" onClick={close}>Catalogue</NavLink>
          <NavLink to="/brands" onClick={close}>Marques</NavLink>
          <NavLink to="/contact" onClick={close}>Contact</NavLink>
          <NavLink to="/api" onClick={close}>API</NavLink>
          <NavLink to="/cars/new" className="nav-cta" onClick={close}>+ Ajouter une voiture</NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
