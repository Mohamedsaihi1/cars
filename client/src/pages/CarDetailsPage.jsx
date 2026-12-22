import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import Message from "../components/Message.jsx";
import { useAuth } from "../auth.jsx";
import { formatKm, formatPrice, ownImage, PLACEHOLDER, useCarPhotos } from "../utils/carImage.js";

function CarDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [car, setCar] = useState(null);
  const [error, setError] = useState("");
  const [active, setActive] = useState(null);
  const { photos } = useCarPhotos(car?.Brand?.name, car?.model);

  async function load() {
    setError("");
    try {
      const data = await api.get(`/api/cars/${id}`);
      setCar(data);
      setActive(null);
    } catch (err) {
      setError(err.message === "Car not found" ? "Cette voiture n'existe pas (ou a été supprimée)." : err.message);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleDelete() {
    if (!window.confirm(`Supprimer définitivement « ${car.Brand?.name ?? ""} ${car.model} » ?`)) return;
    try {
      await api.remove(`/api/cars/${car.id}`);
      navigate("/cars", { replace: true });
    } catch (err) {
      setError(err.message);
    }
  }

  if (error) {
    return (
      <div className="container page">
        <Message onRetry={load}>{error}</Message>
        <Link to="/cars" className="link-button">← Retour au catalogue</Link>
      </div>
    );
  }
  if (!car) return <div className="container page"><p className="empty">Chargement…</p></div>;

  // Gallery: the custom image (if any) followed by Wikipedia photos of the model.
  const gallery = [
    ...(car.imageUrl ? [{ src: ownImage(car), label: "Photo" }] : []),
    ...photos.slice(0, car.imageUrl ? 4 : 5).map((src, i) => ({ src, label: `Photo ${i + 1}` })),
  ];
  const shown = active || gallery[0]?.src || PLACEHOLDER;

  const specs = [
    ["Marque", car.Brand?.name],
    ["Modèle", car.model],
    ["Année", car.year],
    ["Kilométrage", formatKm(car.mileage)],
    ["Carburant", car.fuel],
    ["Boîte", car.transmission],
    ["Couleur", car.color],
    ["Pays de la marque", car.Brand?.country],
    ["Vendeur", car.owner?.name],
  ].filter(([, value]) => value);

  return (
    <div className="container page">
      <Link to="/cars" className="link-button back">← Retour au catalogue</Link>

      <div className="details">
        <div className="gallery">
          <div className="gallery-main">
            <img src={shown} alt={`${car.Brand?.name ?? ""} ${car.model}`} />
          </div>
          {gallery.length > 1 && <div className="gallery-thumbs">
            {gallery.map((img) => (
              <button
                type="button"
                key={img.src}
                className={img.src === shown ? "active" : ""}
                onClick={() => setActive(img.src)}
                title={img.label}
              >
                <img src={img.src} alt={img.label} />
              </button>
            ))}
          </div>}
        </div>

        <aside className="details-info">
          <p className="eyebrow">{car.Brand?.name ?? "Sans marque"}</p>
          <h1>{car.model} {car.year && <span className="muted-year">{car.year}</span>}</h1>
          <p className="details-price">{formatPrice(car.price)}</p>

          <dl className="spec-list">
            {specs.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>

          {user && user.id === car.userId && (
            <div className="details-actions">
              <Link to={`/cars/${car.id}/edit`} className="btn btn-primary">Modifier</Link>
              <button type="button" className="btn btn-danger" onClick={handleDelete}>Supprimer</button>
            </div>
          )}
        </aside>
      </div>

      <section className="description">
        <h2>Description</h2>
        <p>{car.description || "Aucune description pour cette voiture."}</p>
      </section>
    </div>
  );
}

export default CarDetailsPage;
