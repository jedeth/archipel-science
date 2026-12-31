/*
  L'ÉTABLI « LE CANON SUR LA MONTAGNE » : LES TEXTES
  ==================================================
  Tout ce que l'établi écrit et qui ne dépend d'aucun calcul : le titre, la phrase d'entrée, les
  questions, les quatre modèles, les outils, « Ce qui est faux ici », les sources.

  Les textes sont ceux de la page prototype de claude.ai (31/12/2026), vus par Jérôme : ON NE LES
  RÉÉCRIT PAS. Deux phrases ont changé, à la demande du brief de la tranche (§ 3.6) : « Giac a
  fait ses calculs à l'avance… » et « …ne sont pas encore dans l'établi ».

  Des données, pas de calcul : ce module n'importe rien.
*/

export const CANON = {
  cle: "canon",
  titre: "Le canon sur la montagne",
  entree: "Le canon sur la montagne. On tire un boulet à l'horizontale, sans air. Tu choisis les hypothèses du modèle, et tu regardes jusqu'où il tient.",
  sources: "Repères d'histoire : bibliothèque de l'université de Cambridge, exposition « Lines of Thought » ; Santos, Soares et Tort, « A non-perturbative proof of Bertrand's theorem », arXiv 0704.0575.",
  faux: [
    "Il n'y a pas d'air. La Terre est une boule parfaite qui ne tourne pas. Rayon : 6 371 km. Pesanteur au sol : 9,81 m/s². La scène est à l'échelle : une montagne de 8,8 km ne se voit plus quand on regarde la Terre entière.",
    "Giac a fait ses calculs à l'avance ; ils sont recopiés. Les essais du jeu les lui redemandent à chaque fois.",
  ],
};

/** Les réglages, tels que les boutons les offrent. Les hauteurs sont en mètres, les vitesses en m/s. */
export const SOLS = [["plat", "est plat"], ["rond", "est rond"]];
export const PESANTEURS = [["uniforme", "est la même partout"], ["faiblit", "faiblit avec la distance"]];
export const MONTAGNES = [[8800, "8,8 km"], [32000, "32 km"], [400000, "400 km"]];
export const VITESSE = { min: 200, max: 11500, pas: 100, unite: "m/s" };
export const DEPART = { sol: "plat", pes: "uniforme", h: 8800, v: 1000 };
export const NOTE_DES_MONTAGNES = "8,8 km : à peu près l'Everest. 400 km : à peu près l'altitude de la station spatiale. Aucune montagne ne monte à 32 km : c'est une expérience de pensée.";

/** Les quatre modèles : la clé est « sol-pesanteur ». Les formules sont en LaTeX. */
export const MODELES = {
  "plat-uniforme": {
    nom: "Sol plat, pesanteur partout la même",
    energie: "U = g\\,y",
    loi: "\\vec a = \\begin{pmatrix} 0 \\\\ -g \\end{pmatrix}",
    symetrie: "La scène reste la même si on la glisse de côté. Giac en tire une grandeur qui se conserve : la vitesse horizontale.",
    demontre: [["y = h - \\dfrac{g\\,t^2}{2}", "La chute a une formule exacte : la trajectoire est une parabole."]],
    casse: "Tire de plus en plus fort : la portée grandit sans fin, et le boulet ne fait jamais le tour. Ce modèle ne peut pas contenir d'orbite.",
  },
  "plat-faiblit": {
    nom: "Sol plat, pesanteur qui faiblit avec l'altitude",
    energie: "U = -\\dfrac{g R^2}{R+y}",
    loi: "\\vec a = \\begin{pmatrix} 0 \\\\ -\\dfrac{g R^2}{(R+y)^2} \\end{pmatrix}",
    symetrie: "La scène reste la même si on la glisse de côté. Giac en tire une grandeur qui se conserve : la vitesse horizontale.",
    demontre: [["\\dfrac{gR^2}{(R+h)^2} = g\\left(1 - \\dfrac{2h}{R} + \\dfrac{3h^2}{R^2} - \\dots\\right)", "Près du sol, on retrouve la pesanteur g. L'écart atteint 1 % à 32,1 km d'altitude."]],
    casse: "La pesanteur faiblit, mais elle tire toujours vers le bas de l'écran, jamais vers le centre de la Terre. Toujours pas d'orbite.",
  },
  "rond-uniforme": {
    nom: "Terre ronde, pesanteur de même grandeur partout",
    energie: "U = g\\,r",
    loi: "\\vec a = -g\\,\\dfrac{\\vec r}{r}",
    symetrie: "La scène reste la même si on la tourne autour du centre. Giac en tire une grandeur qui se conserve : le moment cinétique. C'est la loi des aires.",
    demontre: [["v_{\\text{ronde}} = \\sqrt{g\\,r}", "Il existe une orbite ronde. Mais dès qu'on tire un peu plus fort, l'orbite ne repasse plus au même endroit."]],
    casse: "Il y a des orbites, mais elles ne se referment pas : elles dessinent une rosace. Tire à 9 km/s depuis 400 km et compare avec le fantôme.",
    histoire: "En 1873, Joseph Bertrand démontre que seules deux lois de force centrale donnent des orbites bornées qui se referment toutes : la force en 1/r², et celle du ressort.",
  },
  "rond-faiblit": {
    nom: "Terre ronde, pesanteur en 1/r² : le modèle complet de cet établi",
    energie: "U = -\\dfrac{G M}{r}",
    loi: "\\vec a = -\\dfrac{G M}{r^2}\\,\\dfrac{\\vec r}{r}",
    symetrie: "La scène reste la même si on la tourne autour du centre. Giac en tire une grandeur qui se conserve : le moment cinétique. C'est la loi des aires.",
    demontre: [["v_{\\text{ronde}} = \\sqrt{\\dfrac{GM}{r}}", "La vitesse de l'orbite ronde, à la distance r du centre."], ["\\dfrac{T^2}{r^3} = \\dfrac{4\\pi^2}{GM}", "La troisième loi de Kepler, pour l'orbite ronde."]],
    casse: "Ce modèle casse à son tour : l'air freine le boulet, la Terre tourne sous lui. Ces modèles suivants ne sont pas encore dans l'établi.",
    histoire: "Newton a imaginé ce tir depuis une très haute montagne dans De mundi systemate, un livre paru en 1728, après sa mort.",
  },
};

