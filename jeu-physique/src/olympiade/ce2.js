/*
  LES GABARITS DU CE2 : LE PROGRAMME « CE2 » DE « MA SÉANCE »
  ===========================================================
  La séance commune (20 décembre 2026, journal/2026-12-20-seance-commune.md). Lélio est en CE2 ;
  Jérôme a choisi les quatre thèmes : LES TABLES ET LE CALCUL MENTAL ; LES OPÉRATIONS ; LA
  NUMÉRATION ; LES PETITS PROBLÈMES. Douze gabarits, trois par thème.

  Le moule est celui de gabarits.js (comme vecteurs.js et quatrieme.js). Pour un enfant de huit ans :
    - la réponse est un nombre entier, tapé sur le pavé de chiffres (PAVE_CHIFFRES) ;
    - c'est un RÉSULTAT (resultat(…)) : « 6 × 7 » tapé au clavier de l'ordinateur ne passe pas
      pour 42 ;
    - aux cases seulement (facons = ["trous"]) : ni tuiles ni chasse à l'erreur, qui montrent des
      calculs écrits en ligne ;
    - les nombres de l'énoncé sont écrits en toutes lettres de chiffres, sans formule ;
    - chaque erreur connue est celle d'un élève de CE2 (la retenue oubliée, le petit chiffre ôté
      du grand, le chiffre des dizaines au lieu du nombre de dizaines, « de plus » lu comme une
      addition…), avec un message qui dit quoi faire, en « tu ».
  Les prénoms des problèmes sont inventés : jamais ceux des enfants de la famille.

  Le CM1 et le CM2 s'en servent aussi depuis le 20 décembre 2026 (demande de Jérôme) : le programme
  s'appelle « la course aux maths », le nom choisi par Jérôme (../seance/programmes.js).

  Les identifiants sont posés une fois pour toutes : on en AJOUTE, on n'en renomme jamais (la
  progression de l'enfant range ses réponses sous ces noms). Vérifié par ce2.test.js.
*/
import { nombre, resultat } from "./gabarits.js";

// Un entier écrit comme dans un cahier : une espace tous les trois chiffres (4 523). Une espace
// insécable, pour que le nombre ne se coupe pas en fin de ligne.
const ecrit = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
// « 1 centaine », « 2 centaines » : le pluriel à partir de 2.
const pluriel = (n, mot) => `${n} ${mot}${n >= 2 ? "s" : ""}`;
// Une réponse : un entier, écrit comme un résultat.
const entier = (n) => resultat(nombre(n));
// Les chiffres d'un nombre de trois chiffres : centaines, dizaines, unités.
const chiffres = (n) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
// Les prénoms inventés des petits problèmes.
const PRENOMS = ["Zoé", "Tom", "Inès", "Malo", "Nina", "Hugo"];

// ---- Les tables et le calcul mental ----

const TABLE = {
  id: "ce2-table", nom: "Les tables de multiplication", notion: "multiplication", modes: ["saisie"], facons: ["trous"],
  libelles: { ADDITION: "les deux nombres ajoutés", VOISINE: "un rang trop bas dans la table" },
  tirer(h) { return { a: h.entier(2, 9), b: h.entier(2, 9) }; },
  construire({ a, b }) {
    return {
      enonce: `Combien font ${a} × ${b} ?`,
      figure: null,
      attendu: entier(a * b),
      erreurs: [
        { code: "ADDITION", valeur: nombre(a + b), message: `Tu as ajouté ${a} et ${b}. ${a} × ${b}, c'est ${b} fois ${a}.` },
        { code: "VOISINE", valeur: nombre(a * (b - 1)), message: `Tu as donné ${a} × ${b - 1}. Il manque encore ${a} : ${a} × ${b} = ${a * (b - 1)} + ${a}.` },
      ],
    };
  },
};

const DOUBLE = {
  id: "ce2-double", nom: "Le double d'un nombre", notion: "multiplication", modes: ["saisie"], facons: ["trous"],
  libelles: { PLUS_DEUX: "2 ajouté au lieu de doubler", RETENUE: "la retenue oubliée" },
  tirer(h) { return { n: h.entier(1, 4) * 10 + h.entier(1, 9) }; },
  construire({ n }) {
    const d = Math.floor(n / 10), u = n % 10;
    const erreurs = [{ code: "PLUS_DEUX", valeur: nombre(n + 2), message: `Tu as ajouté 2. Le double de ${n}, c'est ${n} + ${n}.` }];
    if (2 * u >= 10) erreurs.push({ code: "RETENUE", valeur: nombre(20 * d + (2 * u - 10)), message: `Tu as oublié la retenue : ${u} + ${u} = ${2 * u}, c'est 1 dizaine et ${2 * u - 10} unités.` });
    return { enonce: `Quel est le double de ${n} ?`, figure: null, attendu: entier(2 * n), erreurs };
  },
};

