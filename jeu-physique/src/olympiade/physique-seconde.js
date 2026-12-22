/*
  LES GABARITS DE PHYSIQUE DE SECONDE : LE PROGRAMME « PHYSIQUE-2NDE » DE « MA SÉANCE »
  ====================================================================================
  V2-E·a (22 décembre 2026, PROCHAINE-TRANCHE.md ; la réflexion : V2E-OLYMPIADE-REFLEXION.md).
  Jusqu'ici, « Ma séance » n'entraînait que les maths ; l'entraînement de physique ne vivait que dans
  l'ancienne appli (les Problèmes et les Gestes : olympiade/client/js/gabarits-physique.js). Voici les
  premiers gabarits de physique AU MOULE DU JEU, pour Côme (2nde).

  LE MOULE est celui de gabarits.js, comme les vecteurs et la 4e : tirer(h) → construire(c) →
  { enonce, figure, attendu, erreurs }, avec demarches(c) (la chasse à l'erreur), libelles (la page du
  parent) et les messages de chasse (« Ce calcul… »). La réponse est TAPÉE : modes = ["saisie"].

  UNE RÉPONSE DE PHYSIQUE EST UN NOMBRE AVEC SON UNITÉ. L'énoncé impose l'unité (« en m/s ») ; la séance
  l'écrit après la case (« v = ☐ m/s », mesure(…) dans gabarits.js) ; Giac vérifie la valeur EXACTEMENT
  dans cette unité, comme pour les maths : 19,6 est juste pour ½ × 9,8 × 2², 19,5 ne l'est pas, et une
  valeur approchée d'une fraction (0,33 pour 1/3) se réécrit en valeur exacte. On ne tape pas l'unité :
  le clavier mathématique refuse les lettres, et une unité mal convertie donne de toute façon un autre
  nombre. Ces erreurs-là (des grammes gardés, des millisecondes, un facteur 3,6 à l'envers) sont des
  ERREURS CONNUES, nommées comme les autres : ce sont les plus fréquentes en physique.

  LES TABLES D'ERREURS viennent de l'ancienne appli quand elles collent, avec leurs codes : le carré et
  le demi de la chute libre (DEMI_OUBLIE, CARRE_OUBLIE, CARRE_SUR_PRODUIT, CARRE_DU_DEMI), les unités
  (KMH_MS_INVERSE, PUISSANCE_DIX, MS_S), le produit et le quotient (QUOTIENT_INVERSE,
  PRODUIT_AU_LIEU_QUOTIENT, QUOTIENT_AU_LIEU_PRODUIT). Les autres sont neuves.

  LES GESTES DE L'APPLI (« gestes ») : deux gabarits sont la suite directe d'un gabarit de l'ancienne
  appli, la hauteur de chute (GH_CHUTE_Z, le geste G_CARRE) et les km/h (GN_KMH_MS et GN_MS_KMH, le geste
  G_UNITES). Une réponse est alors rangée AUSSI sous le code du geste de l'appli : la progression de
  Côme se continue d'un côté à l'autre (le plan du 09/12 garde la structure « competences » partagée).

  LES NOTIONS : chaque gabarit s'accroche à une notion touchée par une étape du parcours de physique-chimie
  de seconde (../parcours/seconde-physique-chimie.js) ; un essai le vérifie. Une notion de 2de ne
  s'entraîne qu'une fois découverte (une étape traversée la touche) ; une notion du collège est déjà
  connue d'un élève de 2nde (gabaritsEntrainables, dans ../seance/aujourdhui.js).

  LES NOMBRES : tous les coefficients tirés sont des ENTIERS (une durée de 0,04 s est tirée « 4 », en
  centièmes) : les démarches calculent exactement (dec(…), dans demarches.js), et la recopie de la chasse
  (un nombre décalé de 1) reste un nombre de même sorte.

  Les identifiants sont posés une fois pour toutes : on en AJOUTE, on n'en renomme jamais (la
  progression de l'enfant range ses réponses sous ces noms). Vérifié par physique-seconde.test.js.
*/
import { nombre, fraction, mesure } from "./gabarits.js";
import { nb, dec, plus, moins, fois, sur, carre } from "./demarches.js";
import { decimalLatex } from "./quatrieme.js";

// Les façons de répondre : les cases, ou la chasse à l'erreur (chaque gabarit a ses démarches). Pas de
// tuiles : la réponse est UN nombre, et choisir un nombre parmi des tuiles serait un QCM, que la séance
// réserve à la chasse (la même règle que la distance des vecteurs, ../seance/modes.js).
const FACONS = Object.freeze(["trous", "chasse"]);

// ---- Écrire les nombres ----

// Une fraction num/den a-t-elle une écriture décimale qui s'arrête ? (Son dénominateur réduit ne se
// divise que par 2 et par 5.)
function seTermine(num, den) {
  const pgcd = (a, b) => (b === 0 ? Math.abs(a) : pgcd(b, a % b));
  let d = den / (pgcd(num, den) || 1);
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  return d === 1;
}

/*
  La valeur exacte num/den, comme les gabarits l'écrivent.
  Reçoit : un numérateur et un dénominateur entiers.
  Renvoie : nombre(…) : la valeur « 98/5 » pour Giac, écrite « 19{,}6 » à l'écran quand elle a une
            écriture décimale finie ; sinon la fraction (« 1/3 », dessinée en fraction).
*/
function exact(num, den) {
  return seTermine(num, den) ? nombre(fraction(num, den), decimalLatex(num, den)) : nombre(fraction(num, den));
}