const TOUS = ["plat-uniforme", "plat-faiblit", "rond-uniforme", "rond-faiblit"];

/** Les outils : les modèles qui les demandent, le nom de l'outil, le niveau où on l'apprend. */
export const OUTILS = [
  [TOUS, "Les vecteurs et leurs coordonnées", "2de"],
  [TOUS, "La vitesse et l'accélération, comme dérivées", "1re"],
  [TOUS, "La deuxième loi de Newton", "Tle"],
  [["plat-uniforme"], "La parabole : une fonction du second degré", "1re"],
  [["plat-uniforme"], "Primitiver deux fois pour trouver la trajectoire", "Tle"],
  [["plat-faiblit", "rond-faiblit"], "Le champ de gravitation en 1/r²", "1re"],
  [["plat-faiblit", "rond-uniforme", "rond-faiblit"], "Une équation différentielle sans formule de solution : on avance pas à pas", "Tle"],
  [["plat-faiblit", "rond-faiblit"], "Le développement limité, pour retrouver mg près du sol", "bac+1"],
  [["rond-uniforme", "rond-faiblit"], "Les coordonnées polaires", "bac+1"],
  [["rond-uniforme", "rond-faiblit"], "Le moment cinétique et la loi des aires", "bac+1"],
  [["rond-faiblit"], "Les coniques : l'ellipse", "Tle"],
  [["rond-faiblit"], "La troisième loi de Kepler", "Tle"],
  [["rond-uniforme"], "Le portrait de phase", "bac+2"],
  [["rond-uniforme"], "Les orbites qui se referment : le théorème de Bertrand", "bac+3"],
  [["rond-uniforme", "rond-faiblit"], "Symétrie et grandeur conservée : le théorème de Noether", "bac+3"],
];

/** Les questions d'entrée : chacune règle l'établi et montre une piste, jamais la réponse. */
export const QUESTIONS = [
  { texte: "Jusqu'où « P = mg » reste-t-il juste ?", regle: { sol: "plat", pes: "uniforme", h: 8800, v: 1000 },
    piste: "Tire de plus en plus fort, puis change de montagne. Surveille les deux jauges : le fantôme apparaît quand ton modèle sort de son domaine." },
  { texte: "À quelle vitesse faut-il tirer pour ne jamais retomber ?", regle: { sol: "rond", pes: "faiblit", h: 400e3, v: 5000 },
    piste: "Monte la vitesse cran par cran. Regarde où le boulet retombe, et note la vitesse où il ne touche plus le sol." },
  { texte: "À 400 km, la pesanteur vaut encore 88,5 % de celle du sol. Alors pourquoi les astronautes flottent-ils ?", regle: { sol: "rond", pes: "faiblit", h: 400e3, v: 7700 },
    piste: "Appuie sur « Tirer » et suis le boulet. Tombe-t-il encore ? Et le sol, où passe-t-il pendant ce temps ?" },
  { texte: "Et si la pesanteur ne faiblissait pas avec la distance ?", regle: { sol: "rond", pes: "uniforme", h: 400e3, v: 9000 },
    piste: "Compare l'orbite de ton modèle avec celle du fantôme. Laquelle revient à son point de départ ?" },
];

/** Les phrases fixes de l'écran, section par section. */
export const DIT = {
  loi: "La loi qui fait bouger le boulet. Giac l'a tirée de l'énergie potentielle",
  demontre: "Ce que Giac a démontré pour ce modèle :",
  jauges: "Chaque hypothèse a sa jauge. On ne change qu'elle dans le modèle complet, et on mesure de combien le résultat bouge. Le trait au milieu de la barre marque le seuil de 1 %.",
  preuves: "Le boulet avance pas à pas. Voici comment on sait que les pas sont justes.",
  outils: "Giac fait ces calculs pour toi. La liste dit ce qu'il te faudrait pour les refaire à la main.",
};

/** Les titres des sections et les libellés des réglages, tels que la page les écrit. */
export const LIBELLES = {
  questions: "Pars d'une question", scene: "La scène", hypotheses: "Ton modèle : deux hypothèses", domaine: "Ton modèle tient-il encore ?",
  mesures: "Les mesures", preuves: "Les preuves du calcul", outils: "Les outils qu'il te faut", fissure: "Où ce modèle casse", faux: "Ce qui est faux ici",
  toile: "La Terre, la montagne et la trajectoire du boulet", legende: "ton modèle", legendeFantome: "le fantôme : le modèle complet",
  montagne: "Hauteur de la montagne", vitesse: "Vitesse du tir :", moins: "Tirer moins fort, de 0,1 km/s", plus: "Tirer plus fort, de 0,1 km/s",
  lancer: "Tirer", sol: "Le sol", pesanteur: "La pesanteur", solPlat: "sol plat du modèle",
};
