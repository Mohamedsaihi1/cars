import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import CarCard from "../components/CarCard.jsx";
import Message from "../components/Message.jsx";
import { PLACEHOLDER, useCarPhotos } from "../utils/carImage.js";

function HomePage() {
  const navigate = useNavigate();
  const [latest, setLatest] = useState([]);
  const [total, setTotal] = useState(0);
  const [brands, setBrands] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const { photos: heroPhotos } = useCarPhotos("Mercedes-Benz", "C-Class");

  async function load() {
    setError("");
    try {
      const [carData, brandData] = await Promise.all([
        api.get("/api/cars"),
        api.get("/api/brands"),
      ]);
      setLatest(carData.slice(0, 6));
      setTotal(carData.length);
      setBrands(brandData);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    navigate(`/cars${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ""}`);
  }

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <p className="eyebrow">VOITURES D'OCCASION SÉLECTIONNÉES</p>
            <h1>Trouvez la voiture <span>qui vous ressemble.</span></h1>
            <p className="hero-sub">
              Parcourez notre catalogue, comparez les modèles et gérez votre stock en quelques clics.
            </p>
            <form className="hero-search" onSubmit={handleSearch}>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Marque, modèle… ex. Golf"
              />
              <button type="submit" className="btn btn-primary">Rechercher</button>
            </form>
            <div className="hero-stats">
              <div><b>{total}</b><span>voitures</span></div>
              <div><b>{brands.length}</b><span>marques</span></div>
              <div><b>100%</b><span>vérifiées</span></div>
            </div>
          </div>
          <div className="hero-image">
            <img src={heroPhotos[0] || PLACEHOLDER} alt="Mercedes-Benz Classe C" />
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <div>
            <p className="eyebrow">NOUVEAUTÉS</p>
            <h2>Derniers arrivages</h2>
          </div>
          <Link to="/cars" className="link-button">Tout le catalogue →</Link>
        </div>

        {error && <Message onRetry={load}>{error}</Message>}
        {!error && latest.length === 0 && (
          <div className="empty">
            <h3>Aucune voiture pour l'instant.</h3>
            <Link to="/cars/new" className="btn btn-primary">Ajouter la première</Link>
          </div>
        )}
        <div className="car-grid">
          {latest.map((car) => <CarCard key={car.id} car={car} />)}
        </div>
      </section>

      {brands.length > 0 && (
        <section className="container section">
          <div className="section-head">
            <div>
              <p className="eyebrow">MARQUES</p>
              <h2>Parcourir par marque</h2>
            </div>
          </div>
          <div className="brand-chips">
            {brands.map((brand) => (
              <Link key={brand.id} to={`/cars?brandId=${brand.id}`} className="brand-chip">
                <b>{brand.name}</b>
                <span>{brand.carCount} voiture{brand.carCount > 1 ? "s" : ""}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="container section features">
        <div><span>🔍</span><h3>Recherche simple</h3><p>Filtrez par marque, prix ou année.</p></div>
        <div><span>📸</span><h3>Photos automatiques</h3><p>Chaque voiture est présentée avec de vraies photos du modèle.</p></div>
        <div><span>⚙️</span><h3>Gestion complète</h3><p>Ajoutez, modifiez et supprimez vos annonces.</p></div>
      </section>
    </>
  );
}

export default HomePage;
