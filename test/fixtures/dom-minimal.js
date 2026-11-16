// test/fixtures/dom-minimal.js — un DOM minimal pour faire tourner la scène des astéroïdes en Node.
//
// La scène (asteroides.js, lancerAsteroides) crée des boutons, les déplace, écoute
// des clics et des images d'animation. Pour la tester sans navigateur, on lui
// donne de faux éléments qui retiennent ce qu'on leur fait, et une horloge et un
// requestAnimationFrame qu'on fait avancer à la main (avancer(ms)). Écrit d'après
// la sonde du relecteur de la tranche 14 (16/11).

/** Un faux élément : enfants, classes, style, écouteurs, et ce qu'il faut pour un clic. */
class Element {
  constructor(tag, id) {
    this.tag = tag; this.id = id; this.children = []; this.parent = null; this.style = {};
    this.hidden = false; this.disabled = false; this.textContent = ''; this.html = '';
    this.ecouteurs = {}; this.attributs = {}; this.clientWidth = 0; this.classes = new Set();
  }
  get className() { return [...this.classes].join(' '); }
  set className(v) { this.classes = new Set(String(v).split(/\s+/).filter(Boolean)); }
  get classList() { const c = this.classes; return { add: (x) => c.add(x), remove: (x) => c.delete(x), contains: (x) => c.has(x) }; }
  get innerHTML() { return this.html; }
  set innerHTML(v) { this.html = v; if (v === '') { for (const e of this.children) e.parent = null; this.children = []; } }
  append(e) { e.parent = this; this.children.push(e); }
  remove() { if (this.parent) { this.parent.children = this.parent.children.filter((x) => x !== this); this.parent = null; } }
  addEventListener(t, f) { (this.ecouteurs[t] ??= []).push(f); }
  removeEventListener(t, f) { this.ecouteurs[t] = (this.ecouteurs[t] ?? []).filter((x) => x !== f); }
  setAttribute(k, v) { this.attributs[k] = v; }
  getBoundingClientRect() { return { left: 0, top: 0 }; }
  focus() {}
  /** Un clic : rien sur un bouton désactivé, sinon chaque écouteur, puis onclick. */
  click() { if (this.disabled) return; for (const f of this.ecouteurs.click ?? []) f({}); this.onclick?.({}); }
}

/**
 * Installe le faux DOM dans globalThis.
 * Renvoie : { els (les éléments par id), section, avancer(ms) : fait passer le temps
 *   et joue les images d'animation en attente }.
 */
export function installerDom() {
  const ids = ['ast-ciel', 'ast-score', 'ast-vies', 'ast-record', 'ast-enonce', 'ast-reponse', 'ast-feu', 'ast-message'];
  const els = Object.fromEntries(ids.map((i) => [i, new Element('div', i)]));
  els['ast-ciel'].clientWidth = 340;
  const section = new Element('section', 'ecran-asteroides');
  section.querySelector = (selecteur) => els[selecteur.slice(1)];
  globalThis.document = {
    ecouteurs: {},
    createElement: (t) => new Element(t),
    addEventListener(t, f) { (this.ecouteurs[t] ??= []).push(f); },
    removeEventListener(t, f) { this.ecouteurs[t] = (this.ecouteurs[t] ?? []).filter((x) => x !== f); },
  };
  let maintenant = 1000;
  const images = [];
  globalThis.performance = { now: () => maintenant };
  globalThis.requestAnimationFrame = (f) => { images.push(f); return images.length; };
  globalThis.cancelAnimationFrame = () => { images.length = 0; };
  const avancer = (ms) => { maintenant += ms; for (const f of images.splice(0)) f(maintenant); };
  return { els, section, avancer };
}
