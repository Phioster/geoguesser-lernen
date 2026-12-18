export function embedUrl(key, pano, heading = 0) {
  if (!key) throw new Error("EMBED_KEY fehlt");
  const p = new URLSearchParams({ key, pano, heading: String(heading), fov: "90" });
  return `https://www.google.com/maps/embed/v1/streetview?${p}`;
}
