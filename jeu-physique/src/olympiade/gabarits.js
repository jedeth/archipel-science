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

  LA CORRECTION est faite par Giac : ecart(a, b) écrit la commande evalf((a)-(b)), nulle quand
  les deux valeurs sont égales, pour une fraction, une racine ou un nombre à virgule. Depuis le
  10 décembre 2026 (tranche E2), la correction d'une réponse tapée est ici, dans jugerUneSaisie :
  l'Olympiade et « Ma séance » s'en servent toutes les deux. Elle reçoit la façon d'interroger
  Giac, pour que les essais lui donnent un faux Giac. Depuis la tranche E2 bis (10 décembre
  2026), les cases sont des champs du clavier mathématique, qui donnent du LaTeX : jugerDesChamps
  le traduit (../clavier/latex-vers-giac.js), puis le confie à jugerUneSaisie.
  Ici, tout est pur et testé (gabarits.test.js).
*/
import { creerHasard } from "./hasard.js";
import { latexVersGiac } from "../clavier/latex-vers-giac.js";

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
// Une réponse tapée, nettoyée pour Giac (virgule décimale, ×, ÷, ², √).
export function enEcritureGiac(texte) {
  return String(texte ?? "").replace(/,/g, ".").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/²/g, "^2").replace(/√\s*\(/g, "sqrt(").replace(/√\s*([a-z0-9.]+)/gi, "sqrt($1)").replace(/−/g, "-").replace(/\s+/g, "");
}

