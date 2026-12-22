import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import CarCard from "../components/CarCard.jsx";
import Message from "../components/Message.jsx";
import { useAuth } from "../auth.jsx";

function CarsPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const search = params.get("search") || "";
  const brandId = params.get("brandId") || "";
  const sort = params.get("sort") || "newest";

  const [cars, setCars] = useState([]);
  const [brands, setBrands] = useState([]);
  const [query, setQuery] = useState(search);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Changes one filter in the URL (so filters survive refresh and can be shared)
  function setFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }

  async function load() {
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams({ sort });
      if (search) qs.set("search", search);
      if (brandId) qs.set("brandId", brandId);
      const [carData, brandData] = await Promise.all([
        api.get(`/api/cars?${qs}`),
        api.get("/api/brands"),
      ]);
      setCars(carData);
      setBrands(brandData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    setQuery(search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, brandId, sort]);

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <p className="eyebrow">CATALOGUE</p>
          <h1>Toutes nos voitures</h1>
        </div>
        {user && <Link to="/cars/new" className="btn btn-primary">+ Ajouter</Link>}
      </div>

      <div className="filters">
        <form onSubmit={(e) => { e.preventDefault(); setFilter("search", query.trim()); }}>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un modèle, une marque…" />
          <button type="submit" className="btn">Rechercher</button>
        </form>
        <select value={brandId} onChange={(e) => setFilter("brandId", e.target.value)}>
          <option value="">Toutes les marques</option>
          {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <select value={sort} onChange={(e) => setFilter("sort", e.target.value === "newest" ? "" : e.target.value)}>
          <option value="newest">Plus récentes</option>
          <option value="price_asc">Prix croissant</option>
          <option value="price_desc">Prix décroissant</option>
          <option value="year_desc">Année (récente)</option>
        </select>
      </div>

      {(search || brandId) && (
        <p className="muted result-line">
          {cars.length} résultat{cars.length > 1 ? "s" : ""}
          {" · "}
          <button type="button" className="link-button" onClick={() => setParams({})}>Effacer les filtres</button>
        </p>
      )}

      {error && <Message onRetry={load}>{error}</Message>}

      {loading ? (
        <p className="empty">Chargement…</p>
      ) : !error && cars.length === 0 ? (
        <div className="empty">
          <h3>Aucune voiture trouvée.</h3>
          <p className="muted">Essayez une autre recherche ou ajoutez une voiture.</p>
        </div>
      ) : (
        <div className="car-grid">
          {cars.map((car) => <CarCard key={car.id} car={car} />)}
        </div>
      )}
    </div>
  );
}

export default CarsPage;