const MOITIE = {
  id: "ce2-moitie", nom: "La moitié d'un nombre", notion: "partage-egal", modes: ["saisie"], facons: ["trous"],
  libelles: { DOUBLE: "le double au lieu de la moitié", MOINS_DEUX: "2 enlevé au lieu de partager en deux" },
  tirer(h) { return { m: h.entier(6, 49) }; },
  construire({ m }) {
    const n = 2 * m;
    return {
      enonce: `Quelle est la moitié de ${n} ?`,
      figure: null,
      attendu: entier(m),
      erreurs: [
        { code: "DOUBLE", valeur: nombre(2 * n), message: `Tu as calculé le double. La moitié, c'est partager ${n} en deux parts égales.` },
        { code: "MOINS_DEUX", valeur: nombre(n - 2), message: `Tu as enlevé 2. La moitié de ${n}, c'est le nombre qui, ajouté à lui-même, donne ${n}.` },
      ],
    };
  },
};

const COMPLEMENT = {
  id: "ce2-complement-100", nom: "Aller jusqu'à 100", notion: "addition-soustraction", modes: ["saisie"], facons: ["trous"],
  libelles: { DIZAINE_DE_TROP: "une dizaine de trop (chaque chiffre complété à 10)" },
  tirer(h) { return { n: h.entier(1, 8) * 10 + h.entier(1, 9) }; },
  construire({ n }) {
    return {
      enonce: `Combien faut-il ajouter à ${n} pour arriver à 100 ?`,
      figure: null,
      attendu: entier(100 - n),
      erreurs: [
        { code: "DIZAINE_DE_TROP", valeur: nombre(110 - n), message: `Tu as complété chaque chiffre jusqu'à 10 : ${n} + ${110 - n} = 110. Les unités, en se complétant, font déjà une dizaine.` },
      ],
    };
  },
};

// ---- Les opérations ----

const ADDITION = {
  id: "ce2-addition", nom: "Additionner avec une retenue", notion: "addition-soustraction", modes: ["saisie"], facons: ["trous"],
  libelles: { RETENUE: "une retenue oubliée" },
  tirer(h) {
    // Les unités dépassent 9 : il y a une retenue. Le total reste sous 1 000.
    const ua = h.entier(2, 9), ub = h.entier(11 - ua, 9);
    const da = h.entier(0, 8), db = h.entier(0, 8 - da);
    const ca = h.entier(1, 4), cb = h.entier(1, 8 - ca);
    return { a: 100 * ca + 10 * da + ua, b: 100 * cb + 10 * db + ub };
  },
  construire({ a, b }) {
    // Sans retenue : chaque colonne ajoutée seule, sans garder que le chiffre des unités.
    const [ca, da, ua] = chiffres(a), [cb, db, ub] = chiffres(b);
    const sansRetenue = 100 * ((ca + cb) % 10) + 10 * ((da + db) % 10) + ((ua + ub) % 10);
    return {
      enonce: `Calcule ${a} + ${b}.`,
      figure: null,
      attendu: entier(a + b),
      erreurs: [
        { code: "RETENUE", valeur: nombre(sansRetenue), message: `Tu as oublié une retenue : ${ua} + ${ub} = ${ua + ub}. On écrit ${ua + ub - 10} et on retient 1 dizaine.` },
      ],
    };
  },
};

const SOUSTRACTION = {
  id: "ce2-soustraction", nom: "Soustraire avec une retenue", notion: "addition-soustraction", modes: ["saisie"], facons: ["trous"],
  libelles: { PETIT_DU_GRAND: "le petit chiffre ôté du grand", RETENUE: "la retenue pas rendue" },
  tirer(h) {
    // Le chiffre des unités du haut est plus petit : il faut casser une dizaine. Les dizaines et
    // les centaines du haut, elles, suffisent.
    const cb = h.entier(1, 7), ca = h.entier(cb + 1, 9);
    const db = h.entier(0, 7), da = h.entier(db + 1, 9);
    const ua = h.entier(0, 8), ub = h.entier(ua + 1, 9);
    return { a: 100 * ca + 10 * da + ua, b: 100 * cb + 10 * db + ub };
  },
  construire({ a, b }) {
    const [ca, da, ua] = chiffres(a), [cb, db, ub] = chiffres(b);
    return {
      enonce: `Calcule ${a} − ${b}.`,
      figure: null,
      attendu: entier(a - b),
      erreurs: [
        { code: "PETIT_DU_GRAND", valeur: nombre(100 * (ca - cb) + 10 * (da - db) + (ub - ua)), message: `Dans les unités, tu as fait ${ub} − ${ua}. C'est ${ua} − ${ub} : on casse une dizaine, ${10 + ua} − ${ub} = ${10 + ua - ub}.` },
        { code: "RETENUE", valeur: nombre(a - b + 10), message: `Tu as cassé une dizaine pour les unités, mais tu ne l'as pas enlevée des dizaines.` },
      ],
    };
  },
};

