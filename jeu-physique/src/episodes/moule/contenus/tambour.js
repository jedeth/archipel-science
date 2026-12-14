/*
  ÎLE « LE TAMBOUR » : LES FICHES DES ÉTAPES DU COLLÈGE
  ======================================================
  Deux étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt), écrites le 14 décembre
  2026 parce qu'elles manquaient au parcours de physique-chimie de la 4e (chapitre « Le son et la
  lumière ») et à celui de la seconde (chapitre « Le son ») :
    tambour1 « Le riz qui saute » : un son est une vibration qui se propage ;
    tambour6 « L'écho de la falaise » : l'écho, l'aller-retour, le principe du sonar.

  Le fil de l'île : quelque chose tremble (la peau du tambour, une corde, la gorge), l'air passe
  ce tremblement de proche en proche jusqu'au tympan. Le son a une vitesse (340 m/s dans l'air,
  l'étape v4 de l'île du vide le mesure), il rebondit (l'écho), il a une hauteur et une force.
  Les cinq autres étapes, du lycée (la période et la fréquence, la vitesse mesurée, les décibels,
  le timbre, les ultrasons), restent en construction.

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
};
