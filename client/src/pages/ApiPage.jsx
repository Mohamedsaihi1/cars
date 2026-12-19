import { useState } from "react";
import { API_URL } from "../api.js";
import { PLACEHOLDER, useCarPhotos } from "../utils/carImage.js";

// Every endpoint of the server, with an example body for POST / PUT.
const ENDPOINTS = [
  { group: "Voitures", method: "GET", path: "/api/cars", desc: "Toutes les voitures, avec leur marque. Filtres : ?search=golf&brandId=2&sort=price_asc&limit=3" },
  { group: "Voitures", method: "GET", path: "/api/cars/:id", desc: "Une voiture par son id." },
  { group: "Voitures", method: "POST", path: "/api/cars", desc: "Créer une voiture (model obligatoire).",
    body: { model: "Golf 8", year: 2021, price: 78000, color: "Gris", fuel: "Essence", transmission: "Manuelle", mileage: 42000, brandId: 1 } },
  { group: "Voitures", method: "PUT", path: "/api/cars/:id", desc: "Modifier une voiture.",
    body: { model: "Golf 8 GTI", year: 2022, price: 95000 } },
  { group: "Voitures", method: "DELETE", path: "/api/cars/:id", desc: "Supprimer une voiture." },
  { group: "Marques", method: "GET", path: "/api/brands", desc: "Toutes les marques, avec carCount." },
  { group: "Marques", method: "GET", path: "/api/brands/:id", desc: "Une marque avec ses voitures." },
  { group: "Marques", method: "POST", path: "/api/brands", desc: "Créer une marque (name obligatoire).", body: { name: "Peugeot", country: "France" } },
  { group: "Marques", method: "PUT", path: "/api/brands/:id", desc: "Modifier une marque.", body: { name: "Peugeot", country: "France" } },
  { group: "Marques", method: "DELETE", path: "/api/brands/:id", desc: "Supprimer une marque (ses voitures sont gardées, sans marque)." },
  { group: "Contact", method: "GET", path: "/api/contacts", desc: "Tous les messages du formulaire de contact." },
  { group: "Contact", method: "POST", path: "/api/contacts", desc: "Envoyer un message (name, email, message obligatoires).",
    body: { name: "Sami", email: "sami@exemple.com", phone: "+216 20 000 000", subject: "Essai", message: "Bonjour, la Golf est-elle disponible ?" } },
  { group: "Contact", method: "DELETE", path: "/api/contacts/:id", desc: "Supprimer un message." },
  { group: "Images", method: "POST", path: "/api/upload", desc: "Envoyer une image (multipart, champ « image », 5 Mo max). Renvoie { url }.", file: true },
];

function EndpointCard({ endpoint }) {
  const [open, setOpen] = useState(false);
  const [id, setId] = useState("1");
  const [query, setQuery] = useState("");
  const [body, setBody] = useState(endpoint.body ? JSON.stringify(endpoint.body, null, 2) : "");
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const hasId = endpoint.path.includes(":id");
  const url = `${API_URL}${endpoint.path.replace(":id", encodeURIComponent(id || ":id"))}${query ? `?${query.replace(/^\?/, "")}` : ""}`;

  async function send() {
    if (endpoint.method === "DELETE" && !window.confirm(`Supprimer l'élément ${id} ?`)) return;
    setLoading(true);
    setResult(null);
    const started = performance.now();
    try {
      const options = { method: endpoint.method };
      if (endpoint.file) {
        if (!file) throw new Error("Choisissez une image.");
        const data = new FormData();
        data.append("image", file);
        options.body = data;
      } else if (endpoint.body) {
        JSON.parse(body); // throws on invalid JSON before sending
        options.headers = { "Content-Type": "application/json" };
        options.body = body;
      }
      const response = await fetch(url, options);
      const text = await response.text();
      let pretty = text;
      try { pretty = JSON.stringify(JSON.parse(text), null, 2); } catch { /* not JSON */ }
      setResult({ ok: response.ok, status: `${response.status} ${response.statusText}`, time: Math.round(performance.now() - started), text: pretty });
    } catch (err) {
      const message = err instanceof SyntaxError ? `JSON invalide : ${err.message}`
        : err.message === "Failed to fetch" ? "Impossible de joindre le serveur. Vérifiez qu'il est démarré (npm run dev dans server)."
        : err.message;
      setResult({ ok: false, status: "Erreur", time: null, text: message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`endpoint ${open ? "open" : ""}`}>
      <button type="button" className="endpoint-head" onClick={() => setOpen(!open)}>
        <span className={`method method-${endpoint.method.toLowerCase()}`}>{endpoint.method}</span>
        <code>{endpoint.path}</code>
        <span className="endpoint-desc">{endpoint.desc}</span>
        <span className="endpoint-toggle">{open ? "−" : "Essayer"}</span>
      </button>

      {open && (
        <div className="endpoint-body">
          <div className="endpoint-inputs">
            {hasId && (
              <label>id<input value={id} onChange={(e) => setId(e.target.value)} /></label>
            )}
            {endpoint.method === "GET" && !hasId && (
              <label>Paramètres (optionnel)<input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="search=golf&sort=price_asc" /></label>
            )}
            {endpoint.file && (
              <label>Image<input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} /></label>
            )}
          </div>
          {endpoint.body && (
            <label className="endpoint-json">Corps JSON
              <textarea rows={Math.min(10, body.split("\n").length + 1)} value={body} onChange={(e) => setBody(e.target.value)} spellCheck={false} />
            </label>
          )}
          <div className="endpoint-send">
            <code className="endpoint-url">{endpoint.method} {url}</code>
            <button type="button" className="btn btn-primary" onClick={send} disabled={loading}>
              {loading ? "Envoi…" : "Envoyer"}
            </button>
          </div>
          {result && (
            <div className="endpoint-result">
              <p className={result.ok ? "status-ok" : "status-err"}>
                {result.status}{result.time != null && <span className="muted"> · {result.time} ms</span>}
              </p>
              <pre>{result.text}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ApiPage() {
  const { photos: golf } = useCarPhotos("Volkswagen", "Golf");
  const groups = [...new Set(ENDPOINTS.map((e) => e.group))];

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <p className="eyebrow">API REST</p>
          <h1>Documentation de l'API</h1>
          <p className="muted">
            Base : <code>{API_URL}</code> · JSON en entrée et en sortie · Cliquez sur une route pour l'essayer en direct.
          </p>
        </div>
      </div>

      {groups.map((group) => (
        <section key={group} className="api-group">
          <h2>{group}</h2>
          {ENDPOINTS.filter((e) => e.group === group).map((endpoint) => (
            <EndpointCard key={endpoint.method + endpoint.path} endpoint={endpoint} />
          ))}
        </section>
      ))}

      <section className="api-group">
        <h2>API externe</h2>
        <div className="endpoint-static">
          <span className="method method-get">GET</span>
          <code>https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=Volkswagen Golf&prop=pageimages&pithumbsize=1200&format=json&origin=*</code>
          <p className="muted">Photos réelles (Wikipedia / Wikimedia Commons, sans filigrane) trouvées à partir de la marque et du modèle, utilisées quand une voiture n'a pas d'image.</p>
          <img src={golf[0] || PLACEHOLDER} alt="Volkswagen Golf" />
        </div>
      </section>
    </div>
  );
}

export default ApiPage;
