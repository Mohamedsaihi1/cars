import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import CarForm from "../components/CarForm.jsx";
import Message from "../components/Message.jsx";

// Used for both /cars/new (create) and /cars/:id/edit (update).
function CarFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [brands, setBrands] = useState([]);
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [brandData, carData] = await Promise.all([
        api.get("/api/brands"),
        isEdit ? api.get(`/api/cars/${id}`) : null,
      ]);
      setBrands(brandData);
      setCar(carData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleSubmit(values) {
    setError("");
    try {
      const saved = isEdit
        ? await api.put(`/api/cars/${id}`, values)
        : await api.post("/api/cars", values);
      navigate(`/cars/${saved.id}`);
    } catch (err) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <div className="container page">
      <Link to={isEdit ? `/cars/${id}` : "/cars"} className="link-button back">← Retour</Link>
      <div className="page-head">
        <div>
          <p className="eyebrow">{isEdit ? "MODIFIER" : "NOUVELLE ANNONCE"}</p>
          <h1>{isEdit ? `Modifier ${car?.model ?? "la voiture"}` : "Ajouter une voiture"}</h1>
        </div>
      </div>

      {error && <Message>{error}</Message>}
      {brands.length === 0 && !loading && !error && (
        <Message type="info">
          Aucune marque pour l'instant. <Link to="/brands">Créez une marque</Link> pour l'associer à la voiture.
        </Message>
      )}

      {loading ? (
        <p className="empty">Chargement…</p>
      ) : (
        (!isEdit || car) && (
          <CarForm
            key={car?.id ?? "new"}
            initial={car}
            brands={brands}
            submitLabel={isEdit ? "Enregistrer les modifications" : "Publier la voiture"}
            onSubmit={handleSubmit}
            onUpload={api.upload}
            onCancel={() => navigate(-1)}
          />
        )
      )}
    </div>
  );
}

export default CarFormPage;
