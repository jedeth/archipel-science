// Les cartes de la première, lot 11 : la trigonométrie (17 décembre 2026, PROCHAINE-TRANCHE.md de 16 h 30, § E.3, tranche
// P2 de PREMIERE.md). Six cartes, directement au moule de la brique : La grande roue 2 à 7 (le radian, le cercle
// trigonométrique, les valeurs remarquables, cos² + sin² = 1, les fonctions périodiques, amplitude, période et phase).
// Le résumé, l'adresse, la règle, la formule et la pastille sont ceux de claude.ai, mot pour mot ; la compétence, la forme
// d'humour et sa phrase, que le brief ne donnait pas, sont de Claude Code (journal 2026-12-17-confort-et-p2.md). Aucune ref
// (et pas Pokémon, déjà pris deux fois sur le Hasard).
// Les formes : La grande roue avait pince (roue1) ; ses cartes du lycée prennent chiffre, voix, question, absurde, defi et
// annonce, une fois chacune.
// LES PASTILLES SONT RECOUPÉES (17 décembre 2026) : le mot « radian », imprimé le 5 juin 1873 dans les sujets d'examen de
//   James Thomson, frère aîné de Lord Kelvin, à Queen's College, Belfast (MacTutor, « Earliest Known Uses », R ; Nature 83,
//   1910) ; Euler, Introductio in analysin infinitorum, 1748, chapitre VIII, le rayon pris égal à 1 ; Ptolémée, l'Almageste,
//   IIe siècle, la table des cordes, et la corde de l'arc supplémentaire, qui est cos² + sin² = 1 écrit en cordes ; Fourier,
//   Théorie analytique de la chaleur, 1822 ; Fresnel, l'onde lumineuse décrite par son amplitude et sa phase, années 1820.
// LE CRAN 3 : deux couleurs, l'encre et celle de l'île ; la mesure en pointillé violet (classe m) ; un mot au plus par étiquette.
const LYCEE_11 = {};
{
  // Un point à l'angle a (en degrés) sur le cercle de centre (cx ; cy) et de rayon r, dans le sens direct.
  const pt = (cx, cy, r, a) => [r1(cx + r * Math.cos((a * Math.PI) / 180)), r1(cy - r * Math.sin((a * Math.PI) / 180))];
  const cercle = (cx, cy, r) => `<circle class="e" style="fill:none" cx="${cx}" cy="${cy}" r="${r}"/>`;
  const axes = (cx, cy, r) => `<path class="t" d="M${cx - r - 12} ${cy}H${cx + r + 12}M${cx} ${cy + r + 12}V${cy - r - 12}"/>`;

  Object.assign(LYCEE_11, {
    roue: [
      { t: "Le tour en rayons", c: "Mesurer un angle en radians, convertir depuis les degrés", v: "chiffre",
        moule: "brique",
        resume: "On mesure un angle non en degrés mais en rayons posés le long du cercle : un tour entier vaut 2π radians, un demi-tour π. C'est la mesure des maths.",
        adresse: "Le moteur d'un bras robot reçoit ses angles en radians ; c'est l'unité dans laquelle tournent tous les calculs de sa trajectoire.",
        formule: "180^\\circ = \\pi\\ \\text{rad}",
        // Le cercle, un rayon, et l'arc de même longueur que le rayon : un radian. Un tour : 2π.
        f: cercle(110, 100, 62) + `<path class="e" d="M110 100H172"/>` + `<path class="a" d="M172 100A62 62 0 0 0 ${pt(110, 100, 62, 57.3).join(" ")}"/>` +
          `<path class="e" d="M110 100L${pt(110, 100, 62, 57.3).join(" ")}"/>` + F.ronds([[110, 100]], 4, "n") +
          T(142, 116, "r", "s") + T(170, 52, "1 rad", "s") + T(250, 100, "1 tour = 2π", "s") + T(250, 128, "180° = π", "s"),
        r: "Le radian mesure un angle par la longueur d'arc qu'il découpe sur un cercle de rayon 1. Un tour, de longueur 2π, vaut 2π radians ; 180° valent π, 90° valent π/2. On passe des degrés aux radians en multipliant par π/180.",
        p: "Un tour de roue fait 6,28 rayons : six rayons, et un petit bout. Ce petit bout, 0,28, c'est lui qui rend π si célèbre.",
        pastille: "Le mot « radian » apparaît en 1873 chez James Thomson, frère de Lord Kelvin ; mesurer l'angle par l'arc est bien plus ancien." },

      { t: "Le cercle de rayon un", c: "Lire cosinus et sinus sur le cercle trigonométrique", v: "voix",
        moule: "brique",
        resume: "Sur un cercle de rayon 1, un point qui tourne a pour hauteur le sinus de l'angle, pour abscisse le cosinus. Tout l'angle se lit sur ce cercle.",
        adresse: "Un jeu vidéo fait tourner un personnage avec cosinus et sinus : l'abscisse et la hauteur d'un point sur le cercle de rayon un.",
        formule: "M=(\\cos x\\,;\\,\\sin x)",
        // Le cercle de rayon 1, le point M, son abscisse (cos) et sa hauteur (sin), à la couleur de l'île.
        f: axes(110, 100, 72) + cercle(110, 100, 72) + `<path class="e" d="M110 100L${pt(110, 100, 72, 50).join(" ")}"/>` +
          `<path class="a" d="M110 100H${pt(110, 100, 72, 50)[0]}V${pt(110, 100, 72, 50)[1]}"/>` + F.ronds([pt(110, 100, 72, 50)], 6, "f") +
          T(132, 118, "cos x", "s") + T(pt(110, 100, 72, 50)[0] + 24, 80, "sin x", "s") + T(pt(110, 100, 72, 50)[0] + 8, pt(110, 100, 72, 50)[1] - 10, "M", "s") +
          T(118, 20, "1", "s"),
        r: "Le cercle trigonométrique a pour centre O et rayon 1. À un angle x, orienté depuis l'axe des abscisses, on associe le point de coordonnées (cos x ; sin x) : le cosinus est l'abscisse, le sinus la hauteur, et ni l'un ni l'autre ne dépasse 1.",
        p: "« Je suis le point du cercle. Mon abscisse s'appelle cosinus, ma hauteur sinus. Je tourne tant qu'on veut, mais je ne sors jamais du cercle : ni l'un ni l'autre ne dépasse 1. »",
        pastille: "Euler fixe le cercle de rayon 1 comme cadre du sinus et du cosinus (Introductio in analysin infinitorum, 1748)." },

      { t: "Les angles qu'on connaît par cœur", c: "Connaître les valeurs exactes de cos et sin aux angles remarquables", v: "question",
        moule: "brique",
        resume: "Pour quelques angles — 0, π/6, π/4, π/3, π/2 — cosinus et sinus valent exactement 1/2, √2/2, √3/2 ou 1. On les connaît par cœur.",
        adresse: "Une calculatrice donne cos(π/6) ≈ 0,866 ; le cercle, lui, en donne la valeur exacte, √3/2 — la vérité, pas l'arrondi.",
        formule: "\\cos\\dfrac{\\pi}{4}=\\sin\\dfrac{\\pi}{4}=\\dfrac{\\sqrt2}{2}",
        // Le quart de cercle et ses angles ronds, marqués ; à droite, leurs valeurs exactes.
        f: axes(70, 150, 110).replace(/M\d+(\.\d+)? 150H/, "M70 150H") + `<path class="e" style="fill:none" d="M180 150A110 110 0 0 0 70 40"/>` +
          [30, 45, 60].map((a) => `<path class="t" d="M70 150L${pt(70, 150, 110, a).join(" ")}"/>`).join("") +
          F.ronds([0, 30, 45, 60, 90].map((a) => pt(70, 150, 110, a)), 5, "f") +
          T(250, 60, "30° : √3/2 ; 1/2", "s") + T(250, 100, "45° : √2/2 ; √2/2", "s") + T(250, 140, "60° : 1/2 ; √3/2", "s"),
        r: "Les angles 0, π/6 (30°), π/4 (45°), π/3 (60°) et π/2 (90°) ont des cosinus et sinus exacts, qui se retrouvent sur le cercle par Pythagore. Par exemple cos(π/4) = sin(π/4) = √2/2, et cos(π/3) = 1/2. On les range dans un tableau.",
        p: "La calculatrice dit que cos(π/6) vaut 0,866. Le cercle dit √3/2. Lequel des deux dit la vérité, et lequel arrondit ?",
        pastille: "Ces valeurs viennent des tables de cordes de l'Antiquité ; Ptolémée les dresse dans l'Almageste, au IIe siècle." },

      { t: "Toujours un", c: "Utiliser cos² x + sin² x = 1", v: "absurde",
        moule: "brique",
        resume: "Pour tout angle, cosinus au carré plus sinus au carré font 1 : c'est le théorème de Pythagore appliqué au point qui tourne sur le cercle de rayon 1.",
        adresse: "Pour qu'un déplacement garde la même vitesse dans un jeu, le code impose cos²+sin²=1 : la direction reste de longueur un, quel que soit l'angle.",
        formule: "\\cos^2 x+\\sin^2 x=1",
        // Le cercle, le point, le triangle rectangle de côtés cos x et sin x, d'hypoténuse 1.
        f: cercle(120, 110, 80) + `<path class="o" d="M120 110L${pt(120, 110, 80, 40).join(" ")}V110Z"/>` +
          `<path class="e" d="M${pt(120, 110, 80, 40)[0] - 10} 110V100H${pt(120, 110, 80, 40)[0]}"/>` + F.ronds([pt(120, 110, 80, 40)], 6, "f") +
          T(150, 128, "cos x", "s") + T(pt(120, 110, 80, 40)[0] + 26, 88, "sin x", "s") + T(140, 72, "1", "G"),
        r: "Sur le cercle de rayon 1, le point (cos x ; sin x) est à distance 1 de l'origine. Pythagore donne alors cos²x + sin²x = 1, pour tout angle x. C'est l'identité de base de la trigonométrie : connaître l'un donne l'autre, au signe près.",
        p: "Le cosinus et le sinus se disputent le rayon : quand l'un grandit, l'autre rapetisse. Leurs carrés, eux, font toujours 1. Personne n'a jamais gagné.",
        pastille: "Elle découle directement du théorème de Pythagore, appliqué au rayon du cercle ; les tables de cordes grecques la contiennent déjà." },

      { t: "La vague qui revient", c: "Reconnaître une fonction périodique et sa période", v: "defi",
        moule: "brique",
        resume: "Quand la roue tourne, la hauteur de la nacelle monte, descend et recommence : une vague qui se répète. Une fonction périodique reprend ses valeurs tous les T.",
        adresse: "Le courant d'une prise est périodique : sa tension décrit cinquante vagues de sinus par seconde, et c'est ce que montre un oscilloscope.",
        formule: "f(x+T)=f(x)",
        // La roue à gauche ; à droite la hauteur en fonction du temps, une vague de sinus ; la période T entre deux sommets.
        f: cercle(56, 100, 38) + F.ronds([pt(56, 100, 38, 90)], 6, "f") + `<path class="d" d="M56 62H120"/>` + `<path class="t" d="M110 100H306"/>` +
          F.trace((t) => [120 + 180 * t, 100 - 38 * Math.sin(2 * Math.PI * 1.5 * t)], 0, 1, 90) +
          `<path class="m" d="M150 56V150M270 56V150"/>` + F.fl(154, 160, 266, 160, true) + F.fl(266, 160, 154, 160, true) + T(210, 182, "T = 2π", "s"),
        r: "Une fonction est périodique de période T si f(x + T) = f(x) pour tout x : son graphe se répète à l'identique tous les T. Le sinus et le cosinus sont périodiques de période 2π, parce que la roue revient à sa place après un tour.",
        p: "Ce soir, colle une gommette sur la roue d'un vélo retourné, fais-la tourner doucement et note sa hauteur tous les huitièmes de tour. Dessine les points : la vague revient-elle après un tour ?",
        pastille: "Fourier montre en 1822 que presque toute vague est une somme de sinus périodiques (Théorie analytique de la chaleur)." },

      { t: "Plus haut, plus vite, plus tôt", c: "Lire l'amplitude, la période et la phase de a·sin(bx + c)", v: "annonce",
        moule: "brique",
        resume: "Trois réglages changent une vague de sinus : l'amplitude (sa hauteur), la période (le temps d'un tour) et la phase (son avance au départ).",
        adresse: "Un synthétiseur fait un son en réglant l'amplitude (le volume) et la période (la note) de ses sinus ; changer la phase décale la vague dans le temps.",
        formule: "f(x)=a\\sin(bx+c)",
        // Trois petites vagues, chacune avec un seul réglage changé, sin x en pointillé derrière.
        f: [[40, (x) => 1.8 * Math.sin(x), "a"], [100, (x) => Math.sin(2 * x), "b"], [160, (x) => Math.sin(x + Math.PI / 2), "c"]].map(([y, g, nom]) =>
          `<path class="t" d="M40 ${y}H300"/>` + F.trace((t) => [50 + 250 * t, y - 14 * Math.sin(2 * Math.PI * t)], 0, 1, 60, "d") +
          F.trace((t) => [50 + 250 * t, y - 14 * g(2 * Math.PI * t)], 0, 1, 90) + T(24, y + 6, nom, "G")).join(""),
        r: "La fonction x ↦ a·sin(bx + c) est une vague réglable : a est l'amplitude (la hauteur des sommets), la période vaut 2π/b (plus b est grand, plus la vague est serrée), c est la phase (elle décale la vague vers la gauche). Trois boutons, toute la physique des ondes.",
        p: "PETITE ANNONCE. Vague cherche réglages. Accepte d'être plus haute, plus serrée ou en avance, mais reste un sinus. Trois boutons suffisent.",
        pastille: "Fresnel décrit les ondes lumineuses par leur amplitude et leur phase dès les années 1820." },
    ],
  });

  // Les espaces fines insécables (U+202F) : un guillemet ne commence pas une ligne.
  const insecable = (texte) => texte.replace(/« /g, "« ").replace(/ »/g, " »");
  for (const cartes of Object.values(LYCEE_11)) for (const c of cartes) for (const champ of ["r", "p", "pastille"]) c[champ] = insecable(c[champ]);
}

rangerAuLycee(LYCEE_11);
