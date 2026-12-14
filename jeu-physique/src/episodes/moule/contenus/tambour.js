/*
  ÎLE « LE TAMBOUR » : LES FICHES DES ÉTAPES DU COLLÈGE ET DU LYCÉE
  ==================================================================
  Deux étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt), écrites le 14 décembre
  2026 parce qu'elles manquaient au parcours de physique-chimie de la 4e (chapitre « Le son et la
  lumière ») et à celui de la seconde (chapitre « Le son ») :
    tambour1 « Le riz qui saute » : un son est une vibration qui se propage ;
    tambour6 « L'écho de la falaise » : l'écho, l'aller-retour, le principe du sonar.

  Le fil de l'île : quelque chose tremble (la peau du tambour, une corde, la gorge), l'air passe
  ce tremblement de proche en proche jusqu'au tympan. Le son a une vitesse (340 m/s dans l'air,
  l'étape v4 de l'île du vide le mesure), il rebondit (l'écho), il a une hauteur et une force.
  Les cinq autres, du lycée, écrites le même jour pour le parcours de seconde, se jouent dans
  l'atelier du son (src/ateliers/mondes/son.js, un monde neuf, un mode par étape) :
    tambour2 « Le tic-tac » : la période et la fréquence, lues sur l'écran ;
    tambour3 « Le coup de pistolet » : la vitesse du son, d = v × Δt entre deux micros ;
    tambour4 « Le mur du bruit » : les décibels, une échelle qui compte les zéros ;
    tambour5 « La même note, deux voix » : la hauteur et le timbre, le spectre ;
    tambour7 « Ce que l'oreille n'entend pas » : le domaine audible, infrasons et ultrasons.
  Et une étape de la 6e (15 décembre 2026, au matin), au bout de l'île, en dessins et tableau :
    tambour8 « Trois courts, trois longs » : des signaux pour transmettre une information.

  Les films sont écrits par imageDuTambour() et imageDuCri(), une image par instant.
  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Arrondit une coordonnée au dixième, pour des dessins courts à relire.
const n = (x) => Math.round(x * 10) / 10;
// Un nombre écrit à la française, avec une virgule : 0,125.
const fr = (x) => String(x).replace(".", ",");

// ---- Le tambour, de profil, en coupe ---------------------------------------------------------
// La peau va de x = 55 à x = 245, au repos à la hauteur y = 95. Quand elle vibre, elle se bombe :
// « bosse » est l'écart de son milieu (positif : vers le haut). Un trait courbe (une courbe de
// Bézier) suffit : en un point x de la peau, l'écart vaut bosse × 4 × t × (1 − t), où t va de 0 à
// 1 d'un bord à l'autre.
const PEAU = { gauche: 55, droite: 245, y: 95 };
const hauteurDeLaPeau = (x, bosse) => {
  const t = (x - PEAU.gauche) / (PEAU.droite - PEAU.gauche);
  return PEAU.y - bosse * 4 * t * (1 - t);
};
const GRAINS = [118, 150, 182];   // l'abscisse de chaque grain de riz

// Une image du tambour : la caisse, la peau bombée de « bosse », et les grains. « envol » est la
// hauteur des grains au-dessus de la peau au repos ; un grain ne descend jamais sous la peau.
function imageDuTambour(bosse, envol) {
  let svg = `<rect class="q" x="${PEAU.gauche}" y="${PEAU.y}" width="${PEAU.droite - PEAU.gauche}" height="70"/>`;
  svg += `<path class="t epais" d="M${PEAU.gauche} ${PEAU.y}Q150 ${n(PEAU.y - 2 * bosse)} ${PEAU.droite} ${PEAU.y}"/>`;
  for (const x of GRAINS) {
    const y = n(Math.min(hauteurDeLaPeau(x, bosse) - 3, PEAU.y - 3 - envol));
    svg += `<ellipse class="e" cx="${x}" cy="${y}" rx="5" ry="2.5"/>`;
  }
  return svg;
}

// Le film du geste 1 : une image toutes les demi-millisecondes, pendant 24 millisecondes. La peau
// fait un aller-retour en 4 millisecondes (250 par seconde), de moins en moins large ; pendant ce
// temps, les grains, lancés par la première montée, font un seul saut. Le ralenti montre ce que
// l'œil ne voit pas : la peau tremble des dizaines de fois pendant qu'un grain est en l'air.
const IMAGES_DU_TAMBOUR = Array.from({ length: 49 }, (_, i) => {
  const t = i / 2;                                            // en millisecondes
  const bosse = 10 * Math.sin((2 * Math.PI * t) / 4) * (1 - t / 36);
  const envol = 36 * 4 * (t / 24) * (1 - t / 24);             // un saut, en arc, de 0 à 24 ms
  return imageDuTambour(bosse, envol);
});
const LEGENDES_DU_TAMBOUR = Array.from({ length: 49 }, (_, i) => `t = ${fr(i / 2)} ms`);

// La scène : le tambour vu de trois quarts, la baguette qui frappe près du bord, les grains en
// l'air au-dessus du milieu de la peau.
const SCENE_DU_TAMBOUR = {
  type: "dessin",
  vue: [300, 190],
  alt: "Un tambour vu de trois quarts. Une baguette frappe la peau près du bord. Au milieu de la peau, trois grains de riz sautent en l'air.",
  svg: '<path class="p" d="M55 95V160A95 22 0 0 0 245 160V95"/><ellipse class="c" cx="150" cy="95" rx="95" ry="22"/>'
    + '<ellipse class="e" cx="128" cy="62" rx="5" ry="2.5" transform="rotate(-20 128 62)"/><ellipse class="e" cx="150" cy="50" rx="5" ry="2.5" transform="rotate(15 150 50)"/><ellipse class="e" cx="168" cy="66" rx="5" ry="2.5" transform="rotate(30 168 66)"/>'
    + '<ellipse class="e" cx="140" cy="98" rx="5" ry="2.5"/>'
    + '<path class="d" d="M120 84Q118 74 124 70M160 84Q166 76 164 72"/>'
    + '<path class="t epais" d="M286 40L226 90"/><circle class="e" cx="224" cy="92" r="5"/>'
    + '<text x="100" y="30" text-anchor="middle">le riz</text><text x="250" y="24" text-anchor="middle">la baguette</text>',
};

// Le son qui voyage : la peau du tambour, debout à gauche, des ondes dans l'air, une oreille.
// Chaque onde est un arc de cercle, bombé vers la droite.
const onde = (x, opacite) => `<path class="t" opacity="${opacite}" d="M${x} 50A50 50 0 0 1 ${x} 110"/>`;
const VOYAGE_DU_SON = {
  type: "dessin",
  vue: [300, 160],
  alt: "À gauche, un tambour couché, sa peau tournée vers la droite. Des ondes en arc partent de la peau à travers l'air jusqu'à une oreille, à droite ; au fond de l'oreille, le tympan, en rouge.",
  svg: '<rect class="q" x="16" y="45" width="56" height="70"/><path class="t epais" d="M76 40V120"/>'
    + onde(100, 1) + onde(132, 0.8) + onde(164, 0.6) + onde(196, 0.4)
    + '<path class="t epais" d="M262 46C292 46 296 92 270 104C262 108 266 120 254 122"/><path class="t" d="M262 66C276 66 278 84 266 88"/><path class="t t-rouge epais" d="M240 72V88"/>'
    + '<text x="46" y="146" text-anchor="middle">la peau</text><text x="148" y="146" text-anchor="middle">l\'air</text><text x="252" y="146" text-anchor="middle">le tympan</text>',
};

// Deux vibrations côte à côte, la même cadence, deux largeurs : la vague d'un coup doux, celle
// d'un coup fort. Une vague est une ligne brisée de 61 points, y = 80 − A × sin(…).
function vague(x0, amplitude) {
  const points = [];
  for (let i = 0; i <= 60; i++) points.push(`${x0 + 2 * i},${n(80 - amplitude * Math.sin((2 * Math.PI * 2 * i) / 30))}`);
  return `<path class="d" d="M${x0} 80H${x0 + 120}"/><polyline class="t epais" points="${points.join(" ")}"/>`;
}
const DOUX_ET_FORT = {
  type: "dessin",
  vue: [300, 160],
  alt: "Deux vagues, la même cadence. À gauche, un coup doux : la vague s'écarte peu de sa ligne. À droite, un coup fort : elle s'écarte beaucoup plus. Un trait rouge marque cet écart, l'amplitude.",
  svg: vague(20, 10) + vague(160, 35)
    + '<path class="t t-rouge epais" d="M167.5 80V45"/><text class="rouge" x="163" y="38" text-anchor="end">amplitude</text>'
    + '<text x="80" y="146" text-anchor="middle">tu tapes doucement</text><text x="220" y="146" text-anchor="middle">tu tapes fort</text>',
};

// ---- La falaise et l'écho ------------------------------------------------------------------
// Toi à gauche (x = 40), la falaise à droite (son pied à x = 250) : 210 points de dessin pour
// 170 m. Le sol est à y = 140, la mesure de la distance en dessous.
const FALAISE = '<path class="t" d="M10 140H290"/><path class="p" d="M250 140L258 44L290 30V140Z"/>'
  + '<circle class="c" cx="40" cy="92" r="9"/><path class="t epais" d="M40 101V124M40 124L32 140M40 124L48 140M28 110H52"/>'
  + '<path class="t" d="M40 156H250M46 151L40 156L46 161M244 151L250 156L244 161"/><text x="145" y="174" text-anchor="middle">170 m</text>';
// Un front d'onde : un arc bombé vers la droite à l'aller, vers la gauche au retour.
const front = (x, retour) => `<path class="t t-rouge epais" d="M${n(x)} 66A44 44 0 0 ${retour ? 0 : 1} ${n(x)} 126"/>`;
// Une image du film : à l'instant t (en secondes), le cri a parcouru 340 × t mètres. Jusqu'à
// 0,5 s, il va vers la falaise ; ensuite, il en revient. 210 points pour 170 m.
function imageDuCri(t) {
  const metres = 340 * t;
  const x = metres <= 170 ? 40 + (210 * metres) / 170 : 250 - (210 * (metres - 170)) / 170;
  return FALAISE + front(x, metres > 170);
}
// La première et la dernière image sont prises un peu après le cri et un peu avant l'écho, pour
// que l'arc ne recouvre pas ta tête ; les autres, toutes les 0,125 s.
const INSTANTS_DU_CRI = [0.06, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 0.94];
const LEGENDES_DU_CRI = ["tu cries", "t = 0,125 s", "t = 0,25 s", "t = 0,375 s", "t = 0,5 s, la falaise", "t = 0,625 s", "t = 0,75 s", "t = 0,875 s", "l'écho te revient"];

// Le sonar d'un bateau : un bip vers le fond, son écho qui remonte.
const SONAR = {
  type: "dessin",
  vue: [300, 200],
  alt: "Un bateau sur la mer. Sous sa coque, un trait rouge descend jusqu'au fond, l'aller du bip ; un trait bleu remonte, le retour de l'écho. Entre les deux, Δt.",
  svg: '<rect class="eau" x="10" y="50" width="280" height="120"/><path class="p" d="M10 170Q80 160 150 172T290 166V184H10Z"/>'
    + '<path class="e" d="M100 36H200L188 52H112Z"/><rect class="e" x="140" y="22" width="22" height="14"/>'
    + '<path class="t t-rouge epais" d="M138 56V158"/><path class="rouge" d="M132 150L138 162L144 150Z"/>'
    + '<path class="t t-bleu epais" d="M162 162V60"/><path class="bleu" d="M156 68L162 56L168 68Z"/>'
    + '<text x="128" y="112" text-anchor="end">l\'aller</text><text x="172" y="112">le retour</text><text class="gras" x="230" y="34" text-anchor="middle">Δt = 0,4 s</text>',
};

// Ton cri et ses échos sur une ligne du temps : 260 points de dessin pour une seconde.
// ---- L'atelier du son (le lycée : tambour2, 3, 4, 5, 7) -----------------------------------
// Un curseur qu'on traîne sur la glissière du bas, un compteur qui écrit les mesures : voir
// ATELIER.md § 3 undecies et src/ateliers/mondes/son.js. x = 40 + 240 × s.
function oscillo({ son, curseur, reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "son", vue: [320, 280], son, corps: [curseur], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const glisse = (id, nom, x = 40) => ({ id, forme: "disque", x, y: 256, r: 11, classe: "p", nom });
const NOTE = { cle: "note", nom: "La note" };
const DEGRES = { cle: "degres", nom: "L'air" };
const INSTRUMENT = { cle: "instrument", nom: "L'instrument" };
const OREILLE = { cle: "oreille", nom: "L'oreille" };
const OREILLE_A_60_ANS_D_ABORD = { ...OREILLE, valeurs: [{ nom: "à 60 ans", valeur: 2 }, { nom: "toi, à 15 ans", valeur: 1 }, { nom: "le chien", valeur: 3 }, { nom: "l'éléphant", valeur: 4 }] };

const ECHOS = {
  type: "dessin",
  vue: [300, 130],
  alt: "Une ligne du temps de 0 à 1 s. Au tout début, ton cri et l'écho de ta chambre, collés, dans une petite zone de 0 à 0,1 s. Tout au bout, à 1 s, l'écho de la falaise, bien à part.",
  svg: '<rect class="q" x="20" y="48" width="26" height="24"/><path class="t" d="M20 60H280M20 54V66M46 54V66M280 54V66"/>'
    + '<circle class="e" cx="20" cy="60" r="5"/><circle class="rouge" cx="24" cy="60" r="4"/><circle class="rouge" cx="280" cy="60" r="5"/>'
    + '<text class="petit" x="20" y="84" text-anchor="middle">0 s</text><text class="petit" x="52" y="84" text-anchor="middle">0,1 s</text><text class="petit" x="280" y="84" text-anchor="middle">1 s</text>'
    + '<text x="20" y="38">ton cri, et l\'écho de ta chambre</text>'
    + '<text class="petit" x="20" y="108">l\'oreille mêle les deux</text><text class="petit rouge" x="280" y="108" text-anchor="end">l\'écho de la falaise, à part</text>',
};

// tambour8 « Trois courts, trois longs » (15 décembre 2026, au matin : la 6e) : le bateau dans la nuit, SOS en
// éclairs (un temps pour un court, trois pour un long), et deux siècles de messages, de la tour au câble de verre.
const LE_BATEAU_DANS_LA_NUIT = `<path class="eau" d="M0 112q20 -8 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0V150H0Z"/>
      <path class="c" d="M40 92h130l-18 22h-96Z"/>
      <rect class="c" x="78" y="66" width="40" height="26"/>
      <path class="t" d="M98 66V26"/>
      <circle class="jaune" cx="128" cy="74" r="6"/>
      <path class="t t-accent" d="M138 68l26 -8M138 74h30M138 80l26 8"/>
      <path class="c" d="M252 98h48l-6 9h-36Z"/>
      <path class="t" d="M276 98V80"/>
      <text class="petit doux" x="276" y="72" text-anchor="middle">au loin</text>
      <text class="petit doux" x="98" y="18" text-anchor="middle">en panne</text>`;
// Les éclairs de SOS : un court dure un temps (10 de large), un long trois ; un temps éteint entre deux
// signaux d'une lettre, trois entre deux lettres.
const ECLAIRS_DE_SOS = [[20, 1], [40, 1], [60, 1], [100, 3], [140, 3], [180, 3], [240, 1], [260, 1], [280, 1]];
const LE_CODE_SOS = `<path class="t" d="M14 104H296"/>
      ${ECLAIRS_DE_SOS.map(([x, temps]) => `<rect class="jaune" x="${x}" y="92" width="${10 * temps}" height="24"/>`).join("")}
      <text class="gras" x="45" y="70" text-anchor="middle">S</text>
      <text class="gras" x="155" y="70" text-anchor="middle">O</text>
      <text class="gras" x="265" y="70" text-anchor="middle">S</text>
      <text class="petit doux" x="45" y="140" text-anchor="middle">3 courts</text>
      <text class="petit doux" x="155" y="140" text-anchor="middle">3 longs</text>
      <text class="petit doux" x="265" y="140" text-anchor="middle">3 courts</text>`;
const DEUX_SIECLES_DE_MESSAGES = `<path class="t" d="M16 60H304"/>
      ${[40, 120, 200, 280].map((x) => `<circle class="rouge" cx="${x}" cy="60" r="6"/>`).join("")}
      <text class="gras" x="40" y="40" text-anchor="middle">1794</text>
      <text class="gras" x="120" y="40" text-anchor="middle">1844</text>
      <text class="gras" x="200" y="40" text-anchor="middle">1866</text>
      <text class="gras" x="280" y="40" text-anchor="middle">1988</text>
      <text class="petit" x="40" y="88" text-anchor="middle">des bras</text>
      <text class="petit" x="40" y="106" text-anchor="middle">sur des tours</text>
      <text class="petit" x="120" y="88" text-anchor="middle">le courant</text>
      <text class="petit" x="120" y="106" text-anchor="middle">dans un fil</text>
      <text class="petit" x="200" y="88" text-anchor="middle">un câble</text>
      <text class="petit" x="200" y="106" text-anchor="middle">sous la mer</text>
      <text class="petit" x="280" y="88" text-anchor="middle">la lumière</text>
      <text class="petit" x="280" y="106" text-anchor="middle">dans le verre</text>`;

export const ETAPES = {
  // ---- Étape 1 (collège, 4e et seconde) : un son est une vibration qui se propage --------------
  tambour1: {
    accroche: [
      "Tu poses quelques grains de riz au milieu de la peau d'un tambour.",
      "Puis tu frappes la peau près du bord, avec la baguette, loin des grains : ils sautent quand même, et le tambour sonne.",
      "Pourquoi les grains sautent-ils, alors que la baguette ne les a pas touchés ?",
    ],
    figure: SCENE_DU_TAMBOUR,
    pari: {
      reponses: [
        { id: "a", texte: "Le choc les a poussés d'un coup, à travers la peau" },
        { id: "b", texte: "Le bruit souffle sur eux, comme un coup de vent" },
        { id: "c", texte: "La peau tremble, très vite, et les lance" },
      ],
      bonne: "c",
      relectures: {
        a: "Le coup de baguette ne dure qu'un instant, mais la peau, elle, continue de trembler : elle monte et descend des centaines de fois par seconde, et chaque montée relance les grains. C'est pour ça que le son dure après le coup.",
        b: "Le son n'est pas un vent : l'air ne file pas du tambour vers toi. C'est la peau elle-même qui tremble sous les grains : elle monte et descend des centaines de fois par seconde, trop vite pour l'œil, et les lance.",
        c: "Gagné. La peau tremble : elle monte et descend des centaines de fois par seconde, trop vite pour l'œil, et chaque montée lance les grains. Pose le doigt sur la peau : le tremblement s'arrête, et le son aussi.",
      },
    },
    gestes: [
      {
        bouton: "Voir la peau au ralenti",
        figure: {
          type: "film",
          vue: [300, 190],
          duree: 6000,
          images: IMAGES_DU_TAMBOUR,
          legendes: LEGENDES_DU_TAMBOUR,
          alt: "Le tambour en coupe, au ralenti, une image par demi-milliseconde. La peau se bombe vers le haut, puis vers le bas, six fois de suite, de moins en moins ; les trois grains, lancés, font un seul saut.",
        },
        texte: "Ralenti, image par image : ici, la peau fait un aller-retour toutes les 4 millisecondes, 250 par seconde. Ce va-et-vient rapide autour de sa place, c'est une vibration. Pendant que les grains font un seul saut, la peau fait six allers-retours.",
      },
      {
        bouton: "Suivre le son jusqu'à l'oreille",
        figure: VOYAGE_DU_SON,
        texte: "En tremblant, la peau pousse et tire l'air collé contre elle, qui pousse et tire l'air suivant, et ainsi de suite jusqu'à ton oreille. Au fond, le tympan, une fine peau, se met à trembler à son tour. Le son, c'est cette vibration qui se propage : l'air tremble sur place, sans voyager.",
      },
      {
        bouton: "Taper plus fort",
        figure: DOUX_ET_FORT,
        texte: "Tape plus fort : la peau s'écarte davantage de sa place, les grains sautent plus haut, et le son est plus fort. Cet écart de la vibration s'appelle l'amplitude. Ta gorge fait pareil quand tu chantes : pose la main dessus, et tu sens tes cordes vocales vibrer.",
      },
    ],
    aRefaire: "Tends du film alimentaire sur un saladier, bien à plat, et pose dessus quelques grains de riz. Chante une note forte tout près, sans toucher : les grains dansent. Chante plus doucement, puis change de note : dansent-ils autant ? Enfin, chante en posant la main sur ta gorge.",
    defis: [
      {
        type: "nombre",
        consigne: "La peau de ton tambour fait 250 allers-retours chaque seconde. Le son dure 3 secondes. Combien d'allers-retours la peau fait-elle pendant ce temps ?",
        attendu: 750,
        unite: "allers-retours",
        reussi: "Oui : 250 × 3 = 750 allers-retours en 3 secondes, et aucun que ton œil puisse suivre. C'est le nombre d'allers-retours par seconde qui fait la note : plus il est grand, plus le son est aigu.",
        rate: "Chaque seconde, la peau fait 250 allers-retours. Et il y a 3 secondes.",
        indices: {
          "253": "Tu as ajouté 3. La peau fait 250 allers-retours chaque seconde, pendant 3 secondes : 250, trois fois.",
          "83": "Tu as divisé. En 3 secondes, la peau en fait plus qu'en une : 250, trois fois.",
          "250": "250, c'est en une seconde. Le son dure 3 secondes.",
        },
      },
      {
        type: "cocher",
        consigne: "Tu chantes, et ton ami t'entend à l'autre bout de la pièce. Coche tout ce qui a vibré, de ta bouche jusqu'à lui.",
        elements: [
          { id: "a", texte: "Tes cordes vocales, dans ta gorge" },
          { id: "b", texte: "La lumière de la lampe" },
          { id: "c", texte: "L'air de la pièce" },
          { id: "d", texte: "Les yeux de ton ami" },
          { id: "e", texte: "Le tympan de ton ami" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui : tes cordes vocales vibrent, l'air passe la vibration de proche en proche, et le tympan de ton ami vibre à son tour. La lumière et les yeux n'y sont pour rien : il t'entendrait aussi dans le noir.",
        rate: "Suis le son pas à pas : ce qui tremble dans ta gorge, ce qui transporte le tremblement, ce qui le reçoit.",
      },
      {
        type: "choix",
        consigne: "Le piège. Tu tapes sur le tambour, puis beaucoup plus fort. Que devient le son ?",
        reponses: [
          { id: "a", texte: "Plus fort et plus aigu : la peau a plus d'énergie" },
          { id: "b", texte: "Plus fort, mais la même note" },
          { id: "c", texte: "Plus fort et plus grave : la peau va plus loin" },
        ],
        bonne: "b",
        relectures: {
          a: "Plus fort, oui, mais pas plus aigu. La peau s'écarte davantage, l'amplitude grandit ; elle ne tremble pas plus vite pour autant. Or la note dépend du nombre d'allers-retours par seconde : il ne change pas.",
          b: "Oui. Taper plus fort agrandit l'amplitude : la peau s'écarte davantage, le son est plus fort. Mais elle fait toujours autant d'allers-retours par seconde : la note ne change pas. Fort et aigu, ce n'est pas pareil.",
          c: "La peau va plus loin, oui : l'amplitude grandit et le son est plus fort. Mais elle ne tremble pas plus lentement : elle fait toujours autant d'allers-retours par seconde, et c'est ce nombre qui fait la note.",
        },
      },
    ],
    mots: [
      { mot: "Une vibration", texte: "Un va-et-vient très rapide autour d'une place : la peau d'un tambour, une corde de guitare, tes cordes vocales vibrent. Pas de vibration, pas de son." },
      { mot: "La propagation du son", texte: "La vibration passe de proche en proche dans l'air jusqu'au tympan, qui vibre à son tour. L'air tremble sur place : c'est le tremblement qui voyage." },
      { mot: "L'amplitude", texte: "L'écart de la vibration autour de sa place. Plus il est grand, plus le son est fort, et plus les grains de riz sautent haut." },
    ],
  },

  // ---- Étape 6 (collège, 4e et seconde) : l'écho et le principe du sonar ---------------------
  tambour6: {
    accroche: [
      "Tu es face à une falaise, à 170 m. Tu cries « Ohé ! » de toutes tes forces.",
      "Ta voix part, rebondit sur la roche, et te revient. Dans l'air, le son parcourt 340 m chaque seconde.",
      "Au bout de combien de temps entends-tu ton cri revenir ?",
    ],
    figure: { type: "dessin", vue: [300, 180], alt: "Toi à gauche, debout sur le sol ; une haute falaise à droite. Une flèche double entre les deux : 170 m.", svg: FALAISE },
    pari: {
      reponses: [
        { id: "a", texte: "Une seconde" },
        { id: "b", texte: "Une demi-seconde : 170, c'est la moitié de 340" },
        { id: "c", texte: "Tout de suite : le son va bien trop vite" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Ta voix fait l'aller, 170 m, puis le retour, 170 m encore : 340 m en tout. À 340 m chaque seconde, elle revient au bout d'une seconde. Le son qui revient ainsi après avoir rebondi, c'est l'écho.",
        b: "Une demi-seconde, c'est le temps de l'aller : ta voix atteint la falaise. Mais elle doit encore revenir jusqu'à toi, 170 m de plus. Aller et retour, 340 m : une seconde.",
        c: "Le son est rapide, mais pas instantané : 340 m chaque seconde. Pour aller jusqu'à la falaise et revenir, 340 m en tout, il lui faut une seconde entière : assez pour finir ton cri avant que l'écho arrive.",
      },
    },
    gestes: [
      {
        bouton: "Suivre le cri",
        figure: {
          type: "film",
          vue: [300, 180],
          duree: 4000,
          images: INSTANTS_DU_CRI.map(imageDuCri),
          legendes: LEGENDES_DU_CRI,
          alt: "Ton cri, un arc rouge, part de toi, atteint la falaise au bout de 0,5 s, rebondit, et te revient au bout d'une seconde.",
        },
        texte: "Ton cri file vers la falaise : 170 m en une demi-seconde. Il rebondit sur la roche et revient, 170 m encore, une autre demi-seconde. Aller et retour, 340 m : une seconde. Le son renvoyé par un obstacle, c'est l'écho.",
      },
      {
        bouton: "Écouter le fond de la mer",
        figure: SONAR,
        texte: "Un sonar fait pareil sous l'eau, avec des ultrasons, des sons trop aigus pour ton oreille. Il envoie un bip vers le fond et chronomètre l'écho, Δt. Dans l'eau de mer, le son va à environ 1 500 m/s. Profondeur : d = v × Δt ÷ 2 = 1 500 × 0,4 ÷ 2 = 300 m.",
      },
      {
        bouton: "Crier dans ta chambre",
        figure: ECHOS,
        texte: "Dans ta chambre, le mur est à 2 m : ta voix revient en à peine plus d'un centième de seconde. Ton oreille mêle deux sons séparés de moins d'un dixième de seconde. Pour entendre l'écho à part, il faut un aller-retour de 34 m au moins : un mur à 17 m.",
      },
    ],
    aRefaire: "Avec un adulte, trouve un grand mur sans fenêtres, loin des voitures : un gymnase, le fond d'une cour. Frappe une fois dans tes mains, de plus en plus loin du mur, et compte tes grands pas. À partir d'où entends-tu l'écho à part ? Un grand pas fait à peu près un mètre.",
    defis: [
      {
        type: "nombre",
        consigne: "Tu frappes dans tes mains face à une falaise. L'écho revient 3 s plus tard. Dans l'air, le son parcourt 340 m chaque seconde. À quelle distance est la falaise ?",
        attendu: 510,
        unite: "m",
        reussi: "Oui : en 3 s, le son parcourt 340 × 3 = 1 020 m, aller et retour. La falaise est à mi-chemin : 1 020 ÷ 2 = 510 m. C'est la formule du sonar : d = v × Δt ÷ 2.",
        rate: "Calcule d'abord le chemin du son en 3 s. Puis souviens-toi qu'il a fait l'aller et le retour.",
        indices: {
          "1020": "1 020 m, c'est le chemin de l'aller et du retour. La falaise est à mi-chemin : 1 020 ÷ 2.",
          "113": "Tu as divisé 340 par 3. Le son file pendant 3 s : il parcourt 340 × 3, aller et retour.",
          "340": "340 m, c'est le chemin du son en une seconde. Ici, il file pendant 3 s, aller et retour.",
          "170": "170 m, c'est pour un écho d'une seconde. Ici, il revient au bout de 3 s.",
        },
      },
      {
        type: "ranger",
        consigne: "Range dans l'ordre ce que fait le sonar d'un bateau pour mesurer la profondeur.",
        elements: [
          { id: "a", texte: "Il calcule d = v × Δt ÷ 2" },
          { id: "b", texte: "Le bip rebondit sur le fond" },
          { id: "c", texte: "Il envoie un bip d'ultrasons vers le fond" },
          { id: "d", texte: "Il reçoit l'écho et mesure Δt" },
        ],
        ordre: ["c", "b", "d", "a"],
        reussi: "Oui : le bip part, rebondit sur le fond, revient ; le sonar a chronométré l'aller-retour et divise par deux. Le dauphin et la chauve-souris font pareil avec leurs cris d'ultrasons, sans calculatrice.",
        rate: "Suis le bip : il part du bateau, touche le fond, revient. Le calcul vient en dernier, quand Δt est connu.",
      },
      {
        type: "nombre",
        consigne: "Le piège. Le sonar d'un bateau reçoit l'écho du fond 0,2 s après son bip. Quelle est la profondeur ?",
        attendu: 150,
        unite: "m",
        reussi: "Oui : sous l'eau, le son va à environ 1 500 m/s. 1 500 × 0,2 = 300 m aller et retour, donc 150 m de fond. Avec la vitesse du son dans l'air, on trouverait un fond quatre fois trop proche.",
        rate: "Sous l'eau, le son ne va pas à la même vitesse que dans l'air. Puis n'oublie pas l'aller-retour.",
        indices: {
          "34": "Tu as pris 340 m/s, la vitesse du son dans l'air. Sous l'eau, il va bien plus vite : environ 1 500 m/s.",
          "68": "Tu as pris 340 m/s, la vitesse dans l'air, et oublié l'aller-retour. Sous l'eau, le son va à environ 1 500 m/s.",
          "300": "300 m, c'est l'aller et le retour. Le fond est à mi-chemin.",
          "7500": "Tu as divisé 1 500 par 0,2. Le son file pendant 0,2 s : il parcourt 1 500 × 0,2, aller et retour.",
        },
      },
    ],
    mots: [
      { mot: "L'écho", texte: "Le son qui revient après avoir rebondi sur un obstacle. On l'entend à part s'il arrive au moins un dixième de seconde après le cri : un mur à 17 m ou plus." },
      { mot: "L'aller-retour", texte: "L'écho a fait deux fois le chemin. La distance de l'obstacle : d = v × Δt ÷ 2, la vitesse du son fois la durée, divisé par deux." },
      { mot: "Le sonar", texte: "Il envoie des ultrasons, trop aigus pour l'oreille, et chronomètre leur écho pour trouver le fond ou un rocher. Le dauphin et la chauve-souris n'ont pas attendu les sous-marins." },
    ],
  },

  // ---- Étape 2 (seconde) : la période et la fréquence ------------------------------------------
  tambour2: {
    accroche: [
      "Un diapason frappé chante le la. Un micro relié à un écran dessine son son : une vague qui se répète, toujours pareille.",
      "Devant le même micro, une note plus aiguë dessinerait une autre vague.",
      "Laquelle ?",
    ],
    figure: oscillo({ son: { mode: "periode" }, curseur: glisse("m", "le marqueur"), alt: "L'écran d'un oscilloscope, 10 ms de large, un carreau par milliseconde : le signal du diapason, une vague régulière. En bas, la glissière d'un marqueur." }),
    pari: {
      reponses: [
        { id: "a", texte: "Des motifs plus hauts : la vague monte plus haut" },
        { id: "b", texte: "Des motifs plus serrés : il en tient davantage" },
        { id: "c", texte: "Des motifs plus larges : chacun dure plus" },
      ],
      bonne: "b",
      relectures: {
        a: "La hauteur de la vague, c'est l'amplitude : elle dit si le son est fort, pas s'il est aigu. Une note aiguë vibre plus vite : ses motifs sont plus courts, plus serrés, et il en tient davantage sur l'écran.",
        b: "Gagné. Une note aiguë vibre plus vite : chaque motif dure moins longtemps, et il en tient davantage sur l'écran. La note grave, elle, étale ses motifs.",
        c: "C'est l'inverse : un motif plus long, c'est une vibration plus lente, donc une note plus grave. La note aiguë vibre plus vite : ses motifs sont plus courts et plus serrés.",
      },
    },
    gestes: [
      {
        bouton: "Mesurer un motif",
        figure: oscillo({ son: { mode: "periode" }, curseur: glisse("m", "le marqueur"), alt: "L'écran et le signal du diapason ; le marqueur se pose à la fin d'un motif, ou de plusieurs, et le compteur écrit sa place en millisecondes." }),
        texte: "Pose le marqueur à la fin du premier motif, là où la vague repart comme au début : vers 2,25 ms. Mieux, à la fin du quatrième : 9,10 ms, et 9,10 ÷ 4 ≈ 2,27 ms par motif. Cette durée d'un motif, c'est la période T.",
      },
      {
        bouton: "Compter les motifs en une seconde",
        figure: null,
        texte: "Combien de motifs de 2,27 ms tiennent dans une seconde ? 1 ÷ 0,00227 ≈ 440. C'est la fréquence f, en hertz (Hz) : le nombre de motifs par seconde. f = 1 ÷ T : le la du diapason, 440 Hz.",
      },
      {
        bouton: "Changer de note",
        figure: oscillo({ son: { mode: "periode" }, curseur: glisse("m", "le marqueur"), reglages: [NOTE], alt: "L'écran, le marqueur, et un réglage de la note : le diapason, une note grave, une note aiguë." }),
        texte: "La note grave, 220 Hz, étale ses motifs : 4,55 ms chacun, deux fois plus. L'aiguë, 880 Hz, les serre : 1,14 ms. Plus la fréquence est haute, plus le son est aigu : la hauteur d'un son, c'est sa fréquence.",
      },
    ],
    aRefaire: "Sur un téléphone, ouvre une application d'oscilloscope ou d'accordeur (il en existe de gratuites). Chante doucement une note grave devant le micro, puis une aiguë. Les motifs se serrent-ils ? L'accordeur écrit la fréquence en hertz : monte-t-elle ?",
    defis: [
      {
        type: "atelier",
        consigne: "Choisis la note aiguë, puis pose le marqueur à la fin du quatrième motif.",
        figure: oscillo({
          son: { mode: "periode" }, curseur: glisse("m", "le marqueur"), reglages: [NOTE],
          objectif: { corps: "m", mode: "arreter", reglages: { note: 880 }, mesure: { cle: "marqueur", min: 4.5, max: 4.6 } },
          alt: "L'écran, le marqueur à zéro et le réglage de la note ; l'atelier s'ouvre sur le diapason.",
        }),
        reussi: "Oui : quatre motifs en 4,55 ms, un motif en 1,14 ms environ. 1 ÷ 0,00114 ≈ 880 Hz : deux fois la fréquence du la, une octave plus haut.",
        rate: "Choisis « note aiguë », puis compte les motifs depuis le bord gauche : le quatrième finit là où la vague repart pour la cinquième fois.",
      },
      {
        type: "nombre",
        consigne: "Sur un écran, 5 motifs d'un son durent en tout 10 ms. Quelle est sa fréquence ?",
        attendu: 500,
        unite: "Hz",
        reussi: "Oui : T = 10 ÷ 5 = 2 ms, soit 0,002 s, et f = 1 ÷ 0,002 = 500 Hz : 500 motifs chaque seconde.",
        rate: "D'abord la période, la durée d'un motif, en secondes. Puis f = 1 ÷ T.",
        indices: {
          "2": "2 ms, c'est la période. La fréquence, c'est 1 ÷ T, avec T en secondes : 1 ÷ 0,002.",
          "0.5": "1 ÷ 2 = 0,5 : mais 2 ms, c'est 0,002 s. Calcule 1 ÷ 0,002.",
          "0.002": "0,002 s, c'est la période. La fréquence : 1 ÷ 0,002.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Dans un film de requin, deux notes se répondent : mi, 82 Hz, et fa, 87 Hz. Laquelle a la plus longue période ?",
        reponses: [
          { id: "a", texte: "Le fa : 87 est plus grand que 82" },
          { id: "b", texte: "Le mi : moins de motifs par seconde, chacun dure plus" },
          { id: "c", texte: "Aucune : 5 Hz d'écart, c'est la même période" },
        ],
        bonne: "b",
        relectures: {
          a: "Plus de motifs par seconde, ce sont des motifs plus courts : T = 1 ÷ f. Le fa, 87 Hz, a la période la plus courte, 11,5 ms ; le mi, 82 Hz, la plus longue, 12,2 ms.",
          b: "Oui : T = 1 ÷ f. Le mi : 1 ÷ 82 ≈ 12,2 ms ; le fa : 1 ÷ 87 ≈ 11,5 ms. Moins de motifs par seconde, chacun dure plus longtemps : la plus grande fréquence a la plus petite période.",
          c: "Petit écart, mais pas nul : 1 ÷ 82 ≈ 12,2 ms, 1 ÷ 87 ≈ 11,5 ms, assez pour que l'oreille entende deux notes. Le mi, moins de motifs par seconde, a la plus longue période.",
        },
      },
    ],
    mots: [
      { mot: "Un signal périodique", texte: "Un signal dont le même motif se répète, toujours pareil : le son d'un diapason, le tic-tac d'une horloge." },
      { mot: "La période T", texte: "La durée d'un motif, en secondes. À l'écran, on mesure plusieurs motifs et on divise : c'est plus précis." },
      { mot: "La fréquence f", texte: "Le nombre de motifs par seconde, en hertz (Hz) : f = 1 ÷ T. Plus elle est haute, plus le son est aigu : la hauteur d'un son, c'est sa fréquence." },
    ],
  },

  // ---- Étape 3 (seconde) : la vitesse du son -------------------------------------------------
  tambour3: {
    accroche: [
      "Deux micros : l'un tout près de toi, l'autre à 100 mètres. Tu frappes un grand coup dans tes mains, à côté du premier.",
      "Sur l'écran, le claquement arrive au second micro un peu après le premier : le son a mis du temps à faire le chemin.",
      "Combien de mètres parcourt-il en une seconde ?",
    ],
    figure: oscillo({ son: { mode: "retard" }, curseur: glisse("d", "le second micro", 100), alt: "Des mains qui claquent et un micro à gauche, un second micro à 100 m. Un front de son file de l'un à l'autre ; en bas, l'écran montre les deux signaux, décalés." }),
    pari: {
      reponses: [
        { id: "a", texte: "Une trentaine, la vitesse d'une voiture sur la route" },
        { id: "b", texte: "Environ 340 : un kilomètre en 3 secondes" },
        { id: "c", texte: "Environ 300 000 kilomètres, comme la lumière" },
      ],
      bonne: "b",
      relectures: {
        a: "Bien plus : le son ne met que 0,291 s pour 100 m. 100 ÷ 0,291 ≈ 344 m/s, plus de 1 200 km/h. Une voiture à 30 m/s ne ferait que 9 m dans le même temps.",
        b: "Gagné. Le son met 0,291 s pour 100 m : 100 ÷ 0,291 ≈ 344 m/s. Dans l'air, il parcourt environ 340 m chaque seconde : un kilomètre en trois secondes.",
        c: "300 000 km/s, c'est la lumière, un million de fois plus rapide. Le son, lui, met 0,291 s pour 100 m : 100 ÷ 0,291 ≈ 344 m/s, environ 340 m chaque seconde.",
      },
    },
    gestes: [
      {
        bouton: "Mesurer le retard",
        figure: oscillo({ son: { mode: "retard" }, curseur: glisse("d", "le second micro", 100), alt: "Le second micro à 100 m ; l'écran montre le retard Δt entre les deux signaux, et le compteur l'écrit au millième de seconde." }),
        texte: "À 100 m, l'écran montre un retard Δt = 0,291 s. La vitesse, c'est la distance divisée par la durée : v = d ÷ Δt = 100 ÷ 0,291 ≈ 344 m/s. Éloigne le second micro : le retard grandit avec la distance, et d ÷ Δt ne change pas.",
      },
      {
        bouton: "Chauffer l'air",
        figure: oscillo({ son: { mode: "retard" }, curseur: glisse("d", "le second micro", 100), reglages: [DEGRES], alt: "Le second micro à 100 m, et un réglage de l'air : à 20 °C, à 0 °C, à 35 °C." }),
        texte: "À 0 °C, le retard passe à 0,302 s : 331 m/s. À 35 °C, 0,284 s : 353 m/s. Le son va un peu plus vite dans l'air chaud : environ 340 m/s, à quelques mètres par seconde près.",
      },
      {
        bouton: "Voir l'éclair, entendre le tonnerre",
        figure: { type: "tableau", entetes: ["", "la lumière", "le son"], lignes: [["sa vitesse", "300 000 km/s", "340 m/s environ"], ["pour 1 km", "3 millionièmes de s", "3 s environ"]], alt: "Un tableau. La lumière va à 300 000 km/s et met 3 millionièmes de seconde pour un kilomètre ; le son va à 340 m/s environ et met environ 3 secondes." },
        texte: "L'éclair et le tonnerre partent ensemble. La lumière arrive tout de suite ; le son prend environ 3 s par kilomètre. Compte les secondes entre l'éclair et le tonnerre, divise par 3 : la distance de l'orage, en kilomètres.",
      },
    ],
    aRefaire: "Avec un ami et un adulte, dans un grand parc. Ton ami claque deux planchettes au rythme d'un métronome réglé sur 120 coups par minute : deux par seconde. Éloigne-toi en le regardant : le bruit se décale. Vers 170 m, chaque coup entendu retombe pile sur un coup vu. Pourquoi ?",
    defis: [
      {
        type: "atelier",
        consigne: "Place le second micro là où le claquement lui arrive une seconde après le premier.",
        figure: oscillo({
          son: { mode: "retard" }, curseur: glisse("d", "le second micro"),
          objectif: { corps: "d", mode: "arreter", mesure: { cle: "retard", min: 0.995, max: 1.005 } },
          alt: "Les deux micros côte à côte, dans l'air à 20 °C ; on éloigne le second, et l'écran montre le retard.",
        }),
        reussi: "Oui : vers 343 m, dans l'air à 20 °C. La distance parcourue en une seconde, c'est justement la vitesse : 343 m/s.",
        rate: "Éloigne le second micro et lis le retard : il te faut 1,000 s, à quelques millièmes près.",
      },
      {
        type: "nombre",
        consigne: "Tu vois l'éclair, puis tu comptes 6 secondes jusqu'au tonnerre. Le son va à 340 m/s. À quelle distance est l'orage ?",
        attendu: 2040,
        unite: "m",
        reussi: "Oui : 340 × 6 = 2 040 m, environ 2 km. Trois secondes par kilomètre : 6 secondes, 2 km, pas 6.",
        rate: "La distance, c'est la vitesse fois la durée : 340 m chaque seconde, pendant 6 s.",
        indices: {
          "6000": "Six kilomètres, c'est trois fois trop : le son ne fait que 340 m chaque seconde. Calcule 340 × 6.",
          "2": "2 km, c'est juste ! Mais la réponse est demandée en mètres.",
          "2.04": "2,04 km, c'est juste ! Mais la réponse est demandée en mètres.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève pose ses micros à 50 m l'un de l'autre et mesure un retard de 0,15 s. Il écrit : v = 0,15 ÷ 50 = 0,003 m/s. Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "C'est juste : le son est lent sur 50 m" },
          { id: "b", texte: "Il a divisé à l'envers : 50 ÷ 0,15 ≈ 333 m/s" },
          { id: "c", texte: "Il fallait multiplier : 50 × 0,15 = 7,5 m/s" },
        ],
        bonne: "b",
        relectures: {
          a: "0,003 m/s, 3 mm par seconde : moins qu'un escargot. La vitesse, c'est la distance divisée par la durée : v = d ÷ Δt = 50 ÷ 0,15 ≈ 333 m/s.",
          b: "Oui : v = d ÷ Δt, la distance sur la durée, comme des km/h sont des kilomètres divisés par des heures. 50 ÷ 0,15 ≈ 333 m/s : environ 340, à la précision de la mesure.",
          c: "d × Δt ne donne pas une vitesse : les unités le disent, des m/s sont des mètres divisés par des secondes. v = d ÷ Δt = 50 ÷ 0,15 ≈ 333 m/s.",
        },
      },
    ],
    mots: [
      { mot: "La vitesse du son", texte: "Dans l'air, environ 340 m/s, un peu plus quand il fait chaud : 331 m/s à 0 °C, 343 m/s à 20 °C." },
      { mot: "La mesurer", texte: "Deux micros à une distance d, un bruit sec ; on lit le retard Δt sur l'écran, et v = d ÷ Δt." },
      { mot: "L'éclair et le tonnerre", texte: "La lumière arrive tout de suite ; le son prend environ 3 s par kilomètre. Les secondes comptées, divisées par 3, donnent les kilomètres." },
    ],
  },

  // ---- Étape 4 (seconde) : les décibels ------------------------------------------------------
  tambour4: {
    accroche: [
      "Un chuchotement : 30 décibels. Une conversation : 60. Un concert : 110.",
      "Le décibel ne compte pas la puissance du son comme un mètre compte des longueurs.",
      "De 30 à 60 dB, combien de fois plus de puissance ?",
    ],
    figure: oscillo({ son: { mode: "decibels" }, curseur: glisse("n", "les sources"), alt: "Une échelle des niveaux sonores, de 0 à 130 dB : un chuchotement à 30, une conversation à 60, une tondeuse à 90. À droite, des haut-parleurs identiques qu'on ajoute avec la glissière." }),
    pari: {
      reponses: [
        { id: "a", texte: "Deux fois : 60, c'est le double de 30" },
        { id: "b", texte: "Trente fois : 30 dB de plus" },
        { id: "c", texte: "Mille fois : chaque 10 dB, dix fois plus" },
      ],
      bonne: "c",
      relectures: {
        a: "Le décibel compte les zéros : + 10 dB, dix fois plus de puissance. De 30 à 60, trois fois + 10 dB : 10 × 10 × 10 = 1 000 fois plus. Doubler la puissance n'ajoute que 3 dB.",
        b: "30 dB d'écart ne font pas 30 fois : + 10 dB, c'est dix fois plus de puissance. Trois fois + 10 dB : 10 × 10 × 10 = 1 000 fois plus.",
        c: "Gagné. + 10 dB, dix fois plus de puissance ; + 30 dB, 10 × 10 × 10 = 1 000 fois. Une conversation porte mille fois la puissance d'un chuchotement. L'échelle compte les zéros.",
      },
    },
    gestes: [
      {
        bouton: "Ajouter des haut-parleurs",
        figure: oscillo({ son: { mode: "decibels" }, curseur: glisse("n", "les sources"), alt: "L'échelle des décibels et les haut-parleurs ; la glissière en ajoute, de 1 à un million, et le compteur écrit le niveau de l'ensemble." }),
        texte: "Un haut-parleur à 60 dB. Deux : la puissance double, 63 dB, pas 120. Dix : 70 dB. Cent : 80 dB. Chaque fois que la puissance est multipliée par 10, le niveau gagne 10 dB.",
      },
      {
        bouton: "Lire l'échelle",
        figure: { type: "tableau", entetes: ["le bruit", "le niveau", "la puissance"], lignes: [["chuchotement", "30 dB", "× 1"], ["conversation", "60 dB", "× 1 000"], ["tondeuse", "90 dB", "× 1 000 000"], ["concert", "110 dB", "× 100 000 000"]], alt: "Un tableau. Chuchotement, 30 dB, puissance × 1 ; conversation, 60 dB, × 1 000 ; tondeuse, 90 dB, × 1 000 000 ; concert, 110 dB, × 100 000 000." },
        texte: "Chaque 10 dB, dix fois plus de puissance. De la conversation (60 dB) au concert (110 dB), 50 dB de plus : 10 × 10 × 10 × 10 × 10, cent mille fois plus de puissance.",
      },
      {
        bouton: "Protéger ses oreilles",
        figure: null,
        texte: "Au-delà de 85 dB, l'oreille s'use si on y reste longtemps, et ce qu'elle perd ne revient pas. À 120 dB, le son fait mal. Au concert, des bouchons d'oreilles ; au casque, le volume jamais à fond.",
      },
    ],
    aRefaire: "Avec une application de sonomètre sur un téléphone, mesure le niveau de ta chambre en silence, d'une conversation, puis d'un aspirateur à 2 m. Note les décibels. De combien de décibels faut-il monter pour dix fois plus de puissance ? Et pour mille fois ?",
    defis: [
      {
        type: "atelier",
        consigne: "Des conversations à 60 dB chacune : combien en faut-il pour atteindre 90 dB, le bruit d'une tondeuse ?",
        figure: oscillo({
          son: { mode: "decibels" }, curseur: glisse("n", "les sources"),
          objectif: { corps: "n", mode: "arreter", mesure: { cle: "niveau", min: 89.9, max: 90.1 } },
          alt: "L'échelle des décibels et un seul haut-parleur, une conversation à 60 dB ; la glissière en ajoute.",
        }),
        reussi: "Oui : 1 000 conversations. + 30 dB, c'est mille fois plus de puissance : 10 × 10 × 10.",
        rate: "Ajoute des sources et regarde le niveau de l'ensemble : il te faut 90 dB tout juste.",
      },
      {
        type: "nombre",
        consigne: "Un concert à 110 dB, une conversation à 60 dB. Combien de fois plus de puissance au concert ?",
        attendu: 100000,
        unite: "fois",
        reussi: "Oui : 50 dB d'écart, cinq fois + 10 dB : 10 × 10 × 10 × 10 × 10 = 100 000 fois plus de puissance.",
        rate: "Compte les dizaines de décibels d'écart : chacune multiplie la puissance par 10.",
        indices: {
          "50": "50, c'est l'écart en décibels. Chaque 10 dB multiplie par 10 : cinq fois de suite.",
          "5": "Cinq fois + 10 dB : c'est 10 multiplié cinq fois par lui-même, pas 5.",
          "500": "50 dB, ce n'est pas 50 × 10 : chaque 10 dB multiplie par 10, cinq fois de suite.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Deux haut-parleurs identiques jouent chacun à 60 dB. Ensemble, quel niveau ?",
        reponses: [
          { id: "a", texte: "120 dB : 60 + 60" },
          { id: "b", texte: "63 dB : la puissance double, + 3 dB" },
          { id: "c", texte: "60 dB : deux sources pareilles, le même niveau" },
        ],
        bonne: "b",
        relectures: {
          a: "Les décibels ne s'additionnent pas. Deux haut-parleurs, c'est deux fois la puissance : + 3 dB, 63 dB. Pour 120 dB, il faudrait un million de haut-parleurs.",
          b: "Oui. Deux sources, deux fois la puissance : + 3 dB seulement. Il faut dix haut-parleurs pour 70 dB, et un million pour 120 dB.",
          c: "Deux sources, c'est deux fois la puissance : le niveau monte, de 3 dB, à 63 dB. Pas jusqu'à 120 pour autant : il y faudrait un million de haut-parleurs.",
        },
      },
    ],
    mots: [
      { mot: "Le décibel (dB)", texte: "L'unité du niveau sonore : 0 dB, le plus faible son audible ; 30, un chuchotement ; 60, une conversation ; 120, la douleur." },
      { mot: "Une échelle qui compte les zéros", texte: "+ 10 dB, dix fois plus de puissance ; + 30 dB, mille fois. Deux sources identiques : + 3 dB seulement." },
      { mot: "Le danger", texte: "Longtemps au-delà de 85 dB, l'oreille s'abîme pour toujours. Des bouchons au concert, le casque jamais à fond." },
    ],
  },

  // ---- Étape 5 (seconde) : la hauteur et le timbre -------------------------------------------
  tambour5: {
    accroche: [
      "Un piano et une flûte jouent le même la, 440 hertz.",
      "Même hauteur, et pourtant tu les reconnais les yeux fermés.",
      "Qu'ont-ils de différent ?",
    ],
    figure: oscillo({ son: { mode: "spectre" }, curseur: glisse("f", "le repère"), alt: "En haut, le signal de la flûte qui joue le la ; en bas, son spectre, une barre par harmonique, de 0 à 4 000 Hz, et un repère qu'on promène." }),
    pari: {
      reponses: [
        { id: "a", texte: "La fréquence : le piano joue un peu plus haut" },
        { id: "b", texte: "La forme du signal : d'autres harmoniques" },
        { id: "c", texte: "Rien d'autre que la force du son" },
      ],
      bonne: "b",
      relectures: {
        a: "Même note, même fréquence : 440 motifs par seconde pour les deux, la même hauteur. Ce qui change, c'est la forme du motif : le piano emmène toute une famille d'harmoniques, la flûte presque aucune.",
        b: "Gagné. Même période, même hauteur, mais pas la même forme de motif. Elle vient du dosage des harmoniques, 880, 1 320 Hz… : c'est le timbre. Le spectre le dessine.",
        c: "Joue-les aussi fort l'un que l'autre : tu les reconnais encore. Même fréquence, même force, mais pas la même forme de motif : c'est le timbre, le dosage des harmoniques.",
      },
    },
    gestes: [
      {
        bouton: "Comparer la flûte et le piano",
        figure: oscillo({ son: { mode: "spectre" }, curseur: glisse("f", "le repère"), reglages: [INSTRUMENT], alt: "Le signal et le spectre, avec un réglage de l'instrument : la flûte, le piano, le diapason, le violon, tous sur le la." }),
        texte: "Le signal de la flûte est presque une vague régulière ; celui du piano, tout bosselé. Leurs motifs durent pareil, 2,27 ms : la même fréquence, 440 Hz, la même note. Seule la forme change.",
      },
      {
        bouton: "Lire le spectre",
        figure: oscillo({ son: { mode: "spectre", instrument: 2 }, curseur: glisse("f", "le repère", 119.2), alt: "Le spectre du piano : des barres à 440, 880, 1 320 Hz et au-delà, de plus en plus basses ; le repère est sur la troisième." }),
        texte: "Le spectre dessine une barre par harmonique : 440, 880, 1 320 Hz… des multiples de la fondamentale, la première, qui donne la hauteur. La hauteur de chaque barre dit le dosage. Promène le repère : entre deux barres, rien.",
      },
      {
        bouton: "Écouter le diapason",
        figure: oscillo({ son: { mode: "spectre", instrument: 3 }, curseur: glisse("f", "le repère"), alt: "Le signal du diapason, une vague parfaitement régulière ; son spectre n'a qu'une barre, à 440 Hz." }),
        texte: "Le diapason n'a qu'une barre, à 440 Hz : un son pur, une vague parfaitement régulière. Les instruments qui jouent le la ont tous cette barre ; ce qu'ils ajoutent par-dessus fait leur voix.",
      },
    ],
    aRefaire: "Avec une application d'analyse du son sur un téléphone (il en existe de gratuites, qui dessinent le spectre), chante doucement un « ou », puis un « i », sur la même note. La première barre reste-t-elle en place ? Et celles du dessus ? Ta bouche change le timbre.",
    defis: [
      {
        type: "atelier",
        consigne: "Une note inconnue, jouée au violon. Place le repère sur sa fondamentale.",
        figure: oscillo({
          son: { mode: "spectre", instrument: 4, fondamentale: 330 }, curseur: glisse("f", "le repère"),
          objectif: { corps: "f", mode: "arreter", mesure: { cle: "frequence", min: 330, max: 330 } },
          alt: "Le signal et le spectre d'une note de violon inconnue ; le repère part de 0 Hz.",
        }),
        reussi: "Oui : 330 Hz, la première barre, qui donne la hauteur : c'est un mi. Les autres, 660, 990, 1 320 Hz…, en sont les multiples.",
        rate: "La fondamentale, c'est la barre la plus à gauche, la plus basse en fréquence ; les autres en sont les multiples.",
      },
      {
        type: "nombre",
        consigne: "La corde la plus grave d'un violon, le sol, a pour fondamentale 196 Hz. Quelle est la fréquence de son harmonique de rang 3 ?",
        attendu: 588,
        unite: "Hz",
        reussi: "Oui : 3 × 196 = 588 Hz. Le spectre de cette note a des barres à 196, 392, 588, 784 Hz…",
        rate: "Les harmoniques sont les multiples de la fondamentale : le rang 3, c'est 3 fois la fondamentale.",
        indices: {
          "199": "Les harmoniques ne s'ajoutent pas : ce sont des multiples. Rang 3 : 3 × 196.",
          "392": "392 = 2 × 196, c'est le rang 2. Le rang 3 : 3 × 196.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Deux sons ont des spectres de même forme, mais toutes les barres de l'un sont deux fois plus hautes. Qu'est-ce qui diffère ?",
        reponses: [
          { id: "a", texte: "La hauteur : des barres plus hautes, un son plus aigu" },
          { id: "b", texte: "Le timbre : le spectre n'est pas le même" },
          { id: "c", texte: "La force : même note, même timbre, plus fort" },
        ],
        bonne: "c",
        relectures: {
          a: "La hauteur se lit sur l'axe des fréquences, pas sur la taille des barres : elles sont aux mêmes places, même fondamentale, même note. Toutes deux fois plus hautes : le même son, en plus fort.",
          b: "Le timbre, c'est le dosage des harmoniques : toutes les barres ont grandi ensemble, le dosage n'a pas changé. Même note, même timbre : le son est seulement plus fort.",
          c: "Oui. Les barres aux mêmes fréquences : même note. Dans les mêmes proportions : même timbre. Toutes plus hautes : un son plus fort. Hauteur, timbre et force se lisent à trois endroits.",
        },
      },
    ],
    mots: [
      { mot: "La fondamentale", texte: "La première fréquence du spectre, la plus basse : elle donne la hauteur de la note. Le la : 440 Hz." },
      { mot: "Les harmoniques", texte: "Les fréquences multiples de la fondamentale : 2 × 440 = 880 Hz, 3 × 440 = 1 320 Hz… Le spectre en dessine une barre chacune." },
      { mot: "Le timbre", texte: "Ce qui distingue deux instruments sur la même note : la forme du signal, c'est-à-dire le dosage des harmoniques. Un diapason n'en a pas : un son pur." },
    ],
  },

  // ---- Étape 7 (seconde) : infrasons et ultrasons --------------------------------------------
  tambour7: {
    accroche: [
      "Un sifflet pour chien siffle si aigu que tu n'entends rien. Le chien, lui, dresse les oreilles.",
      "Ton oreille a un plafond, et celle du chien monte plus haut.",
      "Un sifflet à 25 000 hertz : qui l'entend ?",
    ],
    figure: oscillo({ son: { mode: "audible" }, curseur: glisse("f", "la fréquence", 160), alt: "Une frise des fréquences, de 1 Hz à 1 MHz : les infrasons à gauche, les ultrasons à droite, une bande par oreille (toi, à 60 ans, le chien, l'éléphant) et les cris de la chauve-souris." }),
    pari: {
      reponses: [
        { id: "a", texte: "Toi : 25 000 Hz, c'est juste un son très aigu" },
        { id: "b", texte: "Personne : c'est trop aigu pour toute oreille" },
        { id: "c", texte: "Le chien, pas toi : il entend plus haut" },
      ],
      bonne: "c",
      relectures: {
        a: "Ton oreille s'arrête vers 20 000 Hz, à 15 ans, et ce plafond baisse avec l'âge. 25 000 Hz est au-delà : un ultrason. Le chien, lui, entend jusqu'à 45 000 Hz environ.",
        b: "Trop aigu pour toi, oui : au-dessus de 20 000 Hz, c'est un ultrason. Mais le chien entend jusqu'à 45 000 Hz environ, et la chauve-souris crie vers 100 000 Hz.",
        c: "Gagné. Au-dessus de 20 000 Hz, c'est un ultrason : trop aigu pour ton oreille. Le chien entend jusqu'à 45 000 Hz environ : il dresse les oreilles.",
      },
    },
    gestes: [
      {
        bouton: "Balayer les fréquences",
        figure: oscillo({ son: { mode: "audible" }, curseur: glisse("f", "la fréquence", 160), reglages: [OREILLE], alt: "La frise des fréquences, et un réglage de l'oreille : toi à 15 ans, à 60 ans, le chien, l'éléphant." }),
        texte: "Ton oreille entend de 20 Hz à 20 000 Hz : le domaine audible. En dessous, les infrasons, trop graves, qu'on sent parfois dans le ventre plus qu'on ne les entend. Au-dessus, les ultrasons, trop aigus.",
      },
      {
        bouton: "Vieillir de 45 ans",
        figure: oscillo({ son: { mode: "audible", oreille: 2 }, curseur: glisse("f", "la fréquence", 212), reglages: [OREILLE_A_60_ANS_D_ABORD], alt: "La frise, l'oreille réglée à 60 ans, la fréquence sur 20 000 Hz : à 60 ans, la bande s'arrête bien avant." }),
        texte: "À 60 ans, l'oreille n'entend plus guère au-dessus de 12 000 Hz environ : le plafond baisse avec l'âge, et dès quarante ans on perd le dessus. Le sifflement aigu que tu entends encore, tes grands-parents ne l'entendent plus.",
      },
      {
        bouton: "Se servir des ultrasons",
        figure: { type: "tableau", entetes: ["qui", "la fréquence", "pour quoi faire"], lignes: [["la chauve-souris", "vers 100 000 Hz", "chasser à l'écho"], ["le sonar", "50 000 Hz environ", "trouver le fond"], ["l'échographie", "2 à 15 millions de Hz", "voir dans le corps"]], alt: "Un tableau. La chauve-souris crie vers 100 000 Hz pour chasser à l'écho ; le sonar, 50 000 Hz environ, trouve le fond ; l'échographie, de 2 à 15 millions de hertz, voit dans le corps." },
        texte: "Les ultrasons rebondissent sur les obstacles : la chauve-souris chasse dans le noir à l'écho de ses cris, l'échographie voit un bébé dans le ventre de sa mère. Et l'éléphant appelle en infrasons, que d'autres éléphants entendent à des kilomètres.",
      },
    ],
    aRefaire: "Avec un adulte, ouvre un générateur de sons sur un ordinateur ou un téléphone, volume bas, sans casque. Monte doucement de 8 000 à 20 000 Hz : à partir de quand n'entends-tu plus rien ? Que l'adulte fasse l'essai à son tour : son plafond est-il plus bas que le tien ?",
    defis: [
      {
        type: "atelier",
        consigne: "Choisis le chien, puis trouve un ultrason qu'il entend encore.",
        figure: oscillo({
          son: { mode: "audible" }, curseur: glisse("f", "la fréquence", 160), reglages: [OREILLE],
          objectif: { corps: "f", mode: "arreter", reglages: { oreille: 3 }, mesure: { cle: "frequence", min: 20001, max: 45000 } },
          alt: "La frise des fréquences, la fréquence sur 1 000 Hz, et le réglage de l'oreille ; l'atelier s'ouvre sur ton oreille.",
        }),
        reussi: "Oui : 30 000 Hz, un ultrason, trop aigu pour toi, mais pas pour le chien, qui entend jusqu'à 45 000 Hz environ. C'est la fréquence d'un sifflet pour chien.",
        rate: "Choisis « le chien », puis cherche à droite de 20 000 Hz, dans les ultrasons, sans dépasser le bout de sa bande.",
      },
      {
        type: "nombre",
        consigne: "Une chauve-souris crie à 100 000 Hz. Quelle est la période de son cri, en microsecondes (millionièmes de seconde) ?",
        attendu: 10,
        unite: "µs",
        reussi: "Oui : T = 1 ÷ 100 000 = 0,00001 s, dix millionièmes de seconde : 10 µs. Cent mille motifs en une seconde.",
        rate: "T = 1 ÷ f, en secondes ; puis compte les millionièmes de seconde.",
        indices: {
          "0.00001": "C'est la période en secondes : 0,00001 s. Combien de millionièmes de seconde ?",
          "100000": "100 000, c'est la fréquence. La période : T = 1 ÷ f.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève écrit : « Un infrason, c'est un son trop faible pour qu'on l'entende. » Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "Juste : infra veut dire en dessous, trop faible" },
          { id: "b", texte: "Faux : il est trop grave, sous 20 Hz, même très fort" },
          { id: "c", texte: "Faux : il est trop aigu, au-dessus de 20 000 Hz" },
        ],
        bonne: "b",
        relectures: {
          a: "« En dessous », oui, mais de la fréquence, pas de la force : un infrason vibre moins de 20 fois par seconde. Il peut être très puissant, comme le grondement d'un séisme ou l'appel d'un éléphant.",
          b: "Oui. Infrason et ultrason parlent de la fréquence, pas de la force : sous 20 Hz, trop grave ; au-dessus de 20 000 Hz, trop aigu. Un infrason très puissant reste inaudible : on le sent plutôt.",
          c: "Trop aigu, c'est l'ultrason, au-dessus de 20 000 Hz. L'infrason est trop grave : sous 20 Hz. Les deux parlent de la fréquence, pas de la force du son.",
        },
      },
    ],
    mots: [
      { mot: "Le domaine audible", texte: "De 20 Hz à 20 000 Hz pour une oreille jeune ; le plafond baisse avec l'âge." },
      { mot: "Les infrasons", texte: "Sous 20 Hz : trop graves pour l'oreille, même très forts. L'éléphant s'en sert pour appeler de loin." },
      { mot: "Les ultrasons", texte: "Au-dessus de 20 000 Hz : trop aigus pour toi. Le chien en entend une partie ; la chauve-souris, le sonar et l'échographie s'en servent." },
    ],
  },
  tambour8: {
    accroche: [
      "Un bateau en panne, la nuit, loin de la côte. Pas de réseau pour le téléphone.",
      "À bord : une lampe torche, une corne de brume et une radio.",
      "Avec quoi peut-on appeler à l'aide le bateau qu'on voit au loin ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 150],
      alt: "La mer, la nuit. Un bateau en panne, une lampe allumée sur sa cabine. Au loin, à droite, un autre bateau.",
      svg: LE_BATEAU_DANS_LA_NUIT,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Seulement la radio : une lampe et une corne ne parlent pas" },
        { id: "b", texte: "Avec les trois : la lumière, le son et la radio portent un message" },
        { id: "c", texte: "Seulement la corne : le son porte plus loin que la lumière" },
      ],
      bonne: "b",
      relectures: {
        a: "Une lampe et une corne peuvent parler, si l'on s'est mis d'accord sur un code : trois éclairs courts, trois longs, trois courts, c'est SOS, « au secours », dans le monde entier. La radio aussi, et la lumière, et le son.",
        b: "Gagné. Un signal lumineux, sonore ou radio peut porter le même message, s'il suit un code connu de tous : SOS en morse, trois courts, trois longs, trois courts. En lumière, en son, en ondes radio.",
        c: "La nuit, une lampe se voit de bien plus loin qu'une corne ne s'entend. Et tous les trois peuvent porter le même message, s'il suit un code : SOS en morse, trois courts, trois longs, trois courts.",
      },
    },
    gestes: [
      {
        bouton: "Envoyer SOS",
        figure: {
          type: "dessin",
          vue: [320, 160],
          alt: "SOS en éclairs, sur une ligne de temps : trois éclairs courts pour le S, trois longs pour le O, trois courts pour le S.",
          svg: LE_CODE_SOS,
        },
        texte: "En morse, chaque lettre est une suite de signaux courts et longs. S : trois courts ; O : trois longs. SOS, c'est trois courts, trois longs, trois courts. Avec la lampe, ce sont des éclairs ; avec la corne, des sons ; dans un fil, des passages de courant. Le code reste le même.",
      },
      {
        bouton: "Trier les signaux",
        figure: {
          type: "tableau",
          entetes: ["exemple", "signal", "il dit"],
          lignes: [["feu tricolore", "lumineux", "passe ou arrête-toi"], ["voyant du chargeur", "lumineux", "batterie pleine"], ["sonnerie de l'école", "sonore", "la récré est finie"], ["alarme incendie", "sonore", "sors vite"], ["fil du téléphone fixe", "électrique", "la voix"], ["câble sous la mer", "lumineux", "messages et vidéos"]],
          surligner: [[4, 1], [5, 1]],
          alt: "Un tableau. Le feu tricolore et le voyant du chargeur : des signaux lumineux. La sonnerie de l'école, l'alarme incendie : sonores. Le fil du téléphone : électrique. Le câble sous la mer : lumineux.",
        },
        texte: "Un signal porte une information d'un endroit à un autre. Il peut être lumineux (un feu, un voyant, la lumière dans une fibre de verre), sonore (une sonnerie, une alarme), électrique (le courant dans un fil). Avant, on s'est mis d'accord sur ce qu'il veut dire : c'est le code.",
      },
      {
        bouton: "Remonter le temps",
        figure: {
          type: "dessin",
          vue: [320, 130],
          alt: "Une frise : 1794, des bras sur des tours ; 1844, le courant dans un fil ; 1866, un câble sous la mer ; 1988, la lumière dans le verre.",
          svg: DEUX_SIECLES_DE_MESSAGES,
        },
        texte: "En 1794, des bras articulés en haut de tours, lus à la longue-vue de tour en tour, portent un message de Lille à Paris. En 1844, Samuel Morse l'envoie en courant dans un fil. En 1866, un câble traverse l'Atlantique. Depuis 1988, des fibres de verre y portent des éclairs de lumière.",
      },
    ],
    aRefaire: "Dans une pièce sombre, avec une lampe de poche, envoie SOS à quelqu'un : trois éclairs courts, trois longs, trois courts. Puis inventez un code à vous (un éclair : oui ; deux : non) et essayez-le en sons, en tapant sur la table, les yeux fermés.",
    defis: [
      {
        type: "choix",
        consigne: "Le voyant du chargeur de ton téléphone passe du rouge au vert. Quel signal est-ce, et que dit-il ?",
        reponses: [
          { id: "a", texte: "Un signal sonore : la batterie est vide" },
          { id: "b", texte: "Un signal lumineux : la batterie est chargée" },
          { id: "c", texte: "Un signal électrique : le chargeur est cassé" },
        ],
        bonne: "b",
        relectures: {
          a: "Le voyant ne fait pas de bruit : il s'allume, c'est un signal lumineux. Et le code est simple : rouge, ça charge ; vert, c'est plein.",
          b: "Oui. Un voyant qui change de couleur est un signal lumineux. Le code : rouge, ça charge ; vert, la batterie est pleine.",
          c: "Le courant circule bien dans le chargeur, mais ce que tu vois, c'est de la lumière : un signal lumineux. Vert, d'après le code, veut dire : batterie pleine.",
        },
      },
      {
        type: "nombre",
        consigne: "En morse, un signal court dure 1 temps, un long dure 3 temps, et on laisse 1 temps de silence entre deux signaux d'une même lettre. Combien de temps dure la lettre O, trois longs ?",
        attendu: 11,
        tolerance: 0.5,
        unite: "temps",
        reussi: "Oui : 3 + 1 + 3 + 1 + 3 = 11 temps. Trois longs, et les deux silences entre eux. Le S, trois courts, ne dure que 1 + 1 + 1 + 1 + 1 = 5 temps.",
        rate: "Compte les trois longs, 3 temps chacun, et les silences entre eux : il y en a deux, d'un temps chacun.",
        indices: {
          "9": "Tu as compté les trois longs, mais pas les deux silences entre eux : 3 + 1 + 3 + 1 + 3.",
          "12": "Après le dernier long, la lettre est finie : pas de silence à compter. 3 + 1 + 3 + 1 + 3.",
          "3": "C'est un seul long. La lettre O en a trois, séparés par deux silences.",
          "15": "Entre deux signaux d'une même lettre, le silence ne dure qu'un temps : 3 + 1 + 3 + 1 + 3.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Ta voix part de ton téléphone en signal électrique, traverse la mer en éclairs de lumière dans une fibre, puis sort en son chez ta tante. Le message a-t-il changé en route ?",
        reponses: [
          { id: "a", texte: "Oui : chaque signal le transforme" },
          { id: "b", texte: "Non : le signal change, l'information reste la même" },
          { id: "c", texte: "Il n'arrive pas : la lumière ne peut pas porter une voix" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège. Le signal change trois fois, électrique, lumineux, sonore, mais l'information reste la même : ta tante entend ce que tu as dit. Le code fait passer le message d'un signal à l'autre.",
          b: "Oui. Le signal change, électrique, puis lumineux, puis sonore ; l'information, ce que tu as dit, reste la même. C'est le code qui la fait passer d'un signal à l'autre.",
          c: "La lumière porte très bien une voix, et des vidéos : sous la mer, des fibres de verre portent les appels du monde entier en éclairs de lumière. Le signal change, l'information reste.",
        },
      },
    ],
    mots: [
      { mot: "Un signal", texte: "Ce qui voyage d'un endroit à un autre pour porter une information : de la lumière, un son, un courant électrique, une onde radio." },
      { mot: "Une information", texte: "Ce que le signal veut dire : « au secours », « passe », « batterie pleine ». La même information peut voyager dans des signaux différents." },
      { mot: "Un code", texte: "L'accord passé avant entre celui qui envoie et celui qui reçoit : en morse, trois courts, c'est S ; au feu, le vert, c'est « passe »." },
    ],
  },
};
