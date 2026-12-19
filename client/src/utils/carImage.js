import { useEffect, useState } from "react";
import { API_URL } from "../api.js";

// Car photos from Wikipedia / Wikimedia Commons: free, no key, no watermark.
// We search the article for "Brand Model", then use its photos at 1200 px.
const WIKI = "https://en.wikipedia.org/w/api.php";
const WIDTH = 1200;
const cache = new Map(); // "brand model" -> Promise<string[]>

function wikiQuery(params) {
  const qs = new URLSearchParams({ action: "query", format: "json", origin: "*", ...params });
  return fetch(`${WIKI}?${qs}`).then((r) => r.json());
}

async function lookup(name) {
  // 1. Find the article and its main photo
  const found = await wikiQuery({
    generator: "search", gsrsearch: name, gsrlimit: "1",
    prop: "pageimages", piprop: "thumbnail", pithumbsize: String(WIDTH),
  });
  const page = Object.values(found.query?.pages || {})[0];
  if (!page) return [];
  const photos = page.thumbnail?.source ? [page.thumbnail.source] : [];

  // 2. Other photos of the same article (for the gallery)
  try {
    const images = await wikiQuery({
      titles: page.title, generator: "images", gimlimit: "50",
      prop: "imageinfo", iiprop: "url|size", iiurlwidth: String(WIDTH),
    });
    const words = name.toLowerCase().split(/\s+/).slice(1); // model words
    const year = (title) => Number(title.match(/(19|20)\d\d/)?.[0] || 0);
    Object.values(images.query?.pages || {})
      .filter((p) => /\.jpe?g$/i.test(p.title) && p.imageinfo?.[0]?.width >= 1000)
      .filter((p) => words.some((w) => p.title.toLowerCase().includes(w)))
      .sort((a, b) => year(b.title) - year(a.title)) // newest generation first
      .forEach((p) => {
        const url = p.imageinfo[0].thumburl;
        const file = (u) => decodeURIComponent(u.split("/").slice(-2, -1)[0] || "");
        if (url && !photos.some((u) => file(u) === file(url))) photos.push(url);
      });
  } catch {
    /* the main photo is enough */
  }
  return photos;
}

// Returns up to `count` photo URLs for a brand + model (cached).
export function fetchCarPhotos(brandName, model) {
  const name = `${brandName || ""} ${model || ""}`.trim().replace(/\s+/g, " ");
  if (!name) return Promise.resolve([]);
  const key = name.toLowerCase();
  if (!cache.has(key)) cache.set(key, lookup(name).catch(() => []));
  return cache.get(key);
}

// Local placeholder while loading or when no photo is found.
export const PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><rect width="160" height="100" fill="#eef0f3"/><path d="M38 64h84l-8-18c-2-4-5-6-9-6H55c-4 0-7 2-9 6z" fill="#cfd4db"/><circle cx="56" cy="66" r="8" fill="#9aa3af"/><circle cx="104" cy="66" r="8" fill="#9aa3af"/></svg>`,
  );

// The car's own image URL (uploaded or pasted), or null.
export function ownImage(car) {
  if (!car?.imageUrl) return null;
  return car.imageUrl.startsWith("/") ? `${API_URL}${car.imageUrl}` : car.imageUrl;
}

// Hook: photos for a brand + model. Returns { photos, loading }.
export function useCarPhotos(brandName, model) {
  const [state, setState] = useState({ key: "", photos: [] });
  const key = `${brandName || ""}|${model || ""}`;

  useEffect(() => {
    let alive = true;
    const timer = setTimeout(() => {
      fetchCarPhotos(brandName, model).then((photos) => alive && setState({ key, photos }));
    }, 250); // small delay so typing in the form doesn't fire a request per key
    return () => { alive = false; clearTimeout(timer); };
  }, [brandName, model, key]);

  return { photos: state.key === key ? state.photos : [], loading: state.key !== key };
}

// Hook: the one image to show for a car: its own image, else the first Wikipedia photo.
export function useCarImage(car) {
  const own = ownImage(car);
  const { photos } = useCarPhotos(own ? "" : car?.Brand?.name, own ? "" : car?.model);
  return own || photos[0] || PLACEHOLDER;
}

export const formatPrice = (price) =>
  price != null && price !== "" ? `${Number(price).toLocaleString("fr-FR")} DT` : "Prix sur demande";

export const formatKm = (km) => (km != null ? `${Number(km).toLocaleString("fr-FR")} km` : null);
