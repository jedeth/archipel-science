/*
  L'OLYMPIADE : LES GABARITS, LES ITEMS, LES SÉRIES
  =================================================
  L'étape 2 du plan de l'Olympiade de seconde (13 décembre 2026). Le modèle est celui de
  l'exerciseur de l'appli de la famille (olympiade/client/js/gabarits.js) : un GABARIT ne
  contient pas un exercice, il sait en fabriquer une infinité.

  UN GABARIT
    id          son nom, pour toujours (« vec-coordonnees ») ;
    nom         ce qu'on entraîne, pour l'élève ;
    notion      la clé de la notion de la carte des notions (src/notions/) que l'exercice touche ;
    modes       ["qcm", "saisie"] : les façons de répondre qu'il permet ;
    tirer(h)    tire les coefficients avec le hasard à graine ;
    construire(c) fabrique l'item à partir des coefficients : l'énoncé, la figure, la réponse
                attendue, les erreurs connues (chacune avec la réponse fausse qu'elle produit
                et le message qui la nomme).

  UN ITEM est ce que le joueur voit : { gabarit, graine, enonce, figure, attendu, erreurs, mode,
  choix }. L'attendu a une sorte : « couple » (un vecteur ou un point, deux coordonnées exactes
  écrites pour Giac), « nombre » (une valeur exacte, « sqrt(18) »), « ouinon », « choix » (un QCM
  seulement). En QCM, les choix sont l'attendu et trois réponses fausses, tirées des erreurs
  connues puis complétées au hasard, mélangés.

  LA CORRECTION est faite par Giac, dans l'écran (Olympiade.svelte) : ecart(a, b) écrit la
  commande evalf((a)-(b)), nulle quand les deux valeurs sont égales, pour une fraction, une
  racine ou un nombre à virgule. Ici, tout est pur et testé (gabarits.test.js).
*/
import { creerHasard } from "./hasard.js";

// Les coordonnées exactes d'un point ou d'un vecteur, écrites pour Giac et pour l'écran.
// Une fraction entière se simplifie : fraction(7, 2) → "7/2", fraction(4, 2) → "2".
export function fraction(numerateur, denominateur) {
  if (denominateur < 0) { numerateur = -numerateur; denominateur = -denominateur; }
  const pgcd = (a, b) => (b === 0 ? Math.abs(a) : pgcd(b, a % b));
  const d = pgcd(numerateur, denominateur) || 1;
  const n = numerateur / d, m = denominateur / d;
  return m === 1 ? String(n) : `${n}/${m}`;
}
export const couple = (x, y) => ({ sorte: "couple", x: String(x), y: String(y) });
export const nombre = (valeur) => ({ sorte: "nombre", valeur: String(valeur) });
export const ouinon = (valeur) => ({ sorte: "ouinon", valeur: Boolean(valeur) });

// Le texte d'une réponse, pour l'écran et pour comparer deux choix d'un QCM.
export function texteDe(reponse) {
  if (reponse.sorte === "couple") return `(${reponse.x} ; ${reponse.y})`;
  if (reponse.sorte === "nombre") return reponse.valeur;
  if (reponse.sorte === "ouinon") return reponse.valeur ? "oui" : "non";
  return reponse.texte;
}
// Le LaTeX d'une réponse, pour KaTeX.
export function latexDe(reponse) {
  const l = (v) => String(v).replace(/^(-?)(\d+)\/(\d+)$/, "$1\\frac{$2}{$3}").replace(/sqrt\(([^)]+)\)/g, "\\sqrt{$1}").replace(/\*/g, "\\cdot ");
  if (reponse.sorte === "couple") return `\\left(${l(reponse.x)}\\ ;\\ ${l(reponse.y)}\\right)`;
  if (reponse.sorte === "nombre") return l(reponse.valeur);
  if (reponse.sorte === "ouinon") return reponse.valeur ? "\\text{oui}" : "\\text{non}";
  return reponse.latex ?? reponse.texte;
}