// Un décimal num/den, écrit à la française pour un énoncé : d(98, 10) → « 9{,}8 ».
const d = (num, den = 1) => decimalLatex(num, den);

// Une démarche qui répond par un nombre.
const enNombre = (valeur) => ({ sorte: "nombre", valeur });
// Le demi, ½, dans une démarche.
const demi = () => sur(nb(1), nb(2));

// ---- Les transformations physiques : l'énergie de fusion ----

const PHY_FUSION = {
  id: "phy-fusion", nom: "L'énergie pour fondre la glace", notion: "energie-changement-d-etat", modes: ["saisie"], facons: FACONS,
  libelles: { GRAMMES: "la masse laissée en grammes", QUOTIENT_AU_LIEU_PRODUIT: "L divisé par m au lieu de multiplier", DIVISE_PAR_L: "m divisé par L au lieu de multiplier" },
  demarches({ m }) {
    return {
      juste: { expression: enNombre(fois(dec(m, 3), nb(334))), pourquoi: "la masse en kilogrammes, multipliée par l'énergie de fusion d'un kilogramme." },
      GRAMMES: { expression: enNombre(fois(nb(m), nb(334))), nom: "la masse laissée en grammes." },
      QUOTIENT_AU_LIEU_PRODUIT: { expression: enNombre(sur(nb(334), dec(m, 3))), nom: "l'énergie de fusion divisée par la masse." },
      DIVISE_PAR_L: { expression: enNombre(sur(dec(m, 3), nb(334))), nom: "la masse divisée par l'énergie de fusion." },
    };
  },
  // m, en grammes : la réponse a au plus trois chiffres après la virgule.
  tirer(h) { return { m: h.choisir([10, 20, 25, 40, 50, 100, 150, 200, 250, 500]) }; },
  construire({ m }) {
    const kg = d(m, 1000);
    return {
      enonce: `Pour fondre 1 kg de glace à 0 °C, il faut $L = 334$ kJ. Quelle énergie $Q$ faut-il pour fondre un glaçon de $${m}$ g ? Réponds en kilojoules (kJ).`,
      figure: null,
      attendu: mesure(exact(334 * m, 1000), "Q", "kJ"),
      erreurs: [
        { code: "GRAMMES", valeur: exact(334 * m, 1), message: `Tu as gardé les grammes : $${m}$ g $= ${kg}$ kg. Avec $Q = m \\times L$ et L en kJ par kilogramme, la masse est en kilogrammes. (Ton nombre est l'énergie en joules.)`, chasse: `Ce calcul garde les grammes : $${m}$ g $= ${kg}$ kg. Avec L en kJ par kilogramme, la masse est en kilogrammes.` },
        { code: "QUOTIENT_AU_LIEU_PRODUIT", valeur: exact(334 * 1000, m), message: "L'énergie est proportionnelle à la masse : $Q = m \\times L$, un produit. Deux fois plus de glace, deux fois plus d'énergie.", chasse: "Ce calcul divise L par la masse. L'énergie est proportionnelle à la masse : $Q = m \\times L$." },
        { code: "DIVISE_PAR_L", valeur: exact(m, 334 * 1000), message: "On ne divise pas : $Q = m \\times L$, la masse multipliée par l'énergie d'un kilogramme.", chasse: "Ce calcul divise la masse par L : c'est $Q = m \\times L$, un produit." },
      ],
    };
  },
};

// ---- Décrire un mouvement : la vitesse moyenne, les km/h ----

const PHY_VITESSE_MOYENNE = {
  id: "phy-vitesse-moyenne", nom: "La vitesse entre deux images", notion: "vitesse-positions", modes: ["saisie"], facons: FACONS,
  libelles: { CENTIMETRES: "la distance laissée en centimètres", PRODUIT_AU_LIEU_QUOTIENT: "d × Δt au lieu de d ÷ Δt", QUOTIENT_INVERSE: "Δt ÷ d au lieu de d ÷ Δt" },
  demarches({ cm, centiemes }) {
    return {
      juste: { expression: enNombre(sur(dec(cm, 2), dec(centiemes, 2))), pourquoi: "la distance en mètres divisée par la durée en secondes." },
      CENTIMETRES: { expression: enNombre(sur(nb(cm), dec(centiemes, 2))), nom: "la distance laissée en centimètres." },
      PRODUIT_AU_LIEU_QUOTIENT: { expression: enNombre(fois(dec(cm, 2), dec(centiemes, 2))), nom: "la distance multipliée par la durée." },
      QUOTIENT_INVERSE: { expression: enNombre(sur(dec(centiemes, 2), dec(cm, 2))), nom: "la durée divisée par la distance." },
    };
  },
  tirer(h) {
    // Δt = 0,02 s, 0,04 s, 0,05 s ou 0,1 s : la vitesse tombe juste. La distance n'est pas égale à Δt
    // en centièmes : sinon la vitesse et son inverse vaudraient 1 tous les deux.
    const centiemes = h.choisir([2, 4, 5, 10]);
    return { cm: h.entierSauf(2, 30, [centiemes]), centiemes };
  },
  construire({ cm, centiemes }) {
    const m = d(cm, 100), dt = d(centiemes, 100);
    return {
      enonce: `Sur une chronophotographie, une balle avance de $${cm}$ cm entre deux images prises à $\\Delta t = ${dt}$ s d'intervalle. Calcule sa vitesse moyenne $v$ entre ces deux images, en m/s.`,
      figure: null,
      attendu: mesure(exact(cm, centiemes), "v", "m/s"),
      erreurs: [
        { code: "CENTIMETRES", valeur: exact(100 * cm, centiemes), message: `Tu as gardé les centimètres : $${cm}$ cm $= ${m}$ m. Pour une vitesse en m/s, la distance est en mètres.`, chasse: `Ce calcul garde les centimètres : $${cm}$ cm $= ${m}$ m. Pour une vitesse en m/s, la distance est en mètres.` },
        { code: "PRODUIT_AU_LIEU_QUOTIENT", valeur: exact(cm * centiemes, 10000), message: "Une vitesse est une distance DIVISÉE par une durée : $v = \\frac{d}{\\Delta t}$.", chasse: "Ce calcul multiplie la distance par la durée. Une vitesse est une distance divisée par une durée : $v = \\frac{d}{\\Delta t}$." },
        { code: "QUOTIENT_INVERSE", valeur: exact(centiemes, cm), message: "Tu as divisé la durée par la distance. La distance est en haut : $v = \\frac{d}{\\Delta t}$.", chasse: "Ce calcul divise la durée par la distance. La distance est en haut : $v = \\frac{d}{\\Delta t}$." },
      ],
    };
  },
};

