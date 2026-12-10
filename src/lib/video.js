const YOUTUBE = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/;
const VIMEO = /vimeo\.com\/(?:video\/)?(\d+)/;

export function youtubeId(url) {
  const match = String(url || "").trim().match(YOUTUBE);
  return match ? match[1] : null;
}

export function isDirectVideo(url) {
  return /\.(mp4|webm|ogv|mov)(\?.*)?$/i.test(String(url || "").trim());
}

// Turns a pasted link into something that plays inside the page.
export function videoEmbedUrl(url) {
  const value = String(url || "").trim();
  if (!value) return null;
  const id = youtubeId(value);
  if (id) return `https://www.youtube.com/embed/${id}`;
  const vimeo = value.match(VIMEO);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

export function videoThumbnail(url) {
  const id = youtubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

export function parseVideoLinks(text) {
  return String(text || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}