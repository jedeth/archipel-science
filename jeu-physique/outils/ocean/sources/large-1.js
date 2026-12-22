// Version 2 : la barre du bac, le grand large (bac + 1 à bac + 3) et la mer des machines.
// Chaque archipel dit dans quelle mer il se trouve. Ceux de monde.js sont dans la mer d'école.
// Un archipel qui dit déjà sa mer la garde (22 décembre 2026 : le Courant, dans l'océan des notions appliquées).
for (const a of Object.values(ARCHIPELS)) a.mer ??= "ecole";
Object.assign(ARCHIPELS, {
  experts:       { nom: "Les Experts", k: "#c44536", boite: [30, 870, 374, 1010], champ: "maths", mer: "barre" },
  structures:    { nom: "Les Structures", k: "#7d5ba6", boite: [30, 1040, 484, 1180], champ: "maths", mer: "large" },
  calcul:        { nom: "Le Calcul et le Hasard", k: "#d0508f", boite: [514, 1040, 748, 1180], champ: "maths", mer: "large" },
  ordre:         { nom: "L'Ordre et le Mouvement", k: "#178a5c", boite: [778, 1040, 1122, 1180], champ: "physique", mer: "large" },
  analyse:       { nom: "L'Analyse", k: "#4a5fd0", boite: [30, 1198, 594, 1338], champ: "maths", mer: "large" },
  champs:        { nom: "Les Champs et les Ondes", k: "#c99700", boite: [624, 1198, 968, 1338], champ: "physique", mer: "large" },
  etrange:       { nom: "Le Monde étrange", k: "#5b4a8a", boite: [30, 1356, 374, 1496], champ: "physique", mer: "large" },
  architectures: { nom: "Les Architectures", k: "#0b8a94", boite: [404, 1356, 748, 1496], champ: "chimie", mer: "large" },
  bilans:        { nom: "Les Bilans et les Enquêtes", k: "#9c3fae", boite: [778, 1356, 1232, 1496], champ: "chimie", mer: "large" },
  fil:           { nom: "Le Fil", k: "#3d8bfd", boite: [30, 1610, 264, 1750], champ: "info", mer: "machines" },
  machines:      { nom: "Les Machines", k: "#8a7fb0", boite: [294, 1610, 528, 1750], champ: "info", mer: "machines" },
  applications:  { nom: "Les Applications", k: "#e76f51", boite: [558, 1610, 1012, 1750], champ: "info", mer: "machines" },
  atelier:       { nom: "L'Atelier du code", k: "#2fa46a", boite: [30, 1768, 484, 1908], champ: "info", mer: "machines" },
});
Object.assign(POS, {
  imaginaire: [92, 938], horloges: [202, 938], metro: [312, 938],
  hotel: [92, 1108], fleches: [202, 1108], symetries: [312, 1108], beignet: [422, 1108],
  cloche: [576, 1108], approx: [686, 1108],
  action: [840, 1108], tourbillon: [950, 1108], desordre: [1060, 1108],
  epsilon: [92, 1266], relief: [202, 1266], papillon: [312, 1266], cercles: [422, 1266], residus: [532, 1266],
  maxwell: [686, 1266], franges: [796, 1266], signal: [906, 1266],
  jumeaux: [92, 1424], chat: [202, 1424], cristal: [312, 1424],
  nuage: [466, 1424], fleche: [576, 1424], etal: [686, 1424],
  descente: [840, 1424], col: [950, 1424], bains: [1060, 1424], empreinte: [1170, 1424],
  paquet: [92, 1678], cadenas: [202, 1678], machine: [356, 1678], serveur: [466, 1678],
  site: [620, 1678], donnees: [730, 1678], crm: [840, 1678], erp: [950, 1678],
  python: [92, 1836], chemin: [202, 1836], mbot: [312, 1836], ia: [422, 1836],
});

