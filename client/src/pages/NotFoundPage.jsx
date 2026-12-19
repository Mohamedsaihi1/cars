import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <div className="container page not-found">
      <p className="big">404</p>
      <h1>Cette page a pris la route.</h1>
      <p className="muted">La page demandée n'existe pas.</p>
      <Link to="/" className="btn btn-primary">Retour à l'accueil</Link>
    </div>
  );
}

export default NotFoundPage;