// Le message des km/h, celui de l'ancienne appli (gabarits-physique.js, MESSAGES_UNITES).
const KMH_MS = "Pour passer des m/s aux km/h, on multiplie par 3,6 ; des km/h aux m/s, on divise par 3,6.";

const PHY_KMH_MS = {
  id: "phy-kmh-ms", nom: "Les km/h et les m/s", notion: "vitesse-positions", modes: ["saisie"], facons: FACONS, gestes: ["G_UNITES"],
  libelles: { KMH_MS_INVERSE: "× 3,6 et ÷ 3,6 inversés", PUISSANCE_DIX: "36 au lieu de 3,6" },
  demarches({ sens, q }) {
    if (sens === "vers-ms") {
      const kmh = 18 * q;
      return {
        juste: { expression: enNombre(sur(nb(kmh), dec(36, 1))), pourquoi: "des km/h aux m/s, on divise par 3,6 (1 km/h, c'est 1 000 m en 3 600 s)." },
        KMH_MS_INVERSE: { expression: enNombre(fois(nb(kmh), dec(36, 1))), nom: "multiplié par 3,6 au lieu de diviser." },
        PUISSANCE_DIX: { expression: enNombre(sur(nb(kmh), nb(36))), nom: "divisé par 36 au lieu de 3,6." },
      };
    }
    const ms = 5 * q;
    return {
      juste: { expression: enNombre(fois(nb(ms), dec(36, 1))), pourquoi: "des m/s aux km/h, on multiplie par 3,6 (1 m/s, c'est 3 600 m en une heure)." },
      KMH_MS_INVERSE: { expression: enNombre(sur(nb(ms), dec(36, 1))), nom: "divisé par 3,6 au lieu de multiplier." },
      PUISSANCE_DIX: { expression: enNombre(fois(nb(ms), nb(36))), nom: "multiplié par 36 au lieu de 3,6." },
    };
  },
  // q de 2 à 6 : 36 à 108 km/h, 10 à 30 m/s (les valeurs de l'ancienne appli), qui tombent juste.
  tirer(h) { return { sens: h.choisir(["vers-ms", "vers-kmh"]), q: h.entier(2, 6) }; },
  construire({ sens, q }) {
    if (sens === "vers-ms") {
      const kmh = 18 * q;
      return {
        enonce: `Une voiture roule à $${kmh}$ km/h. Quelle est sa vitesse en m/s ?`,
        figure: null,
        attendu: mesure(exact(5 * q, 1), "v", "m/s"),
        erreurs: [
          { code: "KMH_MS_INVERSE", valeur: exact(kmh * 36, 10), message: `Tu as multiplié par 3,6. ${KMH_MS}`, chasse: `Ce calcul multiplie par 3,6. ${KMH_MS}` },
          { code: "PUISSANCE_DIX", valeur: exact(kmh, 36), message: "Une puissance de dix s'est perdue en route : on divise par 3,6, pas par 36.", chasse: "Ce calcul divise par 36 : une puissance de dix s'est perdue. On divise par 3,6." },
        ],
      };
    }
    const ms = 5 * q;
    return {
      enonce: `Un cycliste roule à $${ms}$ m/s. Quelle est sa vitesse en km/h ?`,
      figure: null,
      attendu: mesure(exact(18 * q, 1), "v", "km/h"),
      erreurs: [
        { code: "KMH_MS_INVERSE", valeur: exact(ms * 10, 36), message: `Tu as divisé par 3,6. ${KMH_MS}`, chasse: `Ce calcul divise par 3,6. ${KMH_MS}` },
        { code: "PUISSANCE_DIX", valeur: exact(ms * 36, 1), message: "Une puissance de dix s'est perdue en route : on multiplie par 3,6, pas par 36.", chasse: "Ce calcul multiplie par 36 : une puissance de dix s'est perdue. On multiplie par 3,6." },
      ],
    };
  },
};

// ---- Modéliser une action : le poids ----

// Les astres de l'exercice : g en dixièmes de N/kg (la Terre 9,8 ; la Lune 1,6 ; Mars 3,7).
const ASTRES = {
  Terre: { sur: "Sur la Terre", g: 98 },
  Lune: { sur: "Sur la Lune", g: 16 },
  Mars: { sur: "Sur Mars", g: 37 },
};

