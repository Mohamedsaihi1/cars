import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";

function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    close();
    navigate("/");
  }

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
          {user ? (
            <>
              <NavLink to="/my-cars" onClick={close}>Mes voitures</NavLink>
              <span className="nav-user">{user.name}</span>
              <button type="button" className="link-button" onClick={handleLogout}>Déconnexion</button>
              <NavLink to="/cars/new" className="nav-cta" onClick={close}>+ Ajouter une voiture</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={close}>Connexion</NavLink>
              <NavLink to="/register" className="nav-cta" onClick={close}>Créer un compte</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
