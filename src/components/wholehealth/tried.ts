// The logo somebody tried on a sample. It stays in this browser tab, and reaches us only with the sign-up form.
const KEY = (slug: string) => `wh-logo-${slug}`;

export function readLogo(slug: string): string {
  try { return sessionStorage.getItem(KEY(slug)) || ""; } catch { return ""; }
}

export function saveLogo(slug: string, url: string) {
  try { if (url) sessionStorage.setItem(KEY(slug), url); else sessionStorage.removeItem(KEY(slug)); } catch { /* private mode: they bring it to the call */ }
}

/** The picture as small as a logo needs to be, or "" when it is not one a browser can open. */
export async function shrink(file: File): Promise<string> {
  const img = new Image(), src = URL.createObjectURL(file);
  try {
    img.src = src;
    await img.decode();
    for (const max of [600, 400, 250]) {
      const w = img.naturalWidth || max, h = img.naturalHeight || max, k = Math.min(1, max / Math.max(w, h));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      const url = c.toDataURL("image/webp", 0.92); // Safari answers with a PNG, which is fine too
      if (url.length < 900_000) return url;
    }
  } catch { /* not a picture this browser can open */ } finally { URL.revokeObjectURL(src); }
  return "";
}
