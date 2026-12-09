// The user's settings: how things are shown and how input behaves, kept in this browser.
// (Choices that belong to one mode, such as Draw on edges, sit with that mode in the toolbar.)

const KEY = 'penpa-beta:settings';

export const DEFAULTS = {
  tools: true,          // the mode tabs are unfolded (the chevron beside Edit)
  timer: true,          // show the timer
  outlineText: false,   // white outline on numbers and letters
  pencilSize: 'auto',   // Sudoku centre marks: 'auto' (small from six digits on), 'large', 'small'
  normalBottom: false,  // Sudoku digits sit at the bottom of the cell
  keypad: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, // on-screen keys under the board; on unless there is a mouse
  shortcuts: true,      // Z X C V switch between Sudoku Normal / Corner / Centre and Surface
  starDots: 1,          // Star Battle on touch, how near an edge a tap must be for a dot there: 1 wide, 2 narrow, 3 never
  wheelTabs: false,     // the scroll wheel over the board steps through the Tab list
  middleButton: 'ping', // the middle mouse button: 'ping' in a live room, 'switch' between Problem and Solution, 'none'
  conflicts: true,      // mark clashes in genres that have a check
  anyLineColor: false,  // any colour of line or edge can match a green one in the answer check
  leaveWarning: false,  // ask before the page is closed or reloaded
  addressSave: false,   // keep the page's address up to date with the board
  name: '',             // shown beside our pointer in a live room
  pointerNames: true,   // show the others' names beside their pointers
};

export function loadPrefs() {
  let stored = null;
  try { stored = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* storage is optional */ }
  const prefs = { ...DEFAULTS };
  for (const key of Object.keys(DEFAULTS)) if (stored && typeof stored[key] === typeof DEFAULTS[key]) prefs[key] = stored[key];
  return prefs;
}
export function savePrefs(prefs) {
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* storage is optional */ }
}

/** Tie the dialog's controls (data-pref) to the settings; `changed` runs after each change. */
export function bindPrefs(dialog, prefs, changed) {
  const controls = [...dialog.querySelectorAll('[data-pref]')];
  const show = () => {
    for (const c of controls) {
      if (c.type === 'checkbox') c.checked = prefs[c.dataset.pref];
      else c.value = String(prefs[c.dataset.pref]);
    }
  };
  for (const c of controls) {
    c.addEventListener('change', () => {
      const key = c.dataset.pref;
      prefs[key] = c.type === 'checkbox' ? c.checked : typeof DEFAULTS[key] === 'number' ? Number(c.value) : c.value;
      savePrefs(prefs);
      changed(key);
    });
  }
  show();
  return show;
}
