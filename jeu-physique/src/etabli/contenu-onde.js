/*
  L'ÉTABLI « DE L'OSCILLATEUR À L'ONDE » : LES TEXTES
  ===================================================
  Tout ce que l'établi écrit et qui ne dépend d'aucun calcul : le titre, la phrase d'entrée, les
  questions, l'échelle des outils, les formules de chaque marche, « Ce qui est faux ici », les
  repères d'histoire et leurs sources.

  Les textes sont ceux de la page prototype de claude.ai (31/12/2026), vus par Jérôme : ON NE LES
  RÉÉCRIT PAS. Une phrase a changé, à la demande du brief de la tranche (§ 3.6) : « Giac a fait
  ses calculs à l'avance… ».

  Des données, pas de calcul : ce module n'importe rien.
*/

export const ONDE = {
  cle: "onde",
  titre: "De l'oscillateur à l'onde",
  entree: "De l'oscillateur à l'onde. Une masse entre deux ressorts, puis deux, puis une chaîne. À la fin, une corde. On peut y brancher un vibreur, un amortissement, un rappel. À chaque marche, les outils de maths qu'elle demande.",
  histoire: "Jean Bernoulli étudie en 1727 des masses réparties sur une corde. D'Alembert écrit l'équation de la corde en 1747. En 1759, Lagrange part de N points et montre que leurs mouvements tendent vers ceux de la corde quand N grandit.",
  sources: "Repères d'histoire : « Resolution of the 300-Year-Old Vibrating String Controversy », arXiv 1803.05287 ; M. Villarini, « Lagrange's discrete model of the wave equation », arXiv 2307.06347.",
  faux: [
    "Sans amortissement, le mouvement ne s'arrête jamais. Les masses ne bougent que de haut en bas, et de peu : 2 cm pour une corde de 1 m. Les ressorts ne pèsent rien. Le dessin grossit les hauteurs 10 fois.",
    "La corde : 1 m de long, tendue à 10 N, 0,1 kg par mètre. Les ondes y avancent à 10 m/s. Le vibreur monte et descend de 5 mm. Quand les masses sont retenues, la coupure est à 8 Hz.",
    "Giac a fait ses calculs à l'avance ; ils sont recopiés. Les essais du jeu les lui redemandent à chaque fois.",
  ],
};

/** Les réglages, tels que les boutons les offrent. Les fréquences sont en hertz. */
export const NOMBRES = [1, 2, 3, 8, 20, 40];
export const GESTES = [["pince", "Pincer au milieu"], ["bosse", "Une bosse à gauche"], ["mode", "Un seul mode"], ["vibreur", "Un vibreur à gauche"]];
export const AMORTIS = [["aucun", "aucun"], ["faible", "faible"], ["fort", "fort"]];
export const RAPPELS = [[false, "non"], [true, "oui, comme des pendules"]];
export const FREQUENCE = { min: 1, max: 30, pas: 0.1, unite: "Hz" };
export const MODE_MAX = 6;
export const DEPART = { N: 1, geste: "pince", p: 1, f: 5, amorti: "aucun", rappel: false };

/** L'échelle : cinq marches, et les outils de chacune avec le niveau où on les apprend. */
export const MARCHES = [
  { titre: "1. Une masse entre deux ressorts", voit: "Elle va et vient à un seul rythme.", outils: [
    ["Le sinus et le cercle trigonométrique", "1re"], ["La dérivée seconde : l'accélération", "1re"], ["L'équation différentielle u″ = −ω²u", "bac+1"]] },
  { titre: "2. Deux masses", voit: "Deux façons de bouger ensemble : deux modes, deux rythmes.", outils: [
    ["Un système de deux équations", "2de"], ["Additionner deux sinus", "Tle"], ["Les matrices 2 × 2", "Tle expertes"], ["Valeurs propres et vecteurs propres", "bac+2"]] },
  { titre: "3. Une chaîne de N masses", voit: "N modes. Une bosse se met à voyager.", outils: [
    ["Une suite récurrente d'ordre 2", "Tle"], ["Les formules d'addition du sinus", "Tle expertes"], ["Diagonaliser une matrice", "bac+2"], ["Un système d'équations différentielles", "bac+2"]] },
  { titre: "4. La corde continue", voit: "Une seule équation remplace toutes les autres.", outils: [
    ["Une fonction de deux variables et ses dérivées partielles", "bac+1"], ["Le développement limité, pour passer à la limite", "bac+1"], ["L'équation de d'Alembert", "bac+2"], ["Les séries de Fourier", "bac+2"]] },
  { titre: "5. La fissure : la dispersion", voit: "Les ondes courtes avancent moins vite : la bosse se déforme.", outils: [
    ["La relation de dispersion, la vitesse de groupe", "bac+2"], ["Le paquet d'ondes", "bac+2"], ["La transformée de Fourier", "bac+3"]] },
];

