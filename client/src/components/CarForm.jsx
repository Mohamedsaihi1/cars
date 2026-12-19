import { useState } from "react";
import { ownImage, PLACEHOLDER, useCarPhotos } from "../utils/carImage.js";

const empty = {
  model: "", brandId: "", year: "", price: "", color: "", fuel: "",
  transmission: "", mileage: "", description: "", imageUrl: "",
};

// Displays the car form. The page passes the requests in as props (onSubmit, onUpload).
function CarForm({ initial, brands, submitLabel, onSubmit, onUpload, onCancel }) {
  const [form, setForm] = useState(() => {
    if (!initial) return empty;
    const values = { ...empty };
    for (const key of Object.keys(empty)) values[key] = initial[key] ?? "";
    return values;
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const set = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const brandName = brands.find((b) => String(b.id) === String(form.brandId))?.name;
  const { photos, loading } = useCarPhotos(form.imageUrl ? "" : brandName, form.imageUrl ? "" : form.model);
  const preview = ownImage(form) || photos[0] || PLACEHOLDER;

  async function handleFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const url = await onUpload(file);
      setForm((current) => ({ ...current, imageUrl: url }));
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.model.trim()) return;
    setSaving(true);
    await onSubmit({
      ...form,
      model: form.model.trim(),
      brandId: form.brandId ? Number(form.brandId) : null,
      year: form.year ? Number(form.year) : null,
      price: form.price ? Number(form.price) : null,
      mileage: form.mileage ? Number(form.mileage) : null,
    });
    setSaving(false);
  }

  return (
    <form className="car-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="form-fields">
          <fieldset>
            <legend>Identité</legend>
            <div className="field-row">
              <label>
                Marque
                <select value={form.brandId} onChange={set("brandId")}>
                  <option value="">— Choisir —</option>
                  {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </label>
              <label>
                Modèle *
                <input value={form.model} onChange={set("model")} placeholder="ex. Golf" maxLength={255} required />
              </label>
            </div>
            <div className="field-row three">
              <label>
                Année
                <input type="number" min="1950" max="2100" value={form.year} onChange={set("year")} placeholder="2022" />
              </label>
              <label>
                Couleur
                <input value={form.color} onChange={set("color")} placeholder="Noir" maxLength={50} />
              </label>
              <label>
                Prix (DT)
                <input type="number" min="0" step="100" value={form.price} onChange={set("price")} placeholder="85000" />
              </label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Caractéristiques</legend>
            <div className="field-row three">
              <label>
                Carburant
                <select value={form.fuel} onChange={set("fuel")}>
                  <option value="">—</option>
                  <option>Essence</option>
                  <option>Diesel</option>
                  <option>Hybride</option>
                  <option>Électrique</option>
                </select>
              </label>
              <label>
                Boîte
                <select value={form.transmission} onChange={set("transmission")}>
                  <option value="">—</option>
                  <option>Manuelle</option>
                  <option>Automatique</option>
                </select>
              </label>
              <label>
                Kilométrage
                <input type="number" min="0" step="500" value={form.mileage} onChange={set("mileage")} placeholder="35000" />
              </label>
            </div>
            <label>
              Description
              <textarea
                rows={5}
                value={form.description}
                onChange={set("description")}
                placeholder="État, options, historique d'entretien…"
              />
            </label>
          </fieldset>
        </div>

        <fieldset className="image-panel">
          <legend>Image</legend>
          <div className="image-preview">
            <img src={preview} alt="Aperçu" />
          </div>
          <p className="hint">
            {form.imageUrl
              ? "Image personnalisée."
              : !form.model ? "Entrez la marque et le modèle : une photo est trouvée automatiquement."
              : loading ? "Recherche d'une photo…"
              : photos[0] ? "Photo automatique (Wikipedia) selon la marque et le modèle."
              : "Aucune photo trouvée : ajoutez une URL ou une image."}
          </p>
          <label>
            URL d'image (optionnel)
            <input value={form.imageUrl} onChange={set("imageUrl")} placeholder="https://…" maxLength={1000} />
          </label>
          <label className="file-button">
            {uploading ? "Envoi…" : "📷 Importer une photo"}
            <input type="file" accept="image/*" onChange={handleFile} disabled={uploading} hidden />
          </label>
          {uploadError && <p className="field-error">{uploadError}</p>}
          {form.imageUrl && (
            <button type="button" className="link-button" onClick={() => setForm({ ...form, imageUrl: "" })}>
              Revenir à l'image automatique
            </button>
          )}
        </fieldset>
      </div>

      <div className="form-actions">
        {onCancel && <button type="button" className="btn btn-ghost" onClick={onCancel}>Annuler</button>}
        <button type="submit" className="btn btn-primary" disabled={saving || uploading || !form.model.trim()}>
          {saving ? "Enregistrement…" : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default CarForm;
