// Interface languages. English text is the key: t('Undo') gives the word in the current
// language, or the English back when lang.js has no entry for it.

import { DICT } from './lang.js';

export const LANGUAGES = { en: 'English', ja: '日本語', zh: '中文' };
const COLUMN = { ja: 0, zh: 1 };
const KEY = 'penpa-beta:language';

let current = 'en';
try { current = localStorage.getItem(KEY) || ''; } catch { /* storage is optional */ }
if (!LANGUAGES[current]) current = Object.keys(LANGUAGES).find((id) => (navigator.language || '').toLowerCase().startsWith(id)) || 'en';

export const language = () => current;

const lookup = (s) => { const e = DICT[s]; return (e && e[COLUMN[current]]) || null; };

/** Translate; {0}, {1}… in the text are replaced by the further arguments. */
export function t(text, ...args) {
  let out = text;
  if (current !== 'en' && typeof text === 'string' && text) {
    const body = text.trim();
    let hit = lookup(body);
    if (!hit) {
      // Names built from two parts, such as a shape and its size ("Circle L") or a mode and its variation.
      const at = body.lastIndexOf(' ');
      const head = at > 0 && lookup(body.slice(0, at));
      if (head) hit = head + ' ' + (lookup(body.slice(at + 1)) || body.slice(at + 1));
    }
    if (hit) out = text.replace(body, () => hit);
    else globalThis.__untranslated?.add(body); // tests collect what the dictionary lacks
  }
  return args.length ? out.replace(/\{(\d)\}/g, (_, i) => args[i] ?? '') : out;
}

// Text written in index.html: remembered in English so the language can change without a reload.
const original = new WeakMap();
const ATTRS = ['title', 'aria-label', 'alt', 'placeholder'];
export function localize(root = document.body) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let node = walker.currentNode; node; node = walker.nextNode()) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.parentElement.closest('[data-own-text]')) continue; // text the page fills in itself
      if (!original.has(node)) { if (!node.nodeValue.trim()) continue; original.set(node, node.nodeValue); }
      node.nodeValue = t(original.get(node));
    } else if (node.hasAttributes()) {
      for (const a of ATTRS) {
        if (!node.hasAttribute(a)) continue;
        if (!original.has(node)) original.set(node, {});
        const kept = original.get(node);
        kept[a] ??= node.getAttribute(a);
        node.setAttribute(a, t(kept[a]));
      }
    }
  }
}

export function setLanguage(id) {
  current = LANGUAGES[id] ? id : 'en';
  try { localStorage.setItem(KEY, current); } catch { /* storage is optional */ }
  document.documentElement.lang = current;
}
