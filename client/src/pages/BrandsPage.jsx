import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import Message from "../components/Message.jsx";
import { isAdmin, useAuth } from "../auth.jsx";

function BrandsPage() {
  const { user } = useAuth();
  const admin = isAdmin(user);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [editingId, setEditingId] = useState(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      setBrands(await api.get("/api/brands"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function resetForm() {
    setName("");
    setCountry("");
    setEditingId(null);
  }

  // CREATE or UPDATE a brand
  async function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) return;
    setError("");
    setNotice("");
    try {
      if (editingId) {
        await api.put(`/api/brands/${editingId}`, { name, country });
        setNotice("Marque modifiée.");
      } else {
        await api.post("/api/brands", { name, country });
        setNotice(`Marque « ${name.trim()} » ajoutée.`);
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(brand) {
    setEditingId(brand.id);
    setName(brand.name);
    setCountry(brand.country ?? "");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // DELETE a brand
  async function handleDelete(brand) {
    const extra = brand.carCount > 0 ? ` Ses ${brand.carCount} voiture(s) seront conservées sans marque.` : "";
    if (!window.confirm(`Supprimer la marque « ${brand.name} » ?${extra}`)) return;
    setError("");
    setNotice("");
    try {
      await api.remove(`/api/brands/${brand.id}`);
      if (editingId === brand.id) resetForm();
      setNotice("Marque supprimée.");
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <p className="eyebrow">MARQUES</p>
          <h1>{admin ? "Gérer les marques" : "Les marques"}</h1>
        </div>
      </div>

      {admin && <form className="brand-form" onSubmit={handleSubmit}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom de la marque (ex. Renault)" maxLength={255} required />
        <input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Pays (optionnel)" maxLength={100} />
        <button type="submit" className="btn btn-primary" disabled={!name.trim()}>
          {editingId ? "Enregistrer" : "+ Ajouter la marque"}
        </button>
        {editingId && <button type="button" className="btn btn-ghost" onClick={resetForm}>Annuler</button>}
      </form>}

      {error && <Message onRetry={load}>{error}</Message>}
      {notice && <Message type="success">{notice}</Message>}

      {loading ? (
        <p className="empty">Chargement…</p>
      ) : brands.length === 0 ? (
        <div className="empty"><h3>Aucune marque.</h3><p className="muted">{admin ? "Ajoutez la première avec le formulaire." : "Bientôt disponibles."}</p></div>
      ) : (
        <div className="brand-grid">
          {brands.map((brand) => (
            <article key={brand.id} className={`brand-card ${editingId === brand.id ? "is-editing" : ""}`}>
              <span className="brand-monogram" aria-hidden="true">{brand.name.charAt(0)}</span>
              <div className="brand-card-body">
                <h3>{brand.name}</h3>
                <p className="muted">{brand.country || "Pays non renseigné"}</p>
                <Link to={`/cars?brandId=${brand.id}`} className="brand-count">
                  {brand.carCount} voiture{brand.carCount > 1 ? "s" : ""} →
                </Link>
              </div>
              {admin && (
                <div className="brand-card-actions">
                  <button type="button" className="link-button" onClick={() => startEdit(brand)}>Modifier</button>
                  <button type="button" className="link-button danger" onClick={() => handleDelete(brand)}>Supprimer</button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default BrandsPage;
