// Strips: one line that never wraps. One too long for its place scrolls sideways, fading at
// whichever end has more (style.css, .strip). Tabs are strips; so are rows of buttons that
// would otherwise spill onto a second line. With a mouse, the wheel or resting at an end scrolls one.

const EDGE = 18; // px from an end within which a resting mouse scrolls the strip
const speed = (from) => 2 + 7 * (1 - Math.max(0, from) / EDGE);

const mark = (strip) => {
  strip.classList.toggle('more-left', strip.scrollLeft > 1);
  strip.classList.toggle('more-right', Math.ceil(strip.scrollLeft) + strip.clientWidth < strip.scrollWidth - 1); // scroll positions can be fractions of a pixel
};

/** Bring the chosen tab into view and set the fades. */
export function fit(strip) {
  const tab = strip.querySelector('[aria-selected="true"], [aria-pressed="true"]');
  if (tab && strip.clientWidth) {
    const from = tab.offsetLeft - strip.offsetLeft, pad = 28;
    if (from - pad < strip.scrollLeft) strip.scrollLeft = from - pad;
    else if (from + tab.offsetWidth + pad > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = from + tab.offsetWidth + pad - strip.clientWidth;
  }
  mark(strip);
}

/** Keep an element's fades right as it scrolls and resizes; it scrolls while it has the class `strip` (or `tabs`). */
export function strip(element) {
  element.addEventListener('scroll', () => mark(element), { passive: true });
  const room = (by) => (by < 0 ? element.scrollLeft > 0 : Math.ceil(element.scrollLeft) + element.clientWidth < element.scrollWidth - 1);
  // A mouse wheel turned up or down moves it sideways, while there is somewhere to go (then the page scrolls again).
  element.addEventListener('wheel', (e) => {
    if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX) || !room(e.deltaY)) return;
    e.preventDefault();
    element.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? element.clientWidth : 1);
  }, { passive: false });
  // So does a mouse resting at an end that has more: faster the nearer the edge.
  let pace = 0, running = false;
  const run = () => {
    if (!pace || !room(pace) || !element.isConnected) { running = false; pace = 0; return; }
    element.scrollLeft += pace;
    requestAnimationFrame(run);
  };
  element.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || e.buttons) { pace = 0; return; }
    const box = element.getBoundingClientRect(), left = e.clientX - box.left, right = box.right - e.clientX;
    pace = left < EDGE ? -speed(left) : right < EDGE ? speed(right) : 0;
    if (pace && !running) { running = true; requestAnimationFrame(run); }
  });
  element.addEventListener('pointerleave', () => { pace = 0; });
  new ResizeObserver(() => fit(element)).observe(element);
  return element;
}

/** Make an element a tab strip. Its tabs are buttons with role=tab; aria-selected says which is chosen. */
export function tabStrip(element) {
  element.classList.add('tabs');
  element.setAttribute('role', 'tablist');
  return strip(element);
}
