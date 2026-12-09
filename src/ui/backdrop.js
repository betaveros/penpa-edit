// A picture drawn behind (or over) the board, for tracing a printed puzzle.
// The settings are Penpa's (they travel in links when the picture is a web
// address); a picture chosen from a file stays in this session only.

export const NO_BACKDROP = { url: null, x: 0, y: 0, opacity: 100, foreground: true, mask_white: true };

export class Backdrop {
  constructor(onReady) {
    this.onReady = onReady;
    this.data = { ...NO_BACKDROP };
    this.image = null;   // the loaded <img>
    this.canvas = null;  // the image with opacity and white-masking applied
    this.local = false;  // chosen from a file: its address means nothing elsewhere
  }

  /** Settings to store in a link. */
  stored() { return { ...this.data, url: this.local ? null : this.data.url }; }

  /** Take settings from a loaded puzzle (or clear with null). */
  adopt(data) {
    this.data = { ...NO_BACKDROP, ...(data || {}) };
    this.local = false;
    this.fetch(this.data.url);
  }
  useFile(file) {
    this.local = true;
    this.data.url = file.name;
    this.fetch(URL.createObjectURL(file));
  }
  clear() { this.adopt(null); }

  fetch(src) {
    this.image = null; this.canvas = null;
    if (!src) { this.onReady(); return; }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { this.image = img; this.process(); };
    img.onerror = () => { this.failed = true; this.onReady(); };
    this.failed = false;
    img.src = src;
  }

  /** Apply opacity and (optionally) make near-white pixels transparent. */
  process() {
    const img = this.image, d = this.data;
    if (!img) return;
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    canvas.width = img.width; canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    try {
      const raw = ctx.getImageData(0, 0, canvas.width, canvas.height), px = raw.data;
      if (d.opacity >= 0 && d.opacity < 100) { const a = Math.round(2.55 * d.opacity); for (let i = 3; i < px.length; i += 4) px[i] = a; }
      if (d.mask_white) { const t = d.threshold ?? 240; for (let i = 0; i < px.length; i += 4) if (px[i] > t && px[i + 1] > t && px[i + 2] > t) px[i + 3] = 0; }
      ctx.putImageData(raw, 0, 0);
    } catch { /* a picture from another site that forbids reading its pixels: shown as it is */ }
    this.canvas = canvas;
    this.onReady();
  }

  /** What the renderer needs: the picture and where it goes, in canvas px. */
  placement() {
    if (!this.canvas) return null;
    const d = this.data, img = this.image;
    let { width, height } = d;
    if (!width && !height) { width = img.width; height = img.height; }
    else if (!width) width = (img.width / img.height) * height;
    else if (!height) height = (img.height / img.width) * width;
    return { canvas: this.canvas, x: d.x || 0, y: d.y || 0, width, height, foreground: !!d.foreground };
  }
}