const PHY_POIDS = {
  id: "phy-poids", nom: "Le poids et la masse", notion: "poids-masse", modes: ["saisie"], facons: FACONS,
  libelles: { GRAMMES: "la masse laissée en grammes", MASSE_POUR_POIDS: "la masse prise pour le poids", QUOTIENT_AU_LIEU_PRODUIT: "m ÷ g au lieu de m × g", G_DE_LA_TERRE: "le g de la Terre ailleurs" },
  demarches({ astre, m }) {
    const g = ASTRES[astre].g;
    const r = {
      juste: { expression: enNombre(fois(dec(m, 3), dec(g, 1))), pourquoi: "la masse en kilogrammes multipliée par g : P = m × g." },
      GRAMMES: { expression: enNombre(fois(nb(m), dec(g, 1))), nom: "la masse laissée en grammes." },
      QUOTIENT_AU_LIEU_PRODUIT: { expression: enNombre(sur(dec(m, 3), dec(g, 1))), nom: "la masse divisée par g." },
    };
    if (astre !== "Terre") r.G_DE_LA_TERRE = { expression: enNombre(fois(dec(m, 3), dec(98, 1))), nom: "le g de la Terre, 9,8, pris ailleurs." };
    return r;
  },
  // m, en grammes, par 50 g : de 100 g à 2 kg.
  tirer(h) { return { astre: h.choisir(["Terre", "Terre", "Lune", "Mars"]), m: 50 * h.entier(2, 40) }; },
  construire({ astre, m }) {
    const { sur: ou, g } = ASTRES[astre];
    const kg = d(m, 1000);
    const erreurs = [
      { code: "GRAMMES", valeur: exact(m * g, 10), message: `Tu as gardé les grammes : $${m}$ g $= ${kg}$ kg. Dans $P = m \\times g$, la masse est en kilogrammes.`, chasse: `Ce calcul garde les grammes : $${m}$ g $= ${kg}$ kg. Dans $P = m \\times g$, la masse est en kilogrammes.` },
      { code: "MASSE_POUR_POIDS", valeur: exact(m, 1000), message: "Le poids n'est pas la masse : c'est une force, en newtons, $P = m \\times g$." },
      { code: "QUOTIENT_AU_LIEU_PRODUIT", valeur: exact(m * 10, 1000 * g), message: "Le poids est un produit : $P = m \\times g$. On ne divise pas.", chasse: "Ce calcul divise la masse par g. Le poids est un produit : $P = m \\times g$." },
    ];
    if (astre !== "Terre") erreurs.push({ code: "G_DE_LA_TERRE", valeur: exact(m * 98, 10000), message: `${ou}, $g = ${d(g, 10)}$ N/kg, pas 9,8 : le poids change d'un astre à l'autre, la masse non.`, chasse: `Ce calcul prend le g de la Terre. ${ou}, $g = ${d(g, 10)}$ N/kg : le poids change d'un astre à l'autre, la masse non.` });
    return {
      enonce: `${ou}, $g = ${d(g, 10)}$ N/kg. Un objet a une masse de $${m}$ g. Calcule son poids $P$, en newtons (N).`,
      figure: null,
      attendu: mesure(exact(m * g, 10000), "P", "N"),
      erreurs,
    };
  },
};

// ---- Le principe d'inertie, la chute : la hauteur de chute ----

const PHY_CHUTE_HAUTEUR = {
  id: "phy-chute-hauteur", nom: "La hauteur de chute", notion: "chute-carre-du-temps", modes: ["saisie"], facons: FACONS, gestes: ["G_CARRE"],
  libelles: { DEMI_OUBLIE: "le ½ oublié", CARRE_OUBLIE: "t au lieu de t²", CARRE_SUR_PRODUIT: "(g·t)² au lieu de g·t²", CARRE_DU_DEMI: "(½·g)² au lieu de ½·g" },
  demarches({ t }) {
    return {
      juste: { expression: enNombre(fois(fois(demi(), dec(98, 1)), carre(nb(t)))), pourquoi: "un demi de g, multiplié par le carré de la durée." },
      DEMI_OUBLIE: { expression: enNombre(fois(dec(98, 1), carre(nb(t)))), nom: "le ½ oublié." },
      CARRE_OUBLIE: { expression: enNombre(fois(fois(demi(), dec(98, 1)), nb(t))), nom: "la durée, pas son carré." },
      CARRE_SUR_PRODUIT: { expression: enNombre(fois(demi(), carre(fois(dec(98, 1), nb(t))))), nom: "g mis au carré avec t." },
      CARRE_DU_DEMI: { expression: enNombre(fois(carre(fois(demi(), dec(98, 1))), carre(nb(t)))), nom: "le ½ et g mis au carré." },
    };
  },
  // t ≥ 2 s : pour t = 1 s, t et t² se confondent (comme dans l'ancienne appli).
  tirer(h) { return { t: h.entier(2, 6) }; },
  construire({ t }) {
    // Les messages de l'ancienne appli (messagesCarre), écrits en LaTeX.
    const loi = "z = \\frac{1}{2} g t^2";
    return {
      enonce: `Une balle lâchée sans vitesse tombe pendant $t = ${t}$ s. Avec $${loi}$ et $g = 9{,}8$ m/s², calcule la hauteur de chute $z$, en mètres.`,
      figure: null,
      attendu: mesure(exact(49 * t * t, 10), "z", "m"),
      erreurs: [
        { code: "DEMI_OUBLIE", valeur: exact(98 * t * t, 10), message: `Le ½ compte : $${loi}$, pas $g t^2$.`, chasse: `Ce calcul oublie le ½ : c'est $${loi}$, pas $g t^2$.` },
        { code: "CARRE_OUBLIE", valeur: exact(49 * t, 10), message: `C'est le carré de la durée qu'il faut : $${loi}$, pas $\\frac{1}{2} g t$.`, chasse: `Ce calcul prend t au lieu de t² : c'est $${loi}$, pas $\\frac{1}{2} g t$.` },
        { code: "CARRE_SUR_PRODUIT", valeur: exact(98 * 98 * t * t, 200), message: `Seule la durée est au carré : $${loi}$, pas $\\frac{1}{2} (g t)^2$.`, chasse: `Ce calcul met g au carré avec t. Seule la durée est au carré : $${loi}$.` },
        { code: "CARRE_DU_DEMI", valeur: exact(49 * 49 * t * t, 100), message: `Le ½ n'est pas au carré : $${loi}$, pas $\\left(\\frac{1}{2} g\\right)^2 t^2$.`, chasse: `Ce calcul met le ½ et g au carré. Le ½ n'est pas au carré : $${loi}$.` },
      ],
    };
  },
};