// Les commandes Giac de la correction : l'écart entre deux valeurs, nul si elles sont égales.
export const ecart = (a, b) => `evalf((${a})-(${b}))`;
// Une réponse tapée, nettoyée pour Giac (virgule décimale, ×, ², √).
export function enEcritureGiac(texte) {
  return String(texte ?? "").replace(/,/g, ".").replace(/[×·]/g, "*").replace(/²/g, "^2").replace(/√\s*\(/g, "sqrt(").replace(/√\s*([a-z0-9.]+)/gi, "sqrt($1)").replace(/−/g, "-").replace(/\s+/g, "");
}
// Giac a rendu l'écart : est-il nul ?
export function ecartNul(reponse) {
  const v = Number(String(reponse).trim());
  return Number.isFinite(v) && Math.abs(v) < 1e-9;
}

// ---- Les items ----
/*
  Fabrique un item d'un gabarit, avec une graine.
    gabarit : un gabarit ;
    graine  : un entier ; la même graine redonne le même item ;
    mode    : « qcm » ou « saisie », ou null pour laisser le hasard choisir parmi les modes du gabarit.
*/
export function fabriquerItem(gabarit, graine, mode = null) {
  const h = creerHasard(graine);
  const c = gabarit.tirer(h);
  const item = { gabarit: gabarit.id, nom: gabarit.nom, notion: gabarit.notion, graine, ...gabarit.construire(c) };
  // Une erreur connue qui donnerait la bonne réponse (x et y échangés quand x = y) ne se distingue
  // pas : on la retire, ainsi que les doublons entre erreurs.
  const vues = new Set([texteDe(item.attendu)]);
  item.erreurs = (item.erreurs ?? []).filter((e) => { const texte = texteDe(e.valeur); if (vues.has(texte)) return false; vues.add(texte); return true; });
  item.mode = mode && gabarit.modes.includes(mode) ? mode : h.choisir(gabarit.modes);
  if (item.mode === "qcm") item.choix = fabriquerLesChoix(item, h);
  return item;
}

// Les quatre choix d'un QCM : l'attendu, les erreurs connues, puis des réponses fausses tirées au
// hasard autour de l'attendu, jamais deux fois le même texte.
export function fabriquerLesChoix(item, h) {
  const vus = new Set([texteDe(item.attendu)]);
  const choix = [{ reponse: item.attendu, juste: true, erreur: null }];
  const ajouter = (reponse, erreur) => {
    const t = texteDe(reponse);
    if (vus.has(t) || choix.length >= 4) return;
    vus.add(t); choix.push({ reponse, juste: false, erreur });
  };
  if (item.attendu.sorte === "ouinon") { ajouter(ouinon(!item.attendu.valeur), null); return h.melanger(choix); }
  if (item.attendu.sorte === "choix") { for (const autre of item.autresChoix ?? []) ajouter(autre, autre.erreur ?? null); return h.melanger(choix); }
  for (const e of item.erreurs ?? []) ajouter(e.valeur, e.code);
  let garde = 0;
  while (choix.length < 4 && garde++ < 40) {
    if (item.attendu.sorte === "couple") {
      const dx = h.entierSauf(-3, 3, 0), dy = h.entier(-3, 3);
      ajouter(couple(decaler(item.attendu.x, dx), decaler(item.attendu.y, dy)), null);
    } else {
      ajouter(nombre(decaler(item.attendu.valeur, h.entierSauf(-4, 4, 0))), null);
    }
  }
  return h.melanger(choix);
}
// Décale une valeur exacte d'un entier : "7/2" + 1 → "9/2", "sqrt(18)" + 1 → "sqrt(18)+1", "3" − 2 → "1".
function decaler(valeur, d) {
  const f = String(valeur).match(/^(-?\d+)\/(\d+)$/);
  if (f) return fraction(Number(f[1]) + d * Number(f[2]), Number(f[2]));
  if (/^-?\d+$/.test(valeur)) return String(Number(valeur) + d);
  return d > 0 ? `${valeur}+${d}` : `${valeur}${d}`;
}

// ---- Le jugement sans Giac (un QCM, oui/non) et le diagnostic ----
// Juste si le joueur a choisi le bon choix ; sinon le code de l'erreur qu'il a faite, ou null.
export function jugerLeChoix(item, indice) {
  const c = item.choix[indice];
  return { juste: Boolean(c?.juste), erreur: c?.erreur ?? null };
}
export function jugerOuiNon(item, valeur) {
  return { juste: item.attendu.valeur === valeur, erreur: null };
}
// Le message d'une erreur connue, par son code.
export function messageDe(item, code) {
  return (item.erreurs ?? []).find((e) => e.code === code)?.message ?? null;
}

// ---- Les séries ----
/*
  Une série de n items pris dans une liste de gabarits : chaque gabarit au plus une fois tant
  qu'il en reste, dans un ordre mélangé ; les modes alternent quand un gabarit en a deux.
    gabarits : la liste ; graine : la graine de la série ; n : le nombre d'items (10).
  Renvoie : [item, …]. La même graine redonne la même série.
*/
export function fabriquerUneSerie(gabarits, graine, n = 10) {
  const h = creerHasard(graine);
  const ordre = h.melanger(gabarits);
  const serie = [];
  for (let i = 0; i < n; i++) {
    const gabarit = ordre[i % ordre.length];
    const mode = gabarit.modes.length === 1 ? gabarit.modes[0] : i % 2 === 0 ? "qcm" : "saisie";
    serie.push(fabriquerItem(gabarit, h.entier(1, 4294967295), mode));
  }
  return serie;
}

// Le bilan d'une série : les justes, le total, et par gabarit.
export function bilanDUneSerie(resultats) {
  const parGabarit = {};
  for (const r of resultats) {
    parGabarit[r.gabarit] ??= { nom: r.nom, justes: 0, total: 0 };
    parGabarit[r.gabarit].total++;
    if (r.juste) parGabarit[r.gabarit].justes++;
  }
  return { justes: resultats.filter((r) => r.juste).length, total: resultats.length, parGabarit };
}