/** Les trois ajouts au modèle : « ajout » dit lequel des réglages le met en service. */
export const AJOUTS = [
  { ajout: "amorti", titre: "L'amortissement", voit: "Le mouvement s'éteint peu à peu.", outils: [
    ["La fonction exponentielle", "1re"], ["L'équation différentielle de l'oscillateur amorti", "bac+1"]] },
  { ajout: "vibreur", titre: "Le vibreur", voit: "La chaîne ne répond fort qu'à certaines fréquences : ses propres notes.", outils: [
    ["Le démarrage, puis le régime établi", "bac+1"], ["La résonance", "bac+1"], ["Les nombres complexes, pour porter l'amplitude et le retard", "Tle expertes"], ["La fonction de transfert", "bac+1"]] },
  { ajout: "rappel", titre: "Le rappel vers sa place", voit: "Sous 8 Hz, l'onde n'entre plus : elle s'éteint en quelques masses.", outils: [
    ["Une exponentielle dans l'espace : l'onde qui s'éteint", "bac+2"], ["La relation de dispersion ω(k)", "bac+2"], ["La vitesse de groupe", "bac+2"], ["L'équation de Schrödinger", "bac+2"]] },
];

/** Le passage de la chaîne à la corde : trois formules (LaTeX) et ce qu'elles disent. */
export const PASSAGE = [
  ["\\begin{aligned}&\\dfrac{u(x+a)-2u(x)+u(x-a)}{a^2}\\\\[4pt]&\\quad= \\dfrac{\\partial^2 u}{\\partial x^2} + \\dfrac{a^2}{12}\\,\\dfrac{\\partial^4 u}{\\partial x^4} + \\dots\\end{aligned}", "Le passage. Quand l'écart a entre deux masses devient petit, il ne reste que le premier terme."],
  ["\\dfrac{\\partial^2 u}{\\partial t^2} = c^2\\,\\dfrac{\\partial^2 u}{\\partial x^2}, \\qquad c = \\sqrt{\\dfrac{T}{\\mu}}", "C'est l'équation de d'Alembert. Une forme qui glisse sans se déformer, f(x − ct), la vérifie : Giac l'a contrôlé pour toutes les puissances de (x − ct)."],
  ["\\lambda \\geq 12{,}8\\;a", "Le domaine. Tant que la longueur d'onde dépasse 12,8 fois l'écart entre deux masses, la chaîne et la corde s'accordent à 1\u00a0% près."],
];

/** Les formules des marches et des ajouts (LaTeX), et la phrase qui va avec chacune. */
export const LOIS = {
  uneMasse: { tex: "m\\,\\ddot u = -2k\\,u", demontre: [["u(t) = A\\cos(\\omega t), \\qquad \\omega = \\sqrt{\\dfrac{2k}{m}}", "La solution exacte : un cosinus."]] },
  deuxMasses: { tex: "m\\begin{pmatrix}\\ddot u_1\\\\ \\ddot u_2\\end{pmatrix} = -k\\begin{pmatrix}2&-1\\\\-1&2\\end{pmatrix}\\begin{pmatrix}u_1\\\\u_2\\end{pmatrix}",
    demontre: [["\\text{valeurs propres : } 1 \\text{ et } 3", "Deux modes. Les masses montent ensemble, à la pulsation √(k/m). Ou l'une monte quand l'autre descend, à √(3k/m)."]] },
  chaine: { tex: "m\\,\\ddot u_j = k\\,(u_{j+1} - 2u_j + u_{j-1})", rappel: " - \\kappa\\,u_j", amorti: " - \\beta\\,\\dot u_j",
    rythmes: ["\\omega_p^2 = ", "\\omega_c^2 + ", "\\dfrac{4k}{m}\\,\\sin^2\\dfrac{p\\,\\pi}{2(N+1)}"], dit: "Les N rythmes de la chaîne. Chaque mode a la forme d'un sinus." },
  vibreur: { tex: ",\\quad u_0 = A\\sin(2\\pi f t)",
    demontre: ["\\dfrac{U_j}{A} = \\dfrac{\\sinh\\big(\\theta\\,(N+1-j)\\big)}{\\sinh\\big(\\theta\\,(N+1)\\big)}", "Le régime établi, exact. Le nombre θ est complexe : sa partie réelle dit comment l'onde s'éteint, sa partie imaginaire comment elle avance."] },
  amorti: { tex: "u(t) = A\\,e^{-\\gamma t/2}\\cos(\\Omega t + \\varphi)", dit: ["Chaque mode s'éteint. Son amplitude est divisée par 2,7 toutes les ", " s."] },
  rappel: [
    ["\\omega^2 = \\omega_c^2 + c^2k^2", "La relation de dispersion de la corde retenue. Sous la coupure (8 Hz ici), plus aucune onde n'avance : elle s'éteint sur 25 cm quand le vibreur est à 5 Hz."],
    ["\\omega \\approx \\omega_c + \\dfrac{c^2k^2}{2\\,\\omega_c}", "Juste au-dessus de la coupure : une constante, plus un terme en k². C'est la forme que prendra l'équation de Schrödinger."],
  ],
};