// ---- Le son : période et fréquence, l'écho ----

const PHY_FREQUENCE = {
  id: "phy-frequence", nom: "Période et fréquence", notion: "signal-periodique", modes: ["saisie"], facons: FACONS,
  libelles: { MS_S: "les millisecondes prises pour des secondes", CONVERSION_INVERSE: "la conversion des ms faite à l'envers", INVERSE_OUBLIE: "l'inverse oublié" },
  demarches({ sens, valeur }) {
    if (sens === "frequence") {
      return {
        juste: { expression: enNombre(sur(nb(1), dec(valeur, 3))), pourquoi: "un sur la période, la période en secondes." },
        MS_S: { expression: enNombre(sur(nb(1), nb(valeur))), nom: "la période laissée en millisecondes." },
        CONVERSION_INVERSE: { expression: enNombre(sur(nb(1), fois(nb(valeur), nb(1000)))), nom: "les millisecondes multipliées par 1 000 au lieu de divisées." },
      };
    }
    return {
      juste: { expression: enNombre(fois(sur(nb(1), nb(valeur)), nb(1000))), pourquoi: "un sur la fréquence donne la période en secondes ; fois 1 000, en millisecondes." },
      MS_S: { expression: enNombre(sur(nb(1), nb(valeur))), nom: "la période laissée en secondes." },
      CONVERSION_INVERSE: { expression: enNombre(sur(sur(nb(1), nb(valeur)), nb(1000))), nom: "les secondes divisées par 1 000 au lieu de multipliées." },
    };
  },
  tirer(h) {
    const sens = h.choisir(["frequence", "periode"]);
    // T, en ms (la fréquence en Hz tombe juste) ; f, en Hz (la période en ms tombe juste).
    return { sens, valeur: sens === "frequence" ? h.choisir([1, 2, 4, 5, 8, 10, 20, 25, 40, 50]) : h.choisir([40, 50, 100, 125, 200, 250, 400, 500, 1000]) };
  },
  construire({ sens, valeur }) {
    if (sens === "frequence") {
      const T = valeur, enS = d(T, 1000);
      return {
        enonce: `Un signal sonore se répète toutes les $T = ${T}$ ms : c'est sa période. Calcule sa fréquence $f$, en hertz (Hz).`,
        figure: null,
        attendu: mesure(exact(1000, T), "f", "Hz"),
        erreurs: [
          { code: "MS_S", valeur: exact(1, T), message: `Tu as gardé les millisecondes : $T = ${T}$ ms $= ${enS}$ s. Avec $f = \\frac{1}{T}$ en hertz, la période est en secondes.`, chasse: `Ce calcul garde les millisecondes : $T = ${T}$ ms $= ${enS}$ s. Avec $f = \\frac{1}{T}$ en hertz, la période est en secondes.` },
          { code: "CONVERSION_INVERSE", valeur: exact(1, T * 1000), message: `Une milliseconde est un millième de seconde : $${T}$ ms $= ${enS}$ s, pas $${T * 1000}$ s.`, chasse: `Ce calcul convertit à l'envers : $${T}$ ms $= ${enS}$ s, pas $${T * 1000}$ s.` },
          { code: "INVERSE_OUBLIE", valeur: exact(T, 1000), message: "La fréquence est l'INVERSE de la période : $f = \\frac{1}{T}$." },
        ],
      };
    }
    const f = valeur;
    return {
      enonce: `Un diapason vibre à la fréquence $f = ${f}$ Hz. Calcule sa période $T$, en millisecondes (ms).`,
      figure: null,
      attendu: mesure(exact(1000, f), "T", "ms"),
      erreurs: [
        { code: "MS_S", valeur: exact(1, f), message: `Tu as trouvé la période en secondes, $\\frac{1}{${f}}$ s. En millisecondes, on multiplie par 1 000.`, chasse: `Ce calcul donne la période en secondes, $\\frac{1}{${f}}$ s. En millisecondes, on multiplie par 1 000.` },
        { code: "CONVERSION_INVERSE", valeur: exact(1, f * 1000), message: "Des secondes aux millisecondes, on multiplie par 1 000 : il y a mille millisecondes dans une seconde.", chasse: "Ce calcul divise par 1 000. Des secondes aux millisecondes, on multiplie par 1 000." },
        { code: "INVERSE_OUBLIE", valeur: exact(f, 1), message: "La période est l'INVERSE de la fréquence : $T = \\frac{1}{f}$." },
      ],
    };
  },
};

