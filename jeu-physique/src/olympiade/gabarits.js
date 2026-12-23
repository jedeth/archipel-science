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
    morceaux(c, reponse)  FACULTATIF (23 décembre 2026, V2-E·b·1 : la salle d'arcade, ../arcade/arcade.js).
                Un gabarit qui sait nourrir l'arcade découpe une de ses réponses en MORCEAUX, les
                termes qu'on écrit l'un après l'autre : [{ coef: 6, lettre: "x" }, { coef: -15, lettre: "" }]
                pour 6x − 15. Sans « reponse », celle de l'attendu ; avec, la valeur d'une erreur connue
                (c'est d'elle que l'arcade tire ses pièges). La salle ne propose que les gabarits qui
                ont ce crochet ; il n'est jamais obligatoire, et il ne change ni l'attendu ni les erreurs.
                UNE COORDONNÉE (23/12/2026, les vecteurs, vecteurs.js) : un morceau peut porter en plus
                « coordonnee: "x" » ou « "y" » ; c'est alors un nombre à sa place dans « (□ ; □) »,
                [{ coef: 3, lettre: "", coordonnee: "x" }, { coef: -2, lettre: "", coordonnee: "y" }]
                pour (3 ; −2). Ajout facultatif : un morceau sans ce champ reste un terme.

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
  Depuis la tranche E2 ter (11 décembre 2026, décidée par Jérôme), une case écrite avec une
  virgule n'est juste que si elle vaut l'attendu EXACTEMENT : Giac le vérifie sans arrondi
  (exacte, enFractions). Une valeur approchée (4,24 pour √18) a son propre verdict, « approchee » :
  elle ne compte pas, l'élève la réécrit.
  Ici, tout est pur et testé (gabarits.test.js).
*/
import { creerHasard } from "./hasard.js";
import { latexVersGiac } from "../clavier/latex-vers-giac.js";
import { valeurDUneEcriture, formeTenue, PAS_FINI } from "./expressions.js";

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
// Un nombre, et, s'il le faut, son écriture pour l'écran (« 0{,}001 » pour 1/1000 : la séance
// commune du 20 décembre 2026 montre les décimaux à la française). La valeur, elle, reste exacte.
export const nombre = (valeur, latex) => (latex === undefined ? { sorte: "nombre", valeur: String(valeur) } : { sorte: "nombre", valeur: String(valeur), latex });
// Deux nombres a et b, écrits « ax + b » (réduire, développer : la séance commune). C'est un couple
// pour la correction (deux cases, chacune jugée par Giac) ; seule l'écriture change à l'écran.
export const affine = (a, b) => ({ ...couple(a, b), ecriture: "affine" });
/*
  Deux autres écritures d'un couple (23 décembre 2026, l'entraînement de 4e, lot 1) ; comme « affine »,
  deux cases jugées chacune par Giac, seule l'écriture change à l'écran :
    · scientifique(m, e) : « ☐ × 10^☐ », l'écriture scientifique (pui-sci-ecrire). Le premier nombre
      se montre en décimal (4,5), jamais en fraction, même si sa valeur est écrite « 9/2 » ;
    · membres(a, b, noms) : deux nombres, chacun nommé (Pythagore réciproque : le carré du plus grand
      côté, puis la somme des carrés des deux autres). « noms » donne leur LaTeX pour la correction
      (« BC^2 », « AB^2 + AC^2 ») ; les cases, elles, ne les montrent pas (elles diraient quel côté
      est le plus grand) : SaisieMath écrit « le plus grand côté au carré », « la somme des deux autres ».
*/
export const scientifique = (m, e) => ({ ...couple(m, e), ecriture: "scientifique" });
/*
  Une EXPRESSION EN x (23 décembre 2026, le calcul littéral de seconde ; ./expressions.js) : l'élève écrit
  l'expression entière, « 9x² + 24x + 16 », « (5x − 4)(5x + 4) ».
  Reçoit : l'écriture pour Giac (« (5*x-4)*(5*x+4) »), la forme exigée (« developpee » ou « factorisee »)
           et son LaTeX pour l'écran.
  Une erreur connue s'écrit aussi expression(…) ; sa forme n'importe pas (on ne compare que les valeurs).
*/
export const expression = (ecriture, forme, latex) => ({ sorte: "expression", valeur: ecriture, forme, latex });
/*
  Une FORMULE (23 décembre 2026, isoler une grandeur : PROCHAINE-TRANCHE.md partie A ;
  ./isoler-et-affines.js) : l'élève écrit l'expression de la grandeur isolée, avec les lettres de la loi,
  une fraction, une racine : « t = √(2z/g) ». Giac juge l'égalité, les grandeurs étant positives
  (jugerUneFormule) ; la forme n'est pas exigée (√(4z/(2g)) est juste aussi).
  Reçoit : l'écriture pour Giac (« sqrt(2*z/g) »), son LaTeX pour l'écran, les lettres permises (celles de
           la loi, sans celle qu'on isole) et la lettre isolée (écrite devant la case : « t = ☐ »).
  Une erreur connue s'écrit aussi formule(…) ; seule sa valeur compte.
*/
export const formule = (ecriture, latex, lettres, inconnue) => ({ sorte: "formule", valeur: ecriture, latex, lettres: [...lettres], inconnue, grandeur: inconnue });
/*
  Deux cases dans n'importe quel ordre (23/12/2026, le produit nul : les deux solutions, 3 et −5 ou −5 et
  3). Reçoit : un couple. Renvoie : le même, marqué ordreLibre ; la correction essaie les deux ordres.
*/
export const enDesordre = (reponse) => ({ ...reponse, ordreLibre: true });
export const membres = (a, b, noms) => ({ ...couple(a, b), ecriture: "membres", noms: [...noms] });
/*
  La FORME CANONIQUE (23/12/2026, l'île « Les parenthèses » dans le jeu, étape p11) : « (x + ☐)² + ☐ »,
  deux nombres p et q, chacun dans sa case, comme dans l'ancienne appli ; un moins se tape dans la case
  ((x + (−3))² + (−4) s'écrit, corrigé, (x − 3)² − 4). Garder « + » à l'écran laisse le signe de p à
  trouver : c'est l'erreur la plus fréquente (CANO_SIGNE).
*/
export const canonique = (p, q) => ({ ...couple(p, q), ecriture: "canonique" });
/*
  Un nombre écrit comme les gabarits l'écrivent (« 9/2 », « -45 », « 4.5 »), en décimal à la française
  pour LaTeX (« 4{,}5 », « -45 ») quand il tombe juste ; sinon null.
*/
export function decimalDuTexte(v) {
  const m = String(v).match(/^(-?)(\d+)(?:\.(\d+))?(?:\/(\d+))?$/);
  if (!m || (m[3] !== undefined && m[4] !== undefined)) return null;
  const [, signe, ent, virgule, den] = m;
  let num = BigInt(ent + (virgule ?? "")), d = BigInt(den ?? 1) * 10n ** BigInt((virgule ?? "").length);
  if (d === 0n) return null;
  const pgcdB = (a, b) => (b === 0n ? a : pgcdB(b, a % b));
  const g = pgcdB(num, d) || 1n;
  num /= g; d /= g;
  let k = 0;
  while ((10n ** BigInt(k)) % d !== 0n) { k++; if (k > 12) return null; }
  const chiffres = String((num * 10n ** BigInt(k)) / d).padStart(k + 1, "0");
  const entiere = chiffres.slice(0, chiffres.length - k), decimales = chiffres.slice(chiffres.length - k);
  return (signe && chiffres.replace(/0/g, "") !== "" ? "-" : "") + entiere + (k > 0 ? "{,}" + decimales : "");
}
/*
  Une réponse qui doit être ÉCRITE COMME UN RÉSULTAT (la séance commune, 20 décembre 2026) : un
  nombre, entier, décimal ou fraction, sans opération. Giac calcule ce qu'on tape : sans cette
  garde, « 6 × 7 » passait pour juste à « Combien font 6 × 7 ? », et « 2^5 » à « Calcule 2⁵ ».
  Reçoit : une réponse (nombre(…), affine(…)). Renvoie : la même, marquée forme = "resultat".
*/
export const resultat = (reponse) => ({ ...reponse, forme: "resultat" });
export const ouinon = (valeur) => ({ sorte: "ouinon", valeur: Boolean(valeur) });
/*
  Une GRANDEUR PHYSIQUE à calculer (22 décembre 2026, V2-E·a : l'entraînement de physique) : un nombre,
  écrit comme un résultat (resultat(…)), dans une unité que l'énoncé impose.
  Reçoit : la réponse (nombre(…)), le nom de la grandeur tel qu'on l'écrit devant la case (« z »,
           « \sin i_2 »), et l'unité (« m/s », « Hz » ; null pour un nombre sans unité, un sinus).
  Renvoie : la même réponse, marquée resultat, avec « grandeur » et « unite » : la séance écrit
           « z = ☐ m » autour de la case, et la correction « 19,6 m ».
  L'unité n'est pas tapée : elle est donnée, et la valeur est vérifiée exactement dans cette unité.
  Une erreur d'unité (des grammes gardés, des millisecondes) donne un autre nombre : c'est une
  erreur connue, nommée comme les autres.
*/
export const mesure = (reponse, grandeur, unite = null) => ({ ...resultat(reponse), grandeur, unite });

// Le texte d'une réponse, pour l'écran et pour comparer deux choix d'un QCM.
export function texteDe(reponse) {
  // Deux cases dans n'importe quel ordre : le même texte dans les deux ordres.
  if (reponse.sorte === "couple" && reponse.ordreLibre) return `{${[reponse.x, reponse.y].sort().join(" ; ")}}`;
  if (reponse.sorte === "couple") return `(${reponse.x} ; ${reponse.y})`;
  // Une expression : la valeur de son polynôme, la même pour deux écritures égales (expressions.js).
  if (reponse.sorte === "expression") return valeurDUneEcriture(reponse.valeur);
  // Une formule : son écriture (deux formules égales écrites autrement ne se reconnaissent pas ici ; Giac
  // les reconnaît, jugerUneFormule).
  if (reponse.sorte === "formule") return reponse.valeur;
  if (reponse.sorte === "nombre") return reponse.valeur;
  if (reponse.sorte === "ouinon") return reponse.valeur ? "oui" : "non";
  return reponse.texte;
}
// Le LaTeX d'une réponse, pour KaTeX.
export function latexDe(reponse) {
  const l = (v) => String(v).replace(/^(-?)(\d+)\/(\d+)$/, "$1\\frac{$2}{$3}").replace(/sqrt\(([^)]+)\)/g, "\\sqrt{$1}").replace(/\*/g, "\\cdot ");
  if (reponse.sorte === "couple" && reponse.ecriture === "affine") return latexAffine(reponse.x, reponse.y, l);
  if (reponse.sorte === "couple" && reponse.ecriture === "scientifique") return `${decimalDuTexte(reponse.x) ?? l(reponse.x)} \\times 10^{${reponse.y}}`;
  if (reponse.sorte === "expression") return reponse.latex;
  if (reponse.sorte === "formule") return `${reponse.inconnue} = ${reponse.latex}`;
  // Les deux solutions d'une équation (le produit nul, 23/12/2026) : « x = 3 ou x = −5 ».
  if (reponse.sorte === "couple" && reponse.ecriture === "solutions") return `x = ${l(reponse.x)} \\text{ ou } x = ${l(reponse.y)}`;
  if (reponse.sorte === "couple" && reponse.ecriture === "canonique") return latexCanonique(reponse.x, reponse.y, l);
  if (reponse.sorte === "couple" && reponse.ecriture === "membres") return `${reponse.noms[0]} = ${l(reponse.x)}\\ ;\\ ${reponse.noms[1]} = ${l(reponse.y)}`;
  if (reponse.sorte === "couple") return `\\left(${l(reponse.x)}\\ ;\\ ${l(reponse.y)}\\right)`;
  // Une grandeur physique s'écrit avec son unité (« 19{,}6\ \mathrm{m} »).
  if (reponse.sorte === "nombre") return (reponse.latex ?? l(reponse.valeur)) + (reponse.unite ? `\\ \\mathrm{${reponse.unite}}` : "");
  if (reponse.sorte === "ouinon") return reponse.valeur ? "\\text{oui}" : "\\text{non}";
  return reponse.latex ?? reponse.texte;
}

/*
  « (x + p)² + q » en LaTeX, comme on l'écrit dans un cahier : « (x - 3)^{2} - 4 », « (x + 2)^{2} », et
  « x^{2} + 5 » quand p vaut 0. Reçoit : p et q (des écritures de nombres), la mise en LaTeX d'un nombre.
*/
function latexCanonique(p, q, l) {
  const negatif = (v) => String(v).startsWith("-");
  const sansSigne = (v) => String(v).replace(/^-/, "");
  const carre = String(p) === "0" ? "x^{2}" : `\\left(x ${negatif(p) ? "-" : "+"} ${l(sansSigne(p))}\\right)^{2}`;
  return String(q) === "0" ? carre : `${carre} ${negatif(q) ? "-" : "+"} ${l(sansSigne(q))}`;
}

/*
  « ax + b » en LaTeX, comme on l'écrit dans un cahier : « 3x - 12 », « x + 4 », « -x », « 7 ».
  Reçoit : a et b écrits comme les gabarits les écrivent (« 3 », « -12 », « 7/2 »), et la fonction
           qui écrit un nombre en LaTeX.
*/
function latexAffine(a, b, l) {
  const negatif = (v) => String(v).startsWith("-");
  const sansSigne = (v) => String(v).replace(/^-/, "");
  let x = "";
  if (a !== "0") x = (a === "1" ? "" : a === "-1" ? "-" : l(a)) + "x";
  if (b === "0") return x === "" ? "0" : x;
  if (x === "") return l(b);
  return `${x} ${negatif(b) ? "-" : "+"} ${l(sansSigne(b))}`;
}

// Les commandes Giac de la correction : l'écart entre deux valeurs, nul si elles sont égales.
export const ecart = (a, b) => `evalf((${a})-(${b}))`;
// La comparaison EXACTE (tranche E2 ter, 11 décembre 2026) : « simplify » calcule avec des
// fractions et des racines, sans nombre à virgule. Pour les écritures du jeu (des fractions, des
// racines carrées, des puissances), Giac rend « 0 » quand les deux valeurs sont égales, et une
// autre réponse sinon (essayé le 11 décembre 2026). Les nombres à virgule doivent d'abord être
// écrits en fractions (enFractions) : sinon Giac calcule en nombres à virgule, et rend « 0.0 ».
export const exacte = (a, b) => `simplify((${a})-(${b}))`;

/*
  Réécrit chaque nombre à virgule d'une écriture en fraction, pour que Giac calcule exactement.
  Reçoit : une écriture pour Giac (« 4.24 », « 1.5*sqrt(2) »), où la virgule est déjà un point.
  Renvoie : la même écriture, chaque nombre à virgule remplacé par sa fraction entre parenthèses :
            « 4.24 » → « (424/100) », « 0.05 » → « (5/100) ».
  Pourquoi pas la fonction exact() de Giac ? Elle change 0,333333333 en une fraction PROCHE,
  333332121/999996364, et non en 333333333/1000000000 (essayé le 11 décembre 2026).
  Les zéros de tête sont retirés (« 005 » → « 5 »), par prudence : certains logiciels lisent un
  nombre qui commence par 0 comme écrit en base huit (le Giac du jeu lit bien « 010 » comme 10).
  BigInt (un entier aussi long qu'on veut) les retire sans arrondir, même pour vingt chiffres.
*/
export function enFractions(ecriture) {
  return ecriture.replace(/(\d+)\.(\d+)/g, (_, entiere, decimales) => `(${BigInt(entiere + decimales)}/1${"0".repeat(decimales.length)})`);
}

/*
  Combien de chiffres après la virgule ?
  Reçoit : une écriture pour Giac (« 4.24 », « 1.5+2.125 »).
  Renvoie : le plus grand nombre de chiffres après la virgule parmi ses nombres (2, puis 3) ;
            0 s'il n'y a aucun nombre à virgule.
  Il dit à quelle précision l'élève a écrit sa réponse : une valeur approchée « à 10⁻ᵏ près »
  est à moins de 10⁻ᵏ de la valeur exacte (k = 2 pour 4,24 ; voir jugerUneSaisie).
*/
export function chiffresApresLaVirgule(ecriture) {
  const decimales = [...ecriture.matchAll(/\d\.(\d+)/g)].map((m) => m[1].length);
  return decimales.length === 0 ? 0 : Math.max(...decimales);
}
// Une réponse tapée, nettoyée pour Giac (virgule décimale, ×, ÷, ², √).
export function enEcritureGiac(texte) {
  return String(texte ?? "").replace(/,/g, ".").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/²/g, "^2").replace(/√\s*\(/g, "sqrt(").replace(/√\s*([a-z0-9.]+)/gi, "sqrt($1)").replace(/−/g, "-").replace(/\s+/g, "");
}

/*
  Une case tapée est-elle écrite comme un résultat : un entier, un décimal ou une fraction, avec son
  signe, sans opération ? (La séance commune, 20 décembre 2026 ; voir resultat(…).)
  Reçoit : l'écriture pour Giac (« 42 », « -12 », « 0.001 », « ((-14)/(3)) », « 6*7 »).
  Renvoie : vrai pour les quatre premières, faux pour « 6*7 », « 2^(5) », « sqrt(13) », « 3+4 ».
  Les parenthèses ne comptent pas : la traduction en met autour d'une fraction.
*/
export function estUnResultat(ecriture) {
  return /^-?\d+(\.\d+)?(\/-?\d+)?$/.test(String(ecriture).replace(/[()]/g, ""));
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
// et 3√2 − √18 peut donner 1e-15 au lieu de 0. Depuis la tranche E2 ter (11 décembre 2026), une
// case écrite avec une virgule ne s'en contente plus : il lui faut la comparaison exacte, sans
// quoi 4,242640687 (dix chiffres de calculatrice) passait pour √18.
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
             « approchee » une valeur approchée de l'attendu : une case au moins est écrite
                           avec une virgule, tout près de l'attendu sans l'égaler, et les autres
                           sont justes (tranche E2 ter) ;
             « illisible » Giac n'a pas su la lire comme un nombre, dans une case au moins ;
             « panne »     Giac n'a pas répondu (il n'a pas pu se charger, par exemple).
  Une réponse illisible n'est comparée à aucune erreur : on ne sait pas ce qu'elle vaut. Une case
  qui n'est pas l'écriture d'un nombre (estUneEcritureDeNombre) n'est même pas envoyée à Giac.

  CHAQUE CASE EST RANGÉE (tranche E2 ter, 11 décembre 2026) dans l'une de trois sortes :
    « exacte »   son écart avec l'attendu est nul (moins de 10⁻⁹) et, si elle est écrite avec
                 une virgule, Giac confirme sans arrondi qu'elle vaut l'attendu (1,25 pour 5/4) ;
    « approchee » elle est écrite avec une virgule, n'est pas exacte, et son écart est STRICTEMENT
                 plus petit qu'une unité de son dernier chiffre, 10⁻ᵏ pour k chiffres après la
                 virgule : 4,24 et 4,25 encadrent √18 ≈ 4,2426, ce sont ses valeurs approchées à
                 0,01 près ; 4,5 n'en est pas une (à 0,26 de √18, plus que 0,1).
                 Pourquoi strictement (relecture d'E2 ter) : un nombre décimal faux d'une unité,
                 3,6 pour 3,5, est à 0,1 tout juste ; ce n'est pas une valeur approchée mais un
                 autre nombre, puisque la valeur exacte s'écrivait avec autant de chiffres. La
                 marge (1 − 10⁻⁶) protège de l'arrondi de Giac, qui rend 0.000999999999998
                 pour 1,251 − 1,25.
                 Au-delà de neuf chiffres après la virgule, un nombre à moins de 10⁻⁹ de l'attendu
                 sans l'égaler est rangé « approchee » sans plus de calcul : les nombres à virgule
                 de l'ordinateur ne savent pas mesurer un écart plus fin ;
    « fausse »   tout le reste.
  Toutes exactes : juste. Exactes ou approchées, avec au moins une approchée : approchee. Sinon,
  on cherche l'erreur connue, comme avant. Une réponse sans virgule est jugée comme avant E2 ter
  (une fraction aux grands nombres, 4242640687/1000000000, passe donc encore pour √18 : voulu,
  personne ne l'écrit).
*/
export async function jugerUneSaisie(item, saisie, interroger) {
  const premier = await jugerDansLOrdre(item, saisie, interroger);
  // Deux cases dans n'importe quel ordre (enDesordre) : sinon juste, on essaie l'autre ordre ; il gagne
  // s'il est juste, ou s'il nomme une erreur que le premier ne nommait pas.
  if (!item.attendu.ordreLibre || item.attendu.sorte !== "couple" || premier.verdict === "juste") return premier;
  const autre = await jugerDansLOrdre(item, { x: saisie.y, y: saisie.x }, interroger);
  if (autre.verdict === "juste" || (premier.verdict === "faux" && premier.erreur === null && autre.verdict === "faux" && autre.erreur !== null)) return autre;
  return premier;
}

// La correction d'une saisie, les cases dans l'ordre où elles sont (voir jugerUneSaisie).
async function jugerDansLOrdre(item, saisie, interroger) {
  const attendu = item.attendu;
  // Les cases tapées, écrites comme Giac les lit : deux pour un couple, une pour un nombre.
  const tapees = attendu.sorte === "couple" ? [enEcritureGiac(saisie.x), enEcritureGiac(saisie.y)] : [enEcritureGiac(saisie.n)];
  // Une case qui n'est pas l'écriture d'un nombre : illisible, sans rien demander à Giac.
  if (!tapees.every(estUneEcritureDeNombre)) return { verdict: "illisible", erreur: null };
  // Un calcul là où l'on attend un résultat (resultat(…)) : à reprendre, sans rien demander à Giac.
  if (attendu.forme === "resultat" && !tapees.every(estUnResultat)) return { verdict: "illisible", erreur: null, raison: "calcul" };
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
  // La sorte d'une case : « exacte », « approchee » ou « fausse » (voir plus haut).
  const sorteDeLaCase = async (rang, ecartDeLaCase) => {
    const k = chiffresApresLaVirgule(tapees[rang]);
    if (Math.abs(ecartDeLaCase) < TOLERANCE) {
      // Sans virgule : comme avant E2 ter, l'écart nul suffit.
      if (k === 0) return "exacte";
      // Avec une virgule : Giac compare sans arrondi, les nombres à virgule écrits en fractions,
      // ceux de la case comme ceux de l'attendu (un attendu « 2.5 » rendrait sinon « 0.0 »).
      // Toute autre réponse que « 0 », même un message d'erreur de Giac, range la case parmi
      // les approchées : elle ne compte pas, rien n'est perdu.
      const reponse = await interroger(exacte(enFractions(tapees[rang]), enFractions(valeursDe(attendu)[rang])));
      return String(reponse ?? "").trim() === "0" ? "exacte" : "approchee";
    }
    return k > 0 && Math.abs(ecartDeLaCase) < 10 ** -k * (1 - 1e-6) ? "approchee" : "fausse";
  };
  try {
    const avecLAttendu = await ecartsAvec(attendu);
    if (avecLAttendu.some((e) => e === null)) return { verdict: "illisible", erreur: null };
    const sortes = [];
    for (let rang = 0; rang < tapees.length; rang++) sortes.push(await sorteDeLaCase(rang, avecLAttendu[rang]));
    if (sortes.every((s) => s === "exacte")) return { verdict: "juste", erreur: null };
    if (!sortes.includes("fausse")) return { verdict: "approchee", erreur: null };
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
  // Une expression (23/12/2026) : seule la lettre x est permise.
  "lettre-x": "Écris avec la lettre x seulement.",
  // Une formule (23/12/2026, isoler une grandeur) : les lettres de la loi, et pas celle qu'on isole.
  "lettre-formule": "Écris avec les lettres de la loi seulement.",
  inconnue: "La grandeur que tu isoles ne reste pas de l'autre côté du signe = : elle est seule devant.",
  // Un calcul tapé là où l'on attend un résultat (resultat(…), la séance commune, 20/12/2026).
  calcul: "Écris seulement le résultat : un nombre, sans opération.",
  illisible: "Je n'ai pas su lire ta réponse. Écris-la autrement.",
});

/*
  UNE CASE VIDE N'EST JAMAIS UNE FAUTE (23 décembre 2026, PROCHAINE-TRANCHE.md partie D). Dans le jeu,
  « Valider » reste grisé tant qu'une case est vide : aucune réponse n'est jugée avec une case vide. Mais
  rien ne disait pourquoi. Quand une case est remplie et l'autre vide, la séance montre ce message sous
  les cases, le même que dans l'ancienne appli ; il ne dit pas quelle case attend 1. Pas dès la première
  case remplie (23/12/2026, réponse de claude.ai) : quand l'élève quitte les cases en laissant l'une
  vide, ou touche Valider grisé (clavier/SaisieMath.svelte, son « rappel »).
*/
export const MESSAGE_CASE_VIDE = "Il reste une case vide. Devant une lettre seule, écris 1. S'il n'y a pas de terme, écris 0.";

/*
  Faut-il le dire ? Reçoit : la sorte de la réponse, et le LaTeX des deux cases (x et y).
  Renvoie : MESSAGE_CASE_VIDE pour un couple dont UNE case seulement est remplie ; null sinon (rien de
            rempli : rien à dire encore ; tout rempli : on peut valider).
*/
export function rappelDeCaseVide(sorte, x, y) {
  if (sorte !== "couple") return null;
  const vide = (v) => String(v ?? "").trim() === "";
  return vide(x) !== vide(y) ? MESSAGE_CASE_VIDE : null;
}

/*
  La remarque après une réponse JUSTE qui écrit un 1 devant x (23/12/2026) : « 1 × x s'écrit simplement
  x. » Une expression « 1x² + 6x » (accepté : c'est égal, et écrit développé), ou la case « devant x »
  d'une écriture « ☐ x + ☐ » remplie de 1.
  Reçoit : l'item, et ce que l'élève a tapé, traduit pour Giac ({ x, y } ou { n }). Renvoie : la phrase, ou null.
*/
export function remarqueDesUns(item, ecritures) {
  const phrase = (v) => (v < 0 ? "−1 × x s'écrit simplement −x." : "1 × x s'écrit simplement x.");
  if (item.attendu.sorte === "expression") {
    // Un « 1 » seul juste avant « *x » : au début, ou après +, −, × ou une parenthèse (pas « 21*x », ni « 0.1*x »).
    const m = String(ecritures.n ?? "").match(/(^|[+\-*(])1\*x/);
    return m ? phrase(m[1] === "-" ? -1 : 1) : null;
  }
  if (item.attendu.sorte === "couple" && item.attendu.ecriture === "affine") {
    const a = String(ecritures.x ?? "").replace(/[()\s]/g, "");
    if (a === "1" || a === "-1") return phrase(a === "-1" ? -1 : 1);
  }
  return null;
}

// Une valeur approchée (tranche E2 ter, 11 décembre 2026) : la réponse n'est pas illisible, mais
// elle ne se compte pas non plus ; l'élève la réécrit en valeur exacte.
export const MESSAGE_APPROCHEE = "C'est une valeur approchée. Écris la valeur exacte, avec une fraction ou une racine.";

// Quand Giac ne répond pas (il n'a pas pu se charger, par exemple) : la réponse n'est pas
// corrigée, et l'élève réessaie. La phrase était dans Seance.svelte jusqu'à la tranche E2 ter.
export const MESSAGE_PANNE = "Je n'arrive pas à corriger pour l'instant. Réessaie dans un moment.";

/*
  Le message d'une réponse illisible.
  Reçoit : la raison (« case-vide », « lettre », « illisible »).
  Renvoie : la phrase à montrer. Une raison inconnue ou absente donne le message général
            (Object.hasOwn : « toString », qu'a tout objet, n'est pas une raison).
*/
export function messageDIllisible(raison) {
  return Object.hasOwn(MESSAGES_ILLISIBLE, raison ?? "") ? MESSAGES_ILLISIBLE[raison] : MESSAGES_ILLISIBLE.illisible;
}

/*
  Une réponse est-elle à reprendre, et que dire à l'élève ? (Tranche E2 ter, 11 décembre 2026.)
  Reçoit : le jugement rendu par jugerDesChamps ou jugerUneSaisie : { verdict, erreur, raison? }.
  Renvoie : null quand la réponse se compte (« juste » ou « faux ») ; sinon la phrase à montrer
            sous les cases : la raison d'une réponse illisible, la valeur approchée, la panne de
            Giac, et, pour un verdict inconnu, le message général (une réponse qu'on ne sait pas
            juger ne doit jamais compter).
  « Ma séance » et l'Olympiade s'en servent toutes les deux : la question reste ouverte, rien
  n'est perdu.
*/
export function messageAReprendre(jugement) {
  if (jugement.verdict === "juste" || jugement.verdict === "faux") return null;
  // Égale mais pas finie (une expression, 23/12/2026) : ce qui reste à faire ; l'élève continue.
  if (jugement.verdict === "pas-fini") return jugement.message ?? "C'est bien égal, mais ce n'est pas fini.";
  if (jugement.verdict === "panne") return MESSAGE_PANNE;
  if (jugement.verdict === "approchee") return MESSAGE_APPROCHEE;
  return messageDIllisible(jugement.verdict === "illisible" ? jugement.raison : undefined);
}

// Quand plusieurs cases sont illisibles, la raison montrée est la plus utile : une case vide
// d'abord (« il te reste une case »), puis une lettre, puis le reste.
const ORDRE_DES_RAISONS = ["case-vide", "lettre", "calcul", "illisible"];

/*
  Corrige une réponse écrite dans les champs du clavier mathématique.
  Reçoit : item       : l'item, avec son attendu (« couple » ou « nombre ») et ses erreurs ;
           champs     : le LaTeX des cases, { x, y } pour un couple, { n } pour un nombre
                        (« \frac72 », « 3\sqrt2 ») ; les autres clés sont ignorées ;
           interroger : la façon d'interroger Giac (comme pour jugerUneSaisie).
  Renvoie : le verdict de jugerUneSaisie ({ verdict, erreur }) ; quand il est « illisible », il
            dit aussi pourquoi : { verdict: "illisible", erreur: null, raison } ; une valeur
            approchée porte la raison « approchee » (tranche E2 ter).
  Une case que la traduction refuse (case vide, lettre, écriture illisible) n'est pas envoyée à
  Giac : la réponse est illisible, et aucune case n'est corrigée.
*/
/*
  Corrige une EXPRESSION tapée (23 décembre 2026, le calcul littéral de seconde ; voir expressions.js).
  Reçoit : l'item (son attendu : expression(…), ses erreurs), l'écriture pour Giac de ce que l'élève a
           tapé (« (5*x+4)*(5*x-4) »), et la fonction qui interroge Giac.
  Renvoie : { verdict, erreur } :
    « juste »     égale à l'attendu (Giac : simplify(a − b) rend 0) ET dans la forme demandée ;
    « pas-fini »  égale, mais pas dans la forme (« 3(2x² − 3x) », l'énoncé recopié) : ce n'est pas une
                  faute, rien ne se range, l'élève continue sur le même exercice ; « raison » et
                  « message » disent ce qui reste à faire. (La règle R1 du plan de 4e, la fraction
                  irréductible, se servira du même verdict.) ;
    « faux »      pas égale ; erreur : le code de l'erreur connue de même valeur (Giac), ou null ;
    « illisible » ce n'est pas une expression en x que le lecteur sait lire ;
    « panne »     Giac n'a pas répondu.
*/
export async function jugerUneExpression(item, ecriture, interroger) {
  try { valeurDUneEcriture(ecriture); } catch { return { verdict: "illisible", erreur: null, raison: "illisible" }; }
  const egale = async (valeur) => String((await interroger(exacte(ecriture, valeur))) ?? "").trim() === "0";
  try {
    if (await egale(item.attendu.valeur)) {
      const forme = formeTenue(ecriture, item.attendu.forme);
      return forme.ok ? { verdict: "juste", erreur: null } : { verdict: "pas-fini", erreur: null, raison: forme.raison, message: PAS_FINI[forme.raison] };
    }
    for (const e of item.erreurs ?? []) {
      if (e.valeur.sorte === "expression" && (await egale(e.valeur.valeur))) return { verdict: "faux", erreur: e.code };
    }
    return { verdict: "faux", erreur: null };
  } catch {
    return { verdict: "panne", erreur: null };
  }
}

/*
  LES LETTRES D'UNE ÉCRITURE POUR GIAC (23/12/2026, les formules) : les noms d'une seule lettre
  (« z », « P ») ; « sqrt » et les autres fonctions, faites de plusieurs lettres, n'en sont pas.
  Reçoit : l'écriture (« sqrt(((2*z)/(g))) »). Renvoie : ses lettres, dans l'ordre, sans doublon.
*/
export function lettresDe(ecriture) {
  return [...new Set((String(ecriture).match(/[A-Za-z]+/g) ?? []).filter((nom) => nom.length === 1))];
}

/*
  Remplace chaque lettre d'une écriture par un nombre (23/12/2026, les formules).
  Reçoit : l'écriture, { lettre: nombre }. Renvoie : l'écriture, chaque lettre remplacée par « (nombre) » ;
           les noms de plusieurs lettres (sqrt) ne sont pas touchés.
*/
export function remplacerLesLettres(ecriture, valeurs) {
  return String(ecriture).replace(/[A-Za-z]+/g, (nom) => (nom.length === 1 && Object.hasOwn(valeurs, nom) ? `(${valeurs[nom]})` : nom));
}

// Trois jeux de valeurs positives, des nombres premiers différents pour chaque lettre : deux formules
// égales en ces trois points le sont (des produits, quotients, racines de lettres ne s'y croisent pas
// par hasard).
const PREMIERS = [2, 3, 5, 7, 11, 13, 17];
function pointsDEssai(lettres) {
  return [0, 2, 4].map((decalage) => Object.fromEntries(lettres.map((l, rang) => [l, PREMIERS[(rang + decalage) % PREMIERS.length]])));
}

/*
  JUGER UNE FORMULE (23 décembre 2026, isoler une grandeur : PROCHAINE-TRANCHE.md partie A).
  Reçoit : l'item (attendu formule(…), erreurs formule(…)), l'écriture de l'élève traduite pour Giac, et
           interroger (une écriture pour Giac → sa réponse).
  Renvoie (promesse) : { verdict: "juste" | "faux" | "panne", erreur } : juste si elle est égale à la bonne
           formule pour les grandeurs positives (Giac, en trois jeux de valeurs : les lettres remplacées
           par des nombres premiers) ; sinon l'erreur connue à laquelle elle est égale, ou null ; « panne »
           si Giac ne répond pas.
*/
export async function jugerUneFormule(item, ecriture, interroger) {
  const points = pointsDEssai(item.attendu.lettres);
  const egale = async (valeur) => {
    for (const point of points) {
      const reponse = String((await interroger(exacte(remplacerLesLettres(ecriture, point), remplacerLesLettres(valeur, point)))) ?? "").trim();
      if (reponse !== "0") return false;
    }
    return true;
  };
  try {
    if (await egale(item.attendu.valeur)) return { verdict: "juste", erreur: null };
    for (const e of item.erreurs ?? []) {
      if (e.valeur.sorte === "formule" && (await egale(e.valeur.valeur))) return { verdict: "faux", erreur: e.code };
    }
    return { verdict: "faux", erreur: null };
  } catch {
    return { verdict: "panne", erreur: null };
  }
}

// Une réponse juste qui écrit un 1 devant x reçoit sa remarque (remarqueDesUns, 23/12/2026).
function avecLaRemarque(jugement, item, ecritures) {
  if (jugement.verdict !== "juste") return jugement;
  const remarque = remarqueDesUns(item, ecritures);
  return remarque ? { ...jugement, remarque } : jugement;
}

export async function jugerDesChamps(item, champs, interroger) {
  // Une formule (23/12/2026, isoler une grandeur) : une case, avec les lettres de la loi. La lettre
  // isolée n'y est pas permise : elle est déjà devant la case.
  if (item.attendu.sorte === "formule") {
    const { lettres, inconnue } = item.attendu;
    const avecLInconnue = latexVersGiac(champs.n, { lettres: [...lettres, inconnue] });
    if (!("manque" in avecLInconnue) && lettresDe(avecLInconnue.ecriture).includes(inconnue)) return { verdict: "illisible", erreur: null, raison: "inconnue" };
    const t = latexVersGiac(champs.n, { lettres });
    if ("manque" in t) return { verdict: "illisible", erreur: null, raison: t.manque === "lettre" ? "lettre-formule" : t.manque };
    return jugerUneFormule(item, t.ecriture, interroger);
  }
  // Une expression (23/12/2026) : une case, où la lettre x est permise.
  if (item.attendu.sorte === "expression") {
    const t = latexVersGiac(champs.n, { lettres: ["x"] });
    if ("manque" in t) return { verdict: "illisible", erreur: null, raison: t.manque === "lettre" ? "lettre-x" : t.manque };
    return avecLaRemarque(await jugerUneExpression(item, t.ecriture, interroger), item, { n: t.ecriture });
  }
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
  const jugement = avecLaRemarque(await jugerUneSaisie(item, saisie, interroger), item, saisie);
  // Une écriture traduite que Giac ne sait pas calculer (une division par zéro) : illisible aussi.
  // (Un calcul tapé à la place d'un résultat garde sa raison, « calcul ».)
  if (jugement.verdict === "illisible") return { ...jugement, raison: jugement.raison ?? "illisible" };
  // Une valeur approchée (tranche E2 ter) : sa raison, pour que l'écran dise quoi réécrire.
  if (jugement.verdict === "approchee") return { ...jugement, raison: "approchee" };
  return jugement;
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

/*
  Le bilan d'une série : les justes, le total, et par gabarit.
  Reçoit : resultats : [{ gabarit, nom, juste, erreur }, …], une entrée par question. Une
           question PASSÉE porte { passee: true } à la place de « juste » : Giac était en panne
           et l'élève l'a passée (« Passer cette question », dans l'Olympiade, tranche E2 ter
           du 11 décembre 2026).
  Renvoie : { justes, total, passees, parGabarit }. Une question passée n'est ni juste ni
           fausse : elle n'entre ni dans le total ni dans parGabarit, elle se compte dans
           « passees ». Huit questions corrigées et deux passées donnent un bilan « sur 8 ».
*/
export function bilanDUneSerie(resultats) {
  const comptees = resultats.filter((r) => !r.passee);
  const parGabarit = {};
  for (const r of comptees) {
    parGabarit[r.gabarit] ??= { nom: r.nom, justes: 0, total: 0 };
    parGabarit[r.gabarit].total++;
    if (r.juste) parGabarit[r.gabarit].justes++;
  }
  return { justes: comptees.filter((r) => r.juste).length, total: comptees.length, passees: resultats.length - comptees.length, parGabarit };
}