// Figures calculées : elles sortent de la vraie formule, pas d'un coup de crayon.
const trace = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + r1(x) + " " + r1(y)).join("");
function lorenz() {
  const f = ([x, y, z]) => [10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z], pts = [];
  let p = [0.1, 0, 0];
  for (let i = 0; i < 2600; i++) {
    const h = 0.008, k1 = f(p), k2 = f(p.map((v, j) => v + h / 2 * k1[j])), k3 = f(p.map((v, j) => v + h / 2 * k2[j])), k4 = f(p.map((v, j) => v + h * k3[j]));
    p = p.map((v, j) => v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    if (i > 150) pts.push([160 + p[0] * 6.4, 192 - p[2] * 3.6]);
  }
  return `<path class="a" style="stroke-width:1.5" d="${trace(pts)}"/>`;
}
function creneau(termes, cls, style) {
  const pts = [];
  for (let x = 30; x <= 290; x += 1.5) { const u = Math.PI * (x - 30) / 130; let s = 0; for (let k = 0; k < termes; k++) s += Math.sin((2 * k + 1) * u) / (2 * k + 1); pts.push([x, 100 - 50 * 4 / Math.PI * s]); }
  return `<path class="${cls}"${style ? ` style="${style}"` : ""} d="${trace(pts)}"/>`;
}
function tunnel() {
  const pts = [], k = 0.19, v0 = 30 * Math.sin(k * 130 + 0.6);
  for (let x = 20; x <= 300; x += 1.5) {
    const y = x < 150 ? 30 * Math.sin(k * (x - 20) + 0.6) : x < 182 ? v0 * Math.exp(-(x - 150) / 22) : v0 * Math.exp(-32 / 22) * Math.cos(k * (x - 182));
    pts.push([x, 100 - y]);
  }
  return `<path class="a" style="stroke-width:5" d="${trace(pts)}"/>`;
}
const sinus = (x1, x2, y0, amp, periode, cls, dx = 0, dy = 0) => { const pts = []; for (let x = x1; x <= x2; x += 2) { const s = Math.sin(2 * Math.PI * (x - x1) / periode); pts.push([x + dx * s, y0 - amp * s + dy * s]); } return `<path class="${cls}" d="${trace(pts)}"/>`; };
const heure = (h, r) => [160 + r * Math.sin(h * Math.PI / 6), 100 - r * Math.cos(h * Math.PI / 6)];

const EXPERTS = {
  imaginaire: { nom: "Le nombre impossible", arch: "experts", sym: "i", sous: "Nombres complexes",
    idee: "Au XVIᵉ siècle, des algébristes italiens tombent sur la racine d'un nombre négatif au milieu d'un calcul. Ils continuent quand même, et le résultat est juste. Ce nombre interdit devient une boussole : multiplier par lui, c'est tourner.",
    jeu: "Un plan où chaque nombre est un point. On additionne en glissant, on multiplie en tournant et en zoomant. Les exercices deviennent des manœuvres de navigation.",
    fais: ["atelier", "Un atelier sur le plan, cousin de La carte au trésor. Les calculs écrits passent par des séries."],
    etapes: [["Le calcul interdit", "un nombre dont le carré vaut −1", "X"], ["Deux nombres en un", "partie réelle, partie imaginaire, opérations", "X"], ["Le nombre devient un point", "le plan complexe, l'affixe", "X"],
      ["Le reflet dans l'eau", "le conjugué, et la division", "X"], ["La distance et le cap", "module et argument", "X"], ["Multiplier, c'est tourner", "les modules se multiplient, les arguments s'ajoutent", "X"],
      ["La plus belle formule", "forme exponentielle : e^(iπ) + 1 = 0", "X"], ["Les parts égales du cercle", "racines n-ièmes de l'unité", "X"],
      ["Toutes les équations ont une réponse", "second degré à discriminant négatif, théorème fondamental de l'algèbre", "X"], ["La côte qui ne finit jamais", "répéter z² + c : l'ensemble de Mandelbrot", "X", "prime"]],
    cartes: [{ t: "Multiplier, c'est tourner", c: "Multiplier par i sur le plan", v: "histoire",
      f: `<path class="t" d="M36 100H284M160 12V188"/><circle class="d" cx="160" cy="100" r="64"/>` + F.ronds([[224, 100], [160, 36], [96, 100], [160, 164]], 9, "f") + T(246, 126, "1") + T(182, 28, "i") + T(68, 126, "−1") + T(186, 188, "−i") + F.fl(214, 66, 190, 44) + T(252, 52, "× i", "G"),
      r: "Multiplier par i fait tourner d'un quart de tour. Deux quarts de tour font un demi-tour : i × i = −1.",
      p: "En 1545, Cardan tombe sur la racine de −15 en plein calcul. Il la juge « aussi subtile qu'inutile », et continue. Le résultat était juste." }], hp: [] },
  horloges: { nom: "Les horloges", arch: "experts", sym: "≡", sous: "Arithmétique",
    idee: "Sur une horloge, 9 + 5 = 2 et personne ne proteste. Ce calcul qui tourne en rond cache les nombres premiers, le plus vieil algorithme du monde, et le cadenas qui protège les achats sur internet.",
    jeu: "Des horloges dont on choisit le nombre d'heures. On y additionne, on y multiplie, on y cherche des inverses. À la fin, on chiffre un message et on essaie de casser celui du voisin.",
    fais: ["serie", "Des séries, plus un atelier de chiffrement pour les dernières étapes."],
    etapes: [["Le reste du partage", "division euclidienne", "C"], ["Neuf plus cinq égale deux", "congruences : calculer modulo n", "L"], ["La preuve par neuf", "critères de divisibilité, expliqués par les congruences", "L"],
      ["Le carrelage sans découpe", "PGCD, algorithme d'Euclide", "C"], ["Deux seaux pour mesurer un litre", "identité de Bézout", "X"], ["Le diviseur qui passe au travers", "théorème de Gauss", "X"],
      ["L'horloge où tout se divise", "inverse modulo n, quand n est premier", "X"], ["Le tour complet", "petit théorème de Fermat", "X"], ["La liste sans fin", "il y a une infinité de nombres premiers", "L"],
      ["Le cadenas ouvert à tous", "chiffrement RSA", "X", "prime"]],
    cartes: [{ t: "Neuf plus cinq égale deux", c: "Calculer sur une horloge", v: "question",
      f: `<circle class="w" cx="160" cy="100" r="86"/>` + F.ronds(Array.from({ length: 12 }, (_, h) => heure(h, 70)), 4, "n") + `<circle class="o" cx="${r1(heure(9, 70)[0])}" cy="${r1(heure(9, 70)[1])}" r="13"/><circle class="f" cx="${r1(heure(2, 70)[0])}" cy="${r1(heure(2, 70)[1])}" r="13"/>` +
        `<path class="a" d="M116 100A44 44 0 0 1 198 78"/>` + T(heure(9, 70)[0], 106, "9", "s") + T(r1(heure(2, 70)[0]), r1(heure(2, 70)[1]) + 6, "2", "W s") + T(160, 136, "+ 5", "G"),
      r: "Sur une horloge de 12 heures, on ne garde que le reste de la division par 12. 9 + 5 = 14, et 14 − 12 = 2. On écrit 14 ≡ 2 modulo 12.",
      p: "Quel jour de la semaine serons-nous dans cent jours ? 100 = 14 × 7 + 2 : le même que dans deux jours. Le calendrier est une horloge à sept heures." }], hp: [] },
  metro: { nom: "Le plan de métro", arch: "experts", sym: "[ ]", sous: "Matrices et graphes",
    idee: "Un tableau de nombres peut retenir qui est relié à qui. Multiplié par lui-même, il compte les trajets. Laissé à lui-même, il prédit où traînera un promeneur distrait. C'est avec ça qu'un moteur de recherche classe les pages.",
    jeu: "Un réseau de stations à dessiner. Le tableau se remplit tout seul, puis on le fait travailler : compter les trajets, suivre un promeneur au hasard, trouver la station la plus fréquentée.",
    fais: ["atelier", "Un atelier de graphes. Le même outil resservirait pour les réseaux de la mer des machines."],
    etapes: [["Le tableau des correspondances", "matrice d'adjacence d'un graphe", "L"], ["Additionner des tableaux", "somme, produit par un nombre", "X"], ["Le produit qui ne se retourne pas", "produit de matrices : AB n'est pas BA", "X"],
      ["Les trajets en trois stations", "puissances de la matrice d'adjacence", "X"], ["Le tableau qui défait", "matrice inverse, déterminant 2 × 2", "X"], ["Le système en une ligne", "écrire et résoudre AX = B", "X"],
      ["La suite en tableau", "suites de matrices", "X"], ["Le promeneur distrait", "graphe probabiliste, chaîne de Markov", "X"], ["Là où il finit par traîner", "distribution invariante", "X"], ["Le classement des pages", "PageRank", "X", "prime"]],
    cartes: [{ t: "Les trajets en trois stations", c: "Compter des trajets avec un tableau", v: "pique",
      f: `<path class="a" d="M70 140L160 36L250 140Z"/>` + F.ronds([[70, 140], [160, 36], [250, 140]], 20, "w") + T(70, 147, "A") + T(160, 43, "B") + T(250, 147, "C") + T(160, 188, "de A à B en 3 étapes : 3 trajets", "s"),
      r: "Trois stations toutes reliées. De A à B en trois étapes, il y a 3 trajets. Le tableau des correspondances, multiplié trois fois par lui-même, donne ce 3 sans rien dessiner.",
      p: "Le tableau compte tous les trajets, y compris ceux qui reviennent bêtement sur leurs pas. Il n'a jamais pris le métro aux heures de pointe." }], hp: [] },
};