const PHY_ECHO = {
  id: "phy-echo", nom: "L'écho et la vitesse du son", notion: "echo-sonar", modes: ["saisie"], facons: FACONS,
  libelles: { ALLER_RETOUR: "l'aller-retour oublié", QUOTIENT_AU_LIEU_PRODUIT: "v ÷ t au lieu de v × t", DOUBLE: "multiplié par 2 au lieu de divisé" },
  demarches({ dixiemes }) {
    return {
      juste: { expression: enNombre(sur(fois(nb(340), dec(dixiemes, 1)), nb(2))), pourquoi: "la vitesse multipliée par la durée donne l'aller et le retour ; on divise par 2." },
      ALLER_RETOUR: { expression: enNombre(fois(nb(340), dec(dixiemes, 1))), nom: "l'aller-retour oublié : c'est deux fois la distance." },
      QUOTIENT_AU_LIEU_PRODUIT: { expression: enNombre(sur(nb(340), dec(dixiemes, 1))), nom: "la vitesse divisée par la durée." },
      DOUBLE: { expression: enNombre(fois(fois(nb(340), dec(dixiemes, 1)), nb(2))), nom: "multiplié par 2 au lieu de divisé." },
    };
  },
  // La durée de l'écho, en dixièmes de seconde : de 0,2 s à 3 s.
  tirer(h) { return { dixiemes: h.entier(2, 30) }; },
  construire({ dixiemes }) {
    const t = d(dixiemes, 10);
    return {
      enonce: `Face à une falaise, tu cries, et tu entends l'écho $${t}$ s plus tard. Le son va à $340$ m/s. À quelle distance $d$ de la falaise es-tu ? Réponds en mètres.`,
      figure: null,
      attendu: mesure(exact(17 * dixiemes, 1), "d", "m"),
      erreurs: [
        { code: "ALLER_RETOUR", valeur: exact(34 * dixiemes, 1), message: `Le son fait l'aller ET le retour : en $${t}$ s, il parcourt $2d$. Donc $d = \\frac{340 \\times t}{2}$.`, chasse: `Ce calcul oublie l'aller-retour : en $${t}$ s, le son parcourt $2d$. Donc $d = \\frac{340 \\times t}{2}$.` },
        { code: "QUOTIENT_AU_LIEU_PRODUIT", valeur: exact(3400, dixiemes), message: "Une distance est une vitesse MULTIPLIÉE par une durée : $d = v \\times t$ (puis divisée par 2 pour l'aller-retour).", chasse: "Ce calcul divise la vitesse par la durée. Une distance est une vitesse multipliée par une durée." },
        { code: "DOUBLE", valeur: exact(68 * dixiemes, 1), message: "Le son parcourt deux fois la distance : on DIVISE par 2, on ne multiplie pas.", chasse: "Ce calcul multiplie par 2. Le son parcourt deux fois la distance : on divise par 2." },
      ],
    };
  },
};

// ---- La lumière : la loi de Snell-Descartes ----
// L'angle de réfraction lui-même ne tombe pas juste (il faudrait un arcsinus, une valeur approchée) :
// l'exercice s'arrête à son SINUS, que Giac vérifie exactement (journal du 22/12/2026, questions).

const PHY_SNELL = {
  id: "phy-snell", nom: "La loi de Snell-Descartes", notion: "loi-de-snell-descartes", modes: ["saisie"], facons: FACONS,
  libelles: { QUOTIENT_INVERSE: "multiplié par n₂ au lieu de divisé", SANS_INDICE: "l'indice du verre oublié" },
  demarches({ n2, s }) {
    return {
      juste: { expression: enNombre(sur(fois(nb(1), dec(s, 1)), dec(n2, 2))), pourquoi: "n₁ sin i₁, divisé par n₂." },
      QUOTIENT_INVERSE: { expression: enNombre(fois(dec(s, 1), dec(n2, 2))), nom: "multiplié par n₂ au lieu de divisé." },
      SANS_INDICE: { expression: enNombre(fois(nb(1), dec(s, 1))), nom: "l'indice du verre oublié : le rayon ne serait pas dévié." },
    };
  },
  // n₂, en centièmes (de 1,2 à 2) ; sin i₁, en dixièmes. La lumière va de l'air dans le verre :
  // sin i₂ reste plus petit que 1.
  tirer(h) { return { n2: h.choisir([120, 125, 150, 160, 200]), s: h.choisir([2, 3, 4, 5, 6, 8, 9]) }; },
  construire({ n2, s }) {
    const n = d(n2, 100), sinus = d(s, 10);
    return {
      enonce: `Un rayon passe de l'air ($n_1 = 1$) dans un verre d'indice $n_2 = ${n}$. L'angle d'incidence $i_1$ a pour sinus $\\sin i_1 = ${sinus}$. Avec $n_1 \\sin i_1 = n_2 \\sin i_2$, calcule $\\sin i_2$, en valeur exacte.`,
      figure: null,
      attendu: mesure(exact(10 * s, n2), "\\sin i_2"),
      explication: "L'angle $i_2$ lui-même ne tombe pas juste : la calculatrice le donne à partir de son sinus.",
      erreurs: [
        { code: "QUOTIENT_INVERSE", valeur: exact(s * n2, 1000), message: `Tu as multiplié par $n_2$. Pour isoler $\\sin i_2$ dans $n_2 \\sin i_2 = n_1 \\sin i_1$, on DIVISE par $n_2$.`, chasse: `Ce calcul multiplie par $n_2$. Pour isoler $\\sin i_2$, on divise par $n_2$.` },
        { code: "SANS_INDICE", valeur: exact(s, 10), message: "Tu as oublié l'indice du verre : $\\sin i_2 = \\sin i_1$, c'est un rayon qui ne serait pas dévié. On divise par $n_2$.", chasse: "Ce calcul oublie l'indice du verre : le rayon ne serait pas dévié. On divise par $n_2$." },
      ],
    };
  },
};