const MULTIPLICATION = {
  id: "ce2-multiplication", nom: "Multiplier par un chiffre", notion: "multiplication", modes: ["saisie"], facons: ["trous"],
  libelles: { UNITES: "seules les unités multipliées", RETENUE: "la retenue oubliée" },
  tirer(h) { return { n: h.entier(1, 4) * 10 + h.entier(1, 9), k: h.entier(2, 5) }; },
  construire({ n, k }) {
    const d = Math.floor(n / 10), u = n % 10;
    const erreurs = [
      { code: "UNITES", valeur: nombre(10 * d + k * u), message: `Tu n'as multiplié que les unités. Les ${pluriel(d, "dizaine")} aussi : ${k} × ${10 * d} = ${k * 10 * d}.` },
    ];
    if (k * u >= 10) erreurs.push({ code: "RETENUE", valeur: nombre(10 * k * d + ((k * u) % 10)), message: `Tu as oublié la retenue : ${k} × ${u} = ${k * u}, on écrit ${(k * u) % 10} et on retient ${Math.floor((k * u) / 10)}.` });
    return { enonce: `Calcule ${n} × ${k}.`, figure: null, attendu: entier(n * k), erreurs };
  },
};

// ---- La numération ----

// Les six ordres possibles des trois rangs, dans la phrase : 0 est l'ordre du nombre.
const ORDRES = [["c", "d", "u"], ["c", "u", "d"], ["d", "c", "u"], ["d", "u", "c"], ["u", "c", "d"], ["u", "d", "c"]];

