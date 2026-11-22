/*
  LES PICTOGRAMMES DES ÉPISODES
  =============================
  Un petit dessin par épisode, tracé dans un carré de 24 sur 24. Chacun montre l'OBJET de
  l'expérience (le ressort, le lustre, la pyramide), jamais la notion à découvrir : sur la
  carte, on le voit avant d'avoir joué.

  Chaque dessin est un morceau de SVG (un dessin décrit par du texte). Ses traits portent
  une « classe » d'une lettre, que la fonction habiller() remplace par de vraies couleurs :
    t : un trait à l'encre           p : une forme pleine, de la couleur de l'île
    e : une forme pleine à l'encre   c : une forme blanche, cernée d'encre

  Ce sont des premiers jets (22 novembre 2026) : « Le lustre de Pise » et « Le lanceur de
  billes » se lisent mal.
*/

export const PICTOS = {
  // ---- le ressort ----
  // Le message codé : un ressort et sa masse.
  ep1: "<path class=\"t\" d=\"M12 1.5v2l-4 1.3 8 2-8 2 8 2-8 2 4 1.2v1.5\"/><rect class=\"p\" x=\"7.5\" y=\"15.5\" width=\"9\" height=\"6.5\" rx=\"1.2\"/>",
  // Le lustre de Pise : une lampe suspendue qui se balance.
  ep2: "<path class=\"t\" d=\"M12 1.5 9.5 9\"/><path class=\"p\" d=\"M4.5 10.5 14 9l2.5 6.5-11 1.8Z\"/><path class=\"t\" d=\"M9 18.5q1 2.5 3.5 1.2M20 6q1.6 3 .8 6.5M2.2 9.5q-.8 3 .6 6\"/>",
  // Le jeu de masses : trois masses à crochet empilées.
  ep3a: "<path class=\"t\" d=\"M12 6.5V4.2a1.7 1.7 0 1 1 1.7-1.7\"/><rect class=\"p\" x=\"8.5\" y=\"6.5\" width=\"7\" height=\"5\" rx=\"1\"/><rect class=\"p\" x=\"6.5\" y=\"11.5\" width=\"11\" height=\"5\" rx=\"1\"/><rect class=\"p\" x=\"4\" y=\"16.5\" width=\"16\" height=\"5.5\" rx=\"1\"/>",
  // Peser un astronaute : un casque.
  ep3b: "<circle class=\"c\" cx=\"12\" cy=\"9.5\" r=\"7.2\"/><rect class=\"p\" x=\"7.3\" y=\"6.3\" width=\"9.4\" height=\"6.4\" rx=\"3\"/><path class=\"t\" d=\"M3.5 22.5q0-5.5 8.5-5.5t8.5 5.5\"/>",
  // Les lunes de Jupiter : une planète rayée et quatre points.
  ep4: "<circle class=\"p\" cx=\"10.5\" cy=\"12\" r=\"6\"/><path class=\"t\" d=\"M5 10h11M5.2 14h10.6\"/><circle class=\"e\" cx=\"1.6\" cy=\"12\" r=\"1.2\"/><circle class=\"e\" cx=\"18.6\" cy=\"12\" r=\"1.2\"/><circle class=\"e\" cx=\"21\" cy=\"12\" r=\"1.2\"/><circle class=\"e\" cx=\"23.1\" cy=\"12\" r=\".9\"/>",
  // Les deux jauges : deux tubes inégalement remplis.
  ep5a: "<rect class=\"c\" x=\"4.5\" y=\"2.5\" width=\"6\" height=\"19\" rx=\"1.5\"/><rect class=\"p\" x=\"4.5\" y=\"13.5\" width=\"6\" height=\"8\" rx=\"1.5\"/><rect class=\"c\" x=\"13.5\" y=\"2.5\" width=\"6\" height=\"19\" rx=\"1.5\"/><rect class=\"p\" x=\"13.5\" y=\"6\" width=\"6\" height=\"15.5\" rx=\"1.5\"/>",
  // Le lanceur de billes : un ressort couché et une bille.
  ep5b: "<path class=\"t\" d=\"M1.5 13.5h1.5l1.4-3.2 2 6.4 2-6.4 2 6.4 1.4-3.2h1.2M1.5 19.5h21M21 8.5l1.8-1.8M20 6l1-2\"/><circle class=\"p\" cx=\"16.5\" cy=\"13.5\" r=\"3.4\"/>",
  // L'horloge qui retarde : un cadran et son balancier.
  ep6a: "<circle class=\"c\" cx=\"12\" cy=\"7.5\" r=\"5.8\"/><path class=\"t\" d=\"M12 4.5v3l2 1.4M12 13.3l3.2 6\"/><circle class=\"p\" cx=\"15.6\" cy=\"20.2\" r=\"2.4\"/>",
  // Le clou de Galilée : un fil qui bute sur un clou.
  ep6b: "<path class=\"t\" d=\"M3 2.5h18M12 2.5v8.3l6.2 6.4M7 10.8h3.4\"/><circle class=\"e\" cx=\"12\" cy=\"10.8\" r=\"1.5\"/><circle class=\"p\" cx=\"19.2\" cy=\"18.6\" r=\"2.8\"/>",
  // La liaison-ressort : deux boules reliées par un ressort.
  ep7a: "<path class=\"t\" d=\"M8 12l1.3-3 1.8 6 1.8-6 1.8 6 1.3-3\"/><circle class=\"p\" cx=\"4.6\" cy=\"12\" r=\"3.6\"/><circle class=\"p\" cx=\"19.4\" cy=\"12\" r=\"3.6\"/>",
  // L'hydrogène lourd : un noyau à deux grains et son électron.
  ep7b: "<ellipse class=\"t\" cx=\"12\" cy=\"12\" rx=\"10.3\" ry=\"5\" transform=\"rotate(-25 12 12)\"/><circle class=\"p\" cx=\"10.6\" cy=\"12\" r=\"2.7\"/><circle class=\"c\" cx=\"14\" cy=\"12.4\" r=\"2.7\"/><circle class=\"e\" cx=\"20.6\" cy=\"7\" r=\"1.5\"/>",
  // ---- l'eau ----
  // Des bulles dans l'eau : un bécher qui bulle.
  c1: "<path class=\"c\" d=\"M5 5v13a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18V5\"/><path class=\"p\" d=\"M5 10h14v8a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 18Z\"/><circle class=\"c\" cx=\"9\" cy=\"15.5\" r=\"1.4\"/><circle class=\"c\" cx=\"14.5\" cy=\"16.5\" r=\"1.7\"/><circle class=\"c\" cx=\"12\" cy=\"12.5\" r=\"1.1\"/><path class=\"t\" d=\"M3.5 5h17\"/>",
  // Deux gaz qui font de l'eau : une goutte et une étincelle.
  c2: "<path class=\"p\" d=\"M10.5 4q6.5 8.5 6.5 12.5a6.5 6.5 0 0 1-13 0q0-4 6.5-12.5Z\"/><path class=\"t\" d=\"M19.5 2v5M17 4.5h5M8 16.5q.3 2.4 2.6 3\"/>",
  // La buée sous la casserole : une casserole, des gouttes, une flamme.
  c3: "<path class=\"p\" d=\"M4 3.5h15v4H4Z\"/><path class=\"t\" d=\"M19 5.5h3.5\"/><circle class=\"c\" cx=\"8.5\" cy=\"10.3\" r=\"1.1\"/><circle class=\"c\" cx=\"14.5\" cy=\"10.6\" r=\"1.1\"/><path class=\"p\" d=\"M11.5 22c-3.2 0-4.8-2.2-4.8-4.4 0-2.6 2.4-3.4 2.8-5.6 1.4 1 1.9 2.2 1.9 3.4.8-.6 1.3-1.5 1.5-2.5 1.8 1.4 3.4 2.9 3.4 4.7 0 2.2-1.6 4.4-4.8 4.4Z\"/>",
  // L'enquête de l'eau : deux éprouvettes retournées sur une cuve, pleines de gaz.
  c4: "<path class=\"c\" d=\"M4.5 18V5.5a2.5 2.5 0 0 1 5 0V18\"/><path class=\"p\" d=\"M4.5 12.5V5.5a2.5 2.5 0 0 1 5 0v7Z\"/><path class=\"c\" d=\"M14.5 18V5.5a2.5 2.5 0 0 1 5 0V18\"/><path class=\"p\" d=\"M14.5 9V5.5a2.5 2.5 0 0 1 5 0V9Z\"/><path class=\"t\" d=\"M2 15v6h20v-6M2 17h20\"/>",
  // ---- la mesure ----
  // Le carré de la diagonale : une tablette d'argile et ses clous.
  m1: "<rect class=\"p\" x=\"3.5\" y=\"3.5\" width=\"17\" height=\"17\" rx=\"3.5\"/><path class=\"t\" d=\"M7 7.5l1.2 2.4 1.2-2.4M11 7.5l1.2 2.4 1.2-2.4M15 7.5l1.2 2.4 1.2-2.4M7 13l1.2 2.4 1.2-2.4M11 13l1.2 2.4 1.2-2.4M15.5 13.2h2.5\"/>",
  // L'ombre de la pyramide : une pyramide, le Soleil, une ombre.
  m2: "<path class=\"e\" d=\"M16 19l5.2-2.6 2.3 3.4-5 2.2Z\" opacity=\".35\"/><path class=\"p\" d=\"M2.5 19 10 5.5 16 19Z\"/><path class=\"t\" d=\"M10 5.5 21.2 16.4 16 19\"/><circle class=\"c\" cx=\"19.5\" cy=\"5\" r=\"2.4\"/>",
  // La figure qui prouve : un compas.
  m3: "<path class=\"t\" d=\"M12 4.5 6 20.5M12 4.5l6 16M7.2 15.5a8.5 8.5 0 0 0 9.6 0\"/><circle class=\"p\" cx=\"12\" cy=\"4.2\" r=\"2.2\"/>",
  // Le cône coupé : un cône et le plan qui le tranche.
  m4: "<path class=\"c\" d=\"M12 2.5 4 18.5a8 2.8 0 0 0 16 0Z\"/><path class=\"p\" d=\"M3.5 8.5 16 10.5l5.5 5-12.5-2Z\" opacity=\".85\"/><path class=\"t\" d=\"M4 18.5a8 2.8 0 0 0 16 0\"/>",
  // La table des cordes : un cercle, une corde, deux rayons.
  m5: "<circle class=\"c\" cx=\"12\" cy=\"12\" r=\"9\"/><path class=\"p\" d=\"M3.6 8.8h16.8L12 12Z\"/><path class=\"t\" d=\"M3.6 8.8h16.8\"/><circle class=\"e\" cx=\"12\" cy=\"12\" r=\"1.3\"/>",
  // La machine à prévoir : une boîte, une entrée, une sortie.
  m6: "<rect class=\"p\" x=\"6\" y=\"7.5\" width=\"12\" height=\"11\" rx=\"2\"/><circle class=\"c\" cx=\"12\" cy=\"13\" r=\"2.6\"/><path class=\"t\" d=\"M9 7.5 8 3.5h8l-1 4M1 13h3.6M3.2 11.4 4.8 13l-1.6 1.6M19.4 13H23M21.4 11.4 23 13l-1.6 1.6\"/>",
  // ---- la vague ----
  // Deux horloges qui s'accordent : deux balanciers sous une même poutre.
  v1: "<path class=\"t\" d=\"M2.5 3.5h19M8 3.5 5.6 14M16 3.5l2.4 10.5\"/><circle class=\"p\" cx=\"5.2\" cy=\"16.4\" r=\"2.9\"/><circle class=\"p\" cx=\"18.8\" cy=\"16.4\" r=\"2.9\"/>",
  // La file de ressorts : trois masses et deux ressorts.
  v2: "<path class=\"t\" d=\"M5.4 12l.9-2.6 1.4 5.2 1.4-5.2.9 2.6M14 12l.9-2.6 1.4 5.2 1.4-5.2.9 2.6\"/><circle class=\"p\" cx=\"3.2\" cy=\"12\" r=\"2.4\"/><circle class=\"p\" cx=\"12\" cy=\"12\" r=\"2.4\"/><circle class=\"p\" cx=\"20.8\" cy=\"12\" r=\"2.4\"/>",
  // La note de la corde : une corde tendue qui vibre.
  v3: "<path class=\"p\" d=\"M3 12q9-10 18 0-9 10-18 0Z\" opacity=\".55\"/><path class=\"t\" d=\"M3 5.5v13M21 5.5v13M3 12q9-10 18 0M3 12q9 10 18 0\"/>",
  // Le son a besoin d'air : une clochette sous une cloche de verre.
  v4: "<path class=\"c\" d=\"M5 19.5v-9a7 7 0 0 1 14 0v9\"/><path class=\"t\" d=\"M2.5 19.5h19M12 3.5V2\"/><path class=\"p\" d=\"M8.8 16.2q.2-5.6 3.2-5.6t3.2 5.6Z\"/><circle class=\"e\" cx=\"12\" cy=\"17.3\" r=\"1.1\"/>",
  // Deux ondes au même endroit : deux séries de ronds qui se croisent.
  v5: "<circle class=\"t\" cx=\"8\" cy=\"12\" r=\"6.5\"/><circle class=\"t\" cx=\"16\" cy=\"12\" r=\"6.5\"/><circle class=\"p\" cx=\"8\" cy=\"12\" r=\"2.3\"/><circle class=\"p\" cx=\"16\" cy=\"12\" r=\"2.3\"/>",
  // La lumière fait des franges : des bandes de lumière.
  v6: "<rect class=\"p\" x=\"10.6\" y=\"3\" width=\"2.8\" height=\"18\" rx=\"1.2\"/><rect class=\"p\" x=\"6\" y=\"5.5\" width=\"2.8\" height=\"13\" rx=\"1.2\" opacity=\".75\"/><rect class=\"p\" x=\"15.2\" y=\"5.5\" width=\"2.8\" height=\"13\" rx=\"1.2\" opacity=\".75\"/><rect class=\"p\" x=\"1.6\" y=\"8.5\" width=\"2.6\" height=\"7\" rx=\"1.2\" opacity=\".45\"/><rect class=\"p\" x=\"19.8\" y=\"8.5\" width=\"2.6\" height=\"7\" rx=\"1.2\" opacity=\".45\"/>",
};

/*
  Rend le dessin d'un épisode avec ses couleurs.
    nom    : le nom de l'épisode ("ep4") ;
    encre  : la couleur des traits ;
    accent : la couleur des formes pleines (celle de l'île, ou un gris).
*/
export function habiller(nom, encre, accent) {
  return PICTOS[nom]
    .replaceAll('class="t"', `fill="none" stroke="${encre}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"`)
    .replaceAll('class="p"', `fill="${accent}" stroke="${encre}" stroke-width="1.5" stroke-linejoin="round"`)
    .replaceAll('class="e"', `fill="${encre}"`)
    .replaceAll('class="c"', `fill="#fff" stroke="${encre}" stroke-width="1.5" stroke-linejoin="round"`);
}