// ---- Signaux et capteurs : les lois des nœuds et des mailles, la loi d'Ohm ----

const PHY_NOEUDS = {
  id: "phy-noeuds", nom: "La loi des nœuds", notion: "loi-des-noeuds-mailles", modes: ["saisie"], facons: FACONS,
  libelles: { SOMME: "I + I₁ au lieu de I − I₁", EGALES: "le courant pris égal dans les deux branches", MOITIE: "le courant partagé en deux moitiés" },
  demarches({ I, I1 }) {
    return {
      juste: { expression: enNombre(moins(nb(I), nb(I1))), pourquoi: "ce qui entre ressort : I = I₁ + I₂, donc I₂ = I − I₁." },
      SOMME: { expression: enNombre(plus(nb(I), nb(I1))), nom: "les deux courants ajoutés." },
      MOITIE: { expression: enNombre(sur(nb(I), nb(2))), nom: "le courant partagé en deux moitiés égales." },
    };
  },
  tirer(h) {
    // I, en mA, par dizaines ; I₁ n'est ni nul, ni tout, ni la moitié.
    const I = 10 * h.entier(10, 50);
    return { I, I1: 10 * h.entierSauf(2, I / 10 - 2, [I / 20]) };
  },
  construire({ I, I1 }) {
    return {
      enonce: `Au nœud N d'un circuit, un courant $I = ${I}$ mA arrive et se partage entre deux branches. Dans la première passe $I_1 = ${I1}$ mA. Calcule l'intensité $I_2$ dans la seconde, en milliampères (mA).`,
      figure: null,
      attendu: mesure(exact(I - I1, 1), "I_2", "mA"),
      erreurs: [
        { code: "SOMME", valeur: exact(I + I1, 1), message: "Au nœud, ce qui entre ressort : $I = I_1 + I_2$. Donc $I_2 = I - I_1$, une soustraction.", chasse: "Ce calcul ajoute les deux courants. Au nœud, $I = I_1 + I_2$ : donc $I_2 = I - I_1$." },
        { code: "EGALES", valeur: exact(I, 1), message: "En dérivation, le courant se partage : $I_2$ n'est pas égal à $I$. (C'est dans un circuit en série que l'intensité est la même partout.)" },
        { code: "MOITIE", valeur: exact(I, 2), message: "Le courant ne se partage pas forcément en deux moitiés : la loi des nœuds dit $I_2 = I - I_1$.", chasse: "Ce calcul partage le courant en deux moitiés égales. La loi des nœuds dit $I_2 = I - I_1$." },
      ],
    };
  },
};

const PHY_MAILLES = {
  id: "phy-mailles", nom: "La loi des mailles", notion: "loi-des-noeuds-mailles", modes: ["saisie"], facons: FACONS,
  libelles: { SOMME: "U_G + U₁ au lieu de U_G − U₁", EGALES: "la tension prise égale à celle du générateur", MOITIE: "la tension partagée en deux moitiés" },
  demarches({ UG, U1 }) {
    return {
      juste: { expression: enNombre(moins(dec(UG, 1), dec(U1, 1))), pourquoi: "en série, les tensions des dipôles s'ajoutent pour faire celle du générateur : U₂ = U_G − U₁." },
      SOMME: { expression: enNombre(plus(dec(UG, 1), dec(U1, 1))), nom: "les deux tensions ajoutées." },
      MOITIE: { expression: enNombre(sur(dec(UG, 1), nb(2))), nom: "la tension partagée en deux moitiés égales." },
    };
  },
  tirer(h) {
    // U_G : 4,5 V, 6 V, 9 V ou 12 V, en dixièmes ; U₁, en dixièmes, ni nulle, ni tout, ni la moitié.
    const UG = h.choisir([45, 60, 90, 120]);
    return { UG, U1: h.entierSauf(5, UG - 5, [UG / 2]) };
  },
  construire({ UG, U1 }) {
    return {
      enonce: `Un générateur de tension $U_G = ${d(UG, 10)}$ V alimente une lampe et une résistance branchées en série. La tension aux bornes de la lampe est $U_1 = ${d(U1, 10)}$ V. Calcule la tension $U_2$ aux bornes de la résistance, en volts (V).`,
      figure: null,
      attendu: mesure(exact(UG - U1, 10), "U_2", "V"),
      erreurs: [
        { code: "SOMME", valeur: exact(UG + U1, 10), message: "En série, les tensions des dipôles s'ajoutent pour faire celle du générateur : $U_G = U_1 + U_2$. Donc $U_2 = U_G - U_1$.", chasse: "Ce calcul ajoute les deux tensions. En série, $U_G = U_1 + U_2$ : donc $U_2 = U_G - U_1$." },
        { code: "EGALES", valeur: exact(UG, 10), message: "En série, la tension du générateur se partage entre les dipôles. (C'est en dérivation que les tensions sont égales.)" },
        { code: "MOITIE", valeur: exact(UG, 20), message: "La tension ne se partage pas forcément en deux moitiés : la loi des mailles dit $U_2 = U_G - U_1$.", chasse: "Ce calcul partage la tension en deux moitiés égales. La loi des mailles dit $U_2 = U_G - U_1$." },
      ],
    };
  },
};

