import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <p className="footer-logo">Garage<b>.tn</b></p>
          <p className="muted">Voitures d'occasion sélectionnées. React · Express · Sequelize · MySQL.</p>
        </div>
        <nav className="footer-links">
          <Link to="/cars">Catalogue</Link>
          <Link to="/brands">Marques</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/api">API</Link>
          <Link to="/cars/new">Ajouter une voiture</Link>
        </nav>
      </div>
      <p className="container footer-note">
        Photos : Wikipedia / Wikimedia Commons · © {new Date().getFullYear()} Garage.tn
      </p>
    </footer>
  );
}

export default Footer;