/** Les questions d'entrée : chacune règle l'établi et montre une piste, jamais la réponse. */
export const QUESTIONS = [
  { texte: "Une corde de guitare, est-ce un seul ressort ou des milliers ?", regle: { N: 1, geste: "pince", p: 1, amorti: "aucun", rappel: false },
    piste: "Lâche, puis ajoute des masses une à une. Regarde la note du premier mode se rapprocher de celle de la corde." },
  { texte: "Deux masses reliées peuvent-elles bouger sans se gêner ?", regle: { N: 2, geste: "mode", p: 1, amorti: "aucun", rappel: false },
    piste: "Lance le mode 1, puis le mode 2. Dans chacun, les deux masses battent au même rythme. Pince ensuite : que devient la courbe du bas ?" },
  { texte: "Comment une bosse avance-t-elle, si chaque masse ne fait que monter et descendre ?", regle: { N: 40, geste: "bosse", p: 1, amorti: "aucun", rappel: false },
    piste: "Lâche, et suis des yeux la masse entourée. Avance-t-elle vers la droite ?" },
  { texte: "Pourquoi la bosse se déforme-t-elle quand il y a peu de masses ?", regle: { N: 8, geste: "bosse", p: 1, amorti: "aucun", rappel: false },
    piste: "Compare ta chaîne et le fantôme. Lequel garde sa forme ? Ajoute des masses et recommence." },
  { texte: "Pourquoi une corde ne vibre-t-elle fort que pour certaines fréquences ?", regle: { N: 20, geste: "vibreur", f: 3, amorti: "faible", rappel: false },
    piste: "Mets le vibreur en marche et monte sa fréquence, lentement. Note celles où la chaîne s'emballe. Que dessine-t-elle à chacune ?" },
  { texte: "Une onde peut-elle refuser d'entrer ?", regle: { N: 40, geste: "vibreur", f: 5, amorti: "faible", rappel: true },
    piste: "Chaque masse est retenue par un ressort, comme une rangée de pendules. Règle le vibreur sous 8 Hz, puis au-dessus. Jusqu'où l'onde va-t-elle ?" },
];

/** Les phrases fixes de l'écran, section par section. */
export const DIT = {
  echelle: "Giac fait ces calculs pour toi. L'échelle dit ce qu'il te faudrait pour les refaire à la main, et dans quel ordre.",
  ajouts: "Trois ajouts au modèle, à brancher quand on veut",
  demontre: "Ce que Giac a démontré à cette marche :",
  seuil: "Le trait au milieu de la barre marque le seuil de 1\u00a0%.",
};

/** Les titres des sections et les libellés des réglages, tels que la page les écrit. */
export const LIBELLES = {
  questions: "Pars d'une question", scene: "La scène", echelle: "L'échelle : les outils de chaque marche", loi: "La loi de ton modèle",
  domaine: "Peut-on remplacer ta chaîne par une corde continue ?", preuves: "Les preuves du calcul", fissure: "Où ce modèle casse", faux: "Ce qui est faux ici",
  toile: "Les masses reliées par des ressorts, entre deux murs", trace: "La hauteur de la masse entourée au cours du temps", legende: "ta chaîne",
  masses: "Combien de masses ?", uneMasse: " masse", desMasses: " masses", geste: "Le geste de départ", modeMoins: "Mode précédent", modePlus: "Mode suivant",
  frequence: "Fréquence du vibreur :", frequenceMoins: "Baisser la fréquence de 0,1 hertz", frequencePlus: "Monter la fréquence de 0,1 hertz",
  amorti: "Ajout : l'amortissement", rappel: "Ajout : chaque masse est retenue vers sa place",
  lacher: "Lâcher", marche: "Mettre en marche", pause: "Pause", reprendre: "Reprendre", arrete: "Arrêté", calme: "Avancer de 0,01 s", depart: "Au départ", sauter: "Sauter 1 s du modèle",
  vibreur: "vibreur", hauteur: "2 cm", zero: "0 cm",
};
