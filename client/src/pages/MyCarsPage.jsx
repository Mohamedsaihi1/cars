import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import CarCard from "../components/CarCard.jsx";
import Message from "../components/Message.jsx";

// The logged-in user's own cars (GET /api/cars/mine).
function MyCarsPage() {
  const { user } = useAuth();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      setCars(await api.get("/api/cars/mine"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <p className="eyebrow">MON ESPACE</p>
          <h1>Mes voitures</h1>
          <p className="muted">Bonjour {user.name} · {cars.length} voiture{cars.length > 1 ? "s" : ""} en vente</p>
        </div>
        <Link to="/cars/new" className="btn btn-primary">+ Ajouter</Link>
      </div>

      {error && <Message onRetry={load}>{error}</Message>}

      {loading ? (
        <p className="empty">Chargement…</p>
      ) : !error && cars.length === 0 ? (
        <div className="empty">
          <h3>Vous n'avez pas encore de voiture.</h3>
          <Link to="/cars/new" className="btn btn-primary">Ajouter ma première voiture</Link>
        </div>
      ) : (
        <div className="car-grid">
          {cars.map((car) => <CarCard key={car.id} car={car} />)}
        </div>
      )}
    </div>
  );
}

export default MyCarsPage;