const ECRIRE = {
  id: "ce2-ecrire-nombre", nom: "Écrire un nombre en chiffres", notion: "entiers", modes: ["saisie"], facons: ["trous"],
  libelles: { ORDRE: "les chiffres dans l'ordre de la phrase", SANS_ZERO: "le zéro des dizaines oublié" },
  tirer(h) { return { c: h.entier(1, 9), d: h.choisir([0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), u: h.entier(1, 9), ordre: h.entier(0, ORDRES.length - 1) }; },
  construire({ c, d, u, ordre }) {
    const n = 100 * c + 10 * d + u;
    if (d === 0) {
      return {
        enonce: `Écris en chiffres le nombre qui a ${pluriel(c, "centaine")} et ${pluriel(u, "unité")}.`,
        figure: null,
        attendu: entier(n),
        erreurs: [{ code: "SANS_ZERO", valeur: nombre(10 * c + u), message: "Il n'y a pas de dizaine : on écrit un 0 à sa place, entre les centaines et les unités." }],
      };
    }
    const valeur = { c, d, u }, mot = { c: "centaine", d: "dizaine", u: "unité" };
    const rangs = ORDRES[ordre];
    const morceaux = rangs.map((r) => pluriel(valeur[r], mot[r]));
    const erreurs = [];
    if (ordre !== 0) erreurs.push({ code: "ORDRE", valeur: nombre(Number(rangs.map((r) => valeur[r]).join(""))), message: "Tu as écrit les chiffres dans l'ordre de la phrase. On écrit d'abord les centaines, puis les dizaines, puis les unités." });
    return {
      enonce: `Écris en chiffres le nombre qui a ${morceaux[0]}, ${morceaux[1]} et ${morceaux[2]}.`,
      figure: null,
      attendu: entier(n),
      erreurs,
    };
  },
};

const COMBIEN_DE = {
  id: "ce2-dizaines", nom: "Le nombre de dizaines, de centaines", notion: "entiers", modes: ["saisie"], facons: ["trous"],
  libelles: { CHIFFRE: "le chiffre au lieu du nombre" },
  tirer(h) { return h.entier(0, 1) === 0 ? { rang: "dizaines", n: h.entier(120, 999) } : { rang: "centaines", n: h.entier(1200, 9999) }; },
  construire({ rang, n }) {
    const taille = rang === "dizaines" ? 10 : 100;
    const combien = Math.floor(n / taille), chiffre = combien % 10;
    return {
      enonce: `Combien y a-t-il de ${rang} dans ${ecrit(n)} ?`,
      figure: null,
      attendu: entier(combien),
      erreurs: [
        { code: "CHIFFRE", valeur: nombre(chiffre), message: `Tu as donné le chiffre des ${rang}. Le nombre de ${rang} compte toutes celles qu'il y a : ${ecrit(n)}, c'est ${ecrit(combien)} ${rang} et ${n % taille} de plus.` },
      ],
    };
  },
};

// ---- Les petits problèmes ----

// Des groupes égaux : [le groupe au pluriel, ce qu'il contient au pluriel].
const GROUPES = [["boîtes", "crayons"], ["sachets", "billes"], ["rangées", "chaises"], ["paquets", "cartes"]];

const GROUPES_EGAUX = {
  id: "ce2-probleme-groupes", nom: "Problème : des groupes égaux", notion: "multiplication", modes: ["saisie"], facons: ["trous"],
  libelles: { ADDITION: "les deux nombres ajoutés" },
  tirer(h) { return { s: h.entier(0, GROUPES.length - 1), k: h.entier(3, 9), n: h.entier(2, 9) }; },
  construire({ s, k, n }) {
    const [groupe, objet] = GROUPES[s];
    return {
      enonce: `Il y a ${k} ${groupe} de ${n} ${objet}. Combien de ${objet} en tout ?`,
      figure: null,
      attendu: entier(k * n),
      erreurs: [
        { code: "ADDITION", valeur: nombre(k + n), message: `Tu as ajouté ${k} et ${n}. ${k} ${groupe} de ${n}, c'est ${k} fois ${n} : ${k} × ${n}.` },
      ],
    };
  },
};

const PARTAGE = {
  id: "ce2-probleme-partage", nom: "Problème : partager en parts égales", notion: "partage-egal", modes: ["saisie"], facons: ["trous"],
  libelles: { SOUSTRACTION: "le nombre d'enfants enlevé", MULTIPLICATION: "multiplié au lieu de partager" },
  tirer(h) { return { k: h.entier(2, 6), q: h.entier(2, 9) }; },
  construire({ k, q }) {
    const n = k * q;
    return {
      enonce: `On partage ${n} billes entre ${k} enfants, en parts égales. Combien de billes a chaque enfant ?`,
      figure: null,
      attendu: entier(q),
      erreurs: [
        { code: "SOUSTRACTION", valeur: nombre(n - k), message: `Tu as enlevé ${k}. Partager entre ${k}, c'est chercher le nombre qui, ${k} fois, fait ${n}.` },
        { code: "MULTIPLICATION", valeur: nombre(n * k), message: `Tu as multiplié. Quand on partage, chacun en a moins qu'il n'y en avait en tout.` },
      ],
    };
  },
};

const ECART = {
  id: "ce2-probleme-ecart", nom: "Problème : combien de plus ?", notion: "addition-soustraction", modes: ["saisie"], facons: ["trous"],
  libelles: { ADDITION: "ajouté au lieu de chercher l'écart" },
  tirer(h) {
    const p1 = h.entier(0, PRENOMS.length - 1);
    return { p1, p2: (p1 + h.entier(1, PRENOMS.length - 1)) % PRENOMS.length, a: h.entier(15, 60), ecart: h.entier(8, 40) };
  },
  construire({ p1, p2, a, ecart }) {
    const b = a + ecart;
    return {
      enonce: `${PRENOMS[p1]} a ${a} images. ${PRENOMS[p2]} en a ${b}. Combien d'images ${PRENOMS[p2]} a-t-il ou a-t-elle de plus que ${PRENOMS[p1]} ?`,
      figure: null,
      attendu: entier(ecart),
      erreurs: [
        { code: "ADDITION", valeur: nombre(a + b), message: `Tu as ajouté. « De plus », c'est l'écart entre les deux : ce qu'il faut ajouter à ${a} pour arriver à ${b}.` },
      ],
    };
  },
};

// Les douze gabarits, thème par thème.
export const GABARITS_CE2 = [
  TABLE, DOUBLE, MOITIE, COMPLEMENT,
  ADDITION, SOUSTRACTION, MULTIPLICATION,
  ECRIRE, COMBIEN_DE,
  GROUPES_EGAUX, PARTAGE, ECART,
];

// Un gabarit par son identifiant.
export const GABARIT_CE2 = Object.fromEntries(GABARITS_CE2.map((g) => [g.id, g]));