const PHY_OHM = {
  id: "phy-ohm", nom: "La loi d'Ohm", notion: "loi-d-ohm", modes: ["saisie"], facons: FACONS,
  libelles: { MILLIAMPERES: "les milliampères pris pour des ampères", AMPERES: "l'intensité laissée en ampères", QUOTIENT_AU_LIEU_PRODUIT: "R ÷ I au lieu de R × I", PRODUIT_AU_LIEU_QUOTIENT: "U × R au lieu de U ÷ R", QUOTIENT_INVERSE: "la division à l'envers" },
  demarches({ sens, R, X }) {
    if (sens === "tension") {
      return {
        juste: { expression: enNombre(fois(nb(R), dec(X, 3))), pourquoi: "U = R × I, l'intensité en ampères." },
        MILLIAMPERES: { expression: enNombre(fois(nb(R), nb(X))), nom: "l'intensité laissée en milliampères." },
        QUOTIENT_AU_LIEU_PRODUIT: { expression: enNombre(sur(nb(R), dec(X, 3))), nom: "la résistance divisée par l'intensité." },
        QUOTIENT_INVERSE: { expression: enNombre(sur(dec(X, 3), nb(R))), nom: "l'intensité divisée par la résistance." },
      };
    }
    return {
      juste: { expression: enNombre(fois(sur(nb(X), nb(R)), nb(1000))), pourquoi: "I = U ÷ R en ampères ; fois 1 000, en milliampères." },
      AMPERES: { expression: enNombre(sur(nb(X), nb(R))), nom: "l'intensité laissée en ampères." },
      PRODUIT_AU_LIEU_QUOTIENT: { expression: enNombre(fois(nb(X), nb(R))), nom: "la tension multipliée par la résistance." },
      QUOTIENT_INVERSE: { expression: enNombre(sur(nb(R), nb(X))), nom: "la résistance divisée par la tension." },
    };
  },
  tirer(h) {
    const sens = h.choisir(["tension", "intensite"]);
    // « X » : l'intensité en mA (pour trouver U) ou la tension en V (pour trouver I).
    if (sens === "tension") return { sens, R: h.choisir([10, 20, 47, 50, 100, 220, 330, 470]), X: h.choisir([5, 10, 20, 25, 40, 50, 100]) };
    return { sens, R: h.choisir([100, 200, 250, 400, 500, 1000]), X: h.choisir([3, 5, 6, 9, 12]) };
  },
  construire({ sens, R, X }) {
    if (sens === "tension") {
      const enA = d(X, 1000);
      return {
        enonce: `Une résistance $R = ${R}$ Ω est traversée par un courant d'intensité $I = ${X}$ mA. Calcule la tension $U$ à ses bornes, en volts (V).`,
        figure: null,
        attendu: mesure(exact(R * X, 1000), "U", "V"),
        erreurs: [
          { code: "MILLIAMPERES", valeur: exact(R * X, 1), message: `Tu as gardé les milliampères : $${X}$ mA $= ${enA}$ A. Dans $U = R \\times I$, l'intensité est en ampères.`, chasse: `Ce calcul garde les milliampères : $${X}$ mA $= ${enA}$ A. Dans $U = R \\times I$, l'intensité est en ampères.` },
          { code: "QUOTIENT_AU_LIEU_PRODUIT", valeur: exact(R * 1000, X), message: "La loi d'Ohm est un produit : $U = R \\times I$.", chasse: "Ce calcul divise la résistance par l'intensité. La loi d'Ohm est un produit : $U = R \\times I$." },
          { code: "QUOTIENT_INVERSE", valeur: exact(X, 1000 * R), message: "La loi d'Ohm est un produit : $U = R \\times I$, on ne divise pas.", chasse: "Ce calcul divise l'intensité par la résistance. La loi d'Ohm est un produit : $U = R \\times I$." },
        ],
      };
    }
    return {
      enonce: `Une résistance $R = ${R}$ Ω est branchée sous une tension $U = ${X}$ V. Calcule l'intensité $I$ du courant qui la traverse, en milliampères (mA).`,
      figure: null,
      attendu: mesure(exact(1000 * X, R), "I", "mA"),
      erreurs: [
        { code: "AMPERES", valeur: exact(X, R), message: `Tu as trouvé l'intensité en ampères, $\\frac{${X}}{${R}}$ A. En milliampères, on multiplie par 1 000.`, chasse: `Ce calcul donne l'intensité en ampères. En milliampères, on multiplie par 1 000.` },
        { code: "PRODUIT_AU_LIEU_QUOTIENT", valeur: exact(X * R, 1), message: "Pour isoler I dans $U = R \\times I$, on divise : $I = \\frac{U}{R}$.", chasse: "Ce calcul multiplie la tension par la résistance. Pour isoler I dans $U = R \\times I$, on divise : $I = \\frac{U}{R}$." },
        { code: "QUOTIENT_INVERSE", valeur: exact(R, X), message: "Tu as divisé à l'envers : $I = \\frac{U}{R}$, la tension en haut.", chasse: "Ce calcul divise à l'envers : $I = \\frac{U}{R}$, la tension en haut." },
      ],
    };
  },
};

// Les onze gabarits, dans l'ordre des chapitres du parcours de seconde : les transformations
// physiques, le mouvement, les actions, la chute, le son, la lumière, les signaux.
export const GABARITS_PHYSIQUE_SECONDE = [
  PHY_FUSION, PHY_VITESSE_MOYENNE, PHY_KMH_MS, PHY_POIDS, PHY_CHUTE_HAUTEUR,
  PHY_FREQUENCE, PHY_ECHO, PHY_SNELL, PHY_NOEUDS, PHY_MAILLES, PHY_OHM,
];

// Un gabarit par son identifiant.
export const GABARIT_PHYSIQUE_SECONDE = Object.fromEntries(GABARITS_PHYSIQUE_SECONDE.map((g) => [g.id, g]));
