export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

// One helper for every JSON request: throws the server's message on failure.
async function request(path, method = "GET", body) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Impossible de joindre le serveur. Vérifiez qu'il est démarré (npm run dev dans server).");
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.message || `Erreur ${response.status}`);
  }
  return result;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, "POST", body),
  put: (path, body) => request(path, "PUT", body),
  remove: (path) => request(path, "DELETE"),

  // Sends an image file, returns its URL on the server.
  upload: async (file) => {
    const data = new FormData();
    data.append("image", file);
    const response = await fetch(`${API_URL}/api/upload`, { method: "POST", body: data });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || "Échec de l'envoi de l'image");
    return result.url;
  },
};