/*
  Une réponse tapée, une fois nettoyée (enEcritureGiac), est-elle l'écriture d'un nombre ?
  Reçoit : le texte nettoyé (« 3*sqrt(2) », « 7/2 »).
  Renvoie : vrai s'il n'est fait que de chiffres, du point décimal, des quatre opérations, de la
            puissance (^), de racines (sqrt) et de parenthèses bien fermées ; faux sinon (vide
            compris).
  Pourquoi (relecture de E2) : le vrai Giac est indulgent. Il ferme une parenthèse oubliée
  (« (1 » vaut 1), s'arrête à une parenthèse en trop (« 1)+(2 » vaut 3), connaît e et pi, et
  GARDE une affectation : après « x:=3 », « x » vaut 3 pour toutes les questions suivantes. Ce
  qui ne passe pas cette porte ne lui est jamais envoyé : la réponse est « illisible ».
  Une écriture qui passe peut encore être mal formée (« 7/ ») : Giac le dit, et elle est
  illisible aussi.
*/
export function estUneEcritureDeNombre(ecriture) {
  if (ecriture === "") return false;
  // Une racine compte comme une parenthèse ouvrante : « sqrt(2) » devient « (2) ».
  const sansRacines = ecriture.replace(/sqrt\(/g, "(");
  // Une lettre restée (« x », « e », « sqrt » sans parenthèse), « := », « ; », « √ » seul : non.
  if (!/^[0-9.+\-*/^()]+$/.test(sansRacines)) return false;
  // Les parenthèses : jamais plus de fermantes que d'ouvrantes en lisant de gauche à droite,
  // et autant des deux à la fin.
  let profondeur = 0;
  for (const signe of sansRacines) {
    if (signe === "(") profondeur += 1;
    if (signe === ")") profondeur -= 1;
    if (profondeur < 0) return false;
  }
  return profondeur === 0;
}
// En dessous de cet écart, deux valeurs sont égales : evalf calcule avec des nombres à virgule,
// et 3√2 − √18 peut donner 1e-15 au lieu de 0.
const TOLERANCE = 1e-9;

/*
  Lit l'écart que Giac a rendu.
  Reçoit : le texte de Giac (« 0.0 », « -0.5 », « abc-3.0 », « GIAC_ERROR: … »).
  Renvoie : le nombre, ou null si Giac n'a pas rendu un nombre : la réponse tapée contenait une
            lettre (Giac garde le symbole), une parenthèse en trop ou en moins (un message
            d'erreur), une division par zéro (« infinity »)… Un texte vide n'est pas un nombre
            (sans cette garde, Number("") vaudrait 0, un écart nul).
*/
export function lireUnEcart(reponse) {
  const texte = String(reponse ?? "").trim();
  if (texte === "") return null;
  const v = Number(texte);
  return Number.isFinite(v) ? v : null;
}

// Giac a rendu l'écart : est-il nul ?
export function ecartNul(reponse) {
  const v = lireUnEcart(reponse);
  return v !== null && Math.abs(v) < TOLERANCE;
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
  // « coefficients » : les nombres tirés, gardés tels quels (10 décembre 2026, tranche E2). L'engin
  // de « Ma séance » les range dans l'historique, et ne redonne pas un exercice aux mêmes nombres.
  const item = { gabarit: gabarit.id, nom: gabarit.nom, notion: gabarit.notion, graine, coefficients: c, ...gabarit.construire(c) };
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

/*
  Corrige une réponse tapée (un couple ou un nombre), avec Giac.
  Reçoit : item       : l'item, avec son attendu (sorte « couple » ou « nombre ») et ses erreurs ;
           saisie     : ce que le joueur a tapé, { x, y } pour un couple, { n } pour un nombre ;
           interroger : une fonction async qui envoie une commande à Giac et rend son texte
                        (demanderAGiac, dans le jeu ; un faux Giac, dans les essais).
  Renvoie : { verdict, erreur }, où verdict vaut
             « juste »     la réponse vaut l'attendu ;
             « faux »      elle ne le vaut pas ; erreur est le code de l'erreur connue qui
                           donne cette réponse, ou null si aucune ne la donne ;
             « illisible » Giac n'a pas su la lire comme un nombre, dans une case au moins ;
             « panne »     Giac n'a pas répondu (il n'a pas pu se charger, par exemple).
  Une réponse illisible n'est comparée à aucune erreur : on ne sait pas ce qu'elle vaut. Une case
  qui n'est pas l'écriture d'un nombre (estUneEcritureDeNombre) n'est même pas envoyée à Giac.
*/
export async function jugerUneSaisie(item, saisie, interroger) {
  const attendu = item.attendu;
  // Les cases tapées, écrites comme Giac les lit : deux pour un couple, une pour un nombre.
  const tapees = attendu.sorte === "couple" ? [enEcritureGiac(saisie.x), enEcritureGiac(saisie.y)] : [enEcritureGiac(saisie.n)];
  // Une case qui n'est pas l'écriture d'un nombre : illisible, sans rien demander à Giac.
  if (!tapees.every(estUneEcritureDeNombre)) return { verdict: "illisible", erreur: null };
  // Les valeurs d'une réponse, dans le même ordre que les cases.
  const valeursDe = (reponse) => (reponse.sorte === "couple" ? [reponse.x, reponse.y] : [reponse.valeur]);
  // Les écarts entre les cases tapées et une réponse : une liste de nombres, ou de null.
  const ecartsAvec = async (reponse) => {
    const ecarts = [];
    const valeurs = valeursDe(reponse);
    for (let i = 0; i < tapees.length; i++) ecarts.push(lireUnEcart(await interroger(ecart(tapees[i], valeurs[i]))));
    return ecarts;
  };
  const tousNuls = (ecarts) => ecarts.every((e) => e !== null && Math.abs(e) < TOLERANCE);
  try {
    const avecLAttendu = await ecartsAvec(attendu);
    if (avecLAttendu.some((e) => e === null)) return { verdict: "illisible", erreur: null };
    if (tousNuls(avecLAttendu)) return { verdict: "juste", erreur: null };
    for (const e of item.erreurs ?? []) {
      // Une erreur d'une autre sorte (un nombre pour un couple) ne peut pas être la bonne.
      if (e.valeur.sorte !== attendu.sorte) continue;
      if (tousNuls(await ecartsAvec(e.valeur))) return { verdict: "faux", erreur: e.code };
    }
    return { verdict: "faux", erreur: null };
  } catch {
    return { verdict: "panne", erreur: null };
  }
}

/*
  POURQUOI UNE RÉPONSE EST ILLISIBLE, dit à l'élève (tranche E2 bis, 10 décembre 2026). Les
  raisons sont celles de latexVersGiac (../clavier/latex-vers-giac.js).
*/
export const MESSAGES_ILLISIBLE = Object.freeze({
  "case-vide": "Une case est restée vide.",
  lettre: "Écris un nombre : pas de lettre ici.",
  illisible: "Je n'ai pas su lire ta réponse. Écris-la autrement.",
});

/*
  Le message d'une réponse illisible.
  Reçoit : la raison (« case-vide », « lettre », « illisible »).
  Renvoie : la phrase à montrer. Une raison inconnue ou absente donne le message général
            (Object.hasOwn : « toString », qu'a tout objet, n'est pas une raison).
*/
export function messageDIllisible(raison) {
  return Object.hasOwn(MESSAGES_ILLISIBLE, raison ?? "") ? MESSAGES_ILLISIBLE[raison] : MESSAGES_ILLISIBLE.illisible;
}

// Quand plusieurs cases sont illisibles, la raison montrée est la plus utile : une case vide
// d'abord (« il te reste une case »), puis une lettre, puis le reste.
const ORDRE_DES_RAISONS = ["case-vide", "lettre", "illisible"];

/*
  Corrige une réponse écrite dans les champs du clavier mathématique.
  Reçoit : item       : l'item, avec son attendu (« couple » ou « nombre ») et ses erreurs ;
           champs     : le LaTeX des cases, { x, y } pour un couple, { n } pour un nombre
                        (« \frac72 », « 3\sqrt2 ») ; les autres clés sont ignorées ;
           interroger : la façon d'interroger Giac (comme pour jugerUneSaisie).
  Renvoie : le verdict de jugerUneSaisie ({ verdict, erreur }) ; quand il est « illisible », il
            dit aussi pourquoi : { verdict: "illisible", erreur: null, raison }.
  Une case que la traduction refuse (case vide, lettre, écriture illisible) n'est pas envoyée à
  Giac : la réponse est illisible, et aucune case n'est corrigée.
*/
export async function jugerDesChamps(item, champs, interroger) {
  // Les cases de la réponse, dans l'ordre : deux pour un couple, une pour un nombre.
  const cles = item.attendu.sorte === "couple" ? ["x", "y"] : ["n"];
  const traductions = cles.map((cle) => latexVersGiac(champs[cle]));
  // Les raisons des cases refusées ; s'il y en a, la plus utile est donnée.
  const raisons = traductions.filter((t) => "manque" in t).map((t) => t.manque);
  if (raisons.length > 0) {
    return { verdict: "illisible", erreur: null, raison: ORDRE_DES_RAISONS.find((r) => raisons.includes(r)) };
  }
  // Toutes les cases sont traduites : la correction d'E2, inchangée.
  const saisie = Object.fromEntries(cles.map((cle, rang) => [cle, traductions[rang].ecriture]));
  const jugement = await jugerUneSaisie(item, saisie, interroger);
  // Une écriture traduite que Giac ne sait pas calculer (une division par zéro) : illisible aussi.
  return jugement.verdict === "illisible" ? { ...jugement, raison: "illisible" } : jugement;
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
