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

  Les dix-huit étapes du laboratoire (x1 à x18, 26 novembre 2026) suivent la même règle,
  à leur façon : une molécule se montre par ses boules, une réaction par son objet (la
  fusée, la gazinière, l'usine, la feuille). Jamais la formule.

  Les quarante-sept étapes de l'archipel « Les Nombres » (2 décembre 2026) ont leurs dessins
  dans pictos-des-nombres.js, ajoutés ici à la fin du dictionnaire. De même les trente
  étapes de l'archipel « Les Formes », dans pictos-des-formes.js.

  Les vingt-deux îles posées le 4 décembre 2026 ont leurs dessins rangés par île, dans le
  dossier iles/ ; lignes-de-l-ocean.js les rassemble. Leurs étapes en construction portent
  toutes le même dessin : une barrière de chantier.
*/

import { PICTOS_DES_NOMBRES } from "./pictos-des-nombres.js";
import { PICTOS_DES_FORMES } from "./pictos-des-formes.js";
import { PICTOS_DE_L_OCEAN } from "./lignes-de-l-ocean.js";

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
  // ---- le laboratoire : une molécule se montre par ses boules, une réaction par son objet ----
  // Les jumeaux : deux boules pareilles, une liaison.
  x1: "<circle class=\"p\" cx=\"7\" cy=\"12\" r=\"4.5\"/><circle class=\"p\" cx=\"17\" cy=\"12\" r=\"4.5\"/><path class=\"t\" d=\"M11.5 12h1\"/>",
  // La braqueuse : une grosse boule, deux petites, en coude.
  x2: "<circle class=\"e\" cx=\"12\" cy=\"9\" r=\"5.5\"/><circle class=\"c\" cx=\"5\" cy=\"17\" r=\"3.6\"/><circle class=\"c\" cx=\"19\" cy=\"17\" r=\"3.6\"/><path class=\"t\" d=\"M8.5 13 6.5 15M15.5 13l2 2\"/>",
  // Le colosse : une boule sur trois pieds.
  x3: "<circle class=\"p\" cx=\"12\" cy=\"9\" r=\"5.5\"/><circle class=\"c\" cx=\"4.5\" cy=\"16\" r=\"3.2\"/><circle class=\"c\" cx=\"12\" cy=\"20\" r=\"3.2\"/><circle class=\"c\" cx=\"19.5\" cy=\"16\" r=\"3.2\"/><path class=\"t\" d=\"M8.5 12.5 6.5 14M12 14.5V17M15.5 12.5l2 1.5\"/>",
  // Le parrain : une boule au centre, quatre autour.
  x4: "<circle class=\"e\" cx=\"12\" cy=\"12\" r=\"5\"/><circle class=\"c\" cx=\"4\" cy=\"5\" r=\"3\"/><circle class=\"c\" cx=\"20\" cy=\"5\" r=\"3\"/><circle class=\"c\" cx=\"4\" cy=\"19\" r=\"3\"/><circle class=\"c\" cx=\"20\" cy=\"19\" r=\"3\"/><path class=\"t\" d=\"M6 7l2.5 2.5M18 7l-2.5 2.5M6 17l2.5-2.5M18 17l-2.5-2.5\"/>",
  // Le coup double : deux boules, deux liaisons.
  x5: "<circle class=\"p\" cx=\"6.5\" cy=\"12\" r=\"5\"/><circle class=\"p\" cx=\"17.5\" cy=\"12\" r=\"5\"/><path class=\"t\" d=\"M11 10.3h2M11 13.7h2\"/>",
  // Le décollage : une fusée et sa flamme.
  x6: "<path class=\"c\" d=\"M12 2q4 5 4 12H8q0-7 4-12Z\"/><path class=\"t\" d=\"M8 14l-3 4h14l-3-4\"/><path class=\"p\" d=\"M9.5 18q2.5 6 5 0Z\"/><path class=\"e\" d=\"M12 19q1.5 2.5 0 4-1.5-1.5 0-4Z\"/>",
  // Le double pacte : trois boules en ligne, deux fois deux liaisons.
  x7: "<circle class=\"p\" cx=\"4.5\" cy=\"12\" r=\"3.8\"/><circle class=\"e\" cx=\"12\" cy=\"12\" r=\"4.2\"/><circle class=\"p\" cx=\"19.5\" cy=\"12\" r=\"3.8\"/><path class=\"t\" d=\"M8.3 10.6h1.4M8.3 13.4h1.4M14.3 10.6h1.4M14.3 13.4h1.4\"/>",
  // La gazinière : un brûleur, une casserole, une flamme.
  x8: "<path class=\"t\" d=\"M4 20h16M6 20v-5h12v5\"/><circle class=\"c\" cx=\"12\" cy=\"15\" r=\"3.5\"/><path class=\"p\" d=\"M12 3q3.5 4 1.8 7.5-1.8 2.5-3.6 0Q8.5 7 12 3Z\"/><path class=\"t\" d=\"M9 11.5q3 2 6 0\"/>",
  // Le démontage : une cuve, deux électrodes, un éclair.
  x9: "<path class=\"c\" d=\"M5 6v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6\"/><path class=\"p\" d=\"M5 11h14v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z\"/><path class=\"t\" d=\"M9 3v9M15 3v9\"/><path class=\"e\" d=\"M12 1l-2 4h3l-2 4\"/>",
  // Mission Mars : une station spatiale et ses panneaux.
  x10: "<rect class=\"c\" x=\"8\" y=\"8\" width=\"8\" height=\"8\" rx=\"1.5\"/><rect class=\"p\" x=\"1\" y=\"10\" width=\"6\" height=\"4\"/><rect class=\"p\" x=\"17\" y=\"10\" width=\"6\" height=\"4\"/><path class=\"t\" d=\"M12 8V3M12 16v5M10 3h4\"/>",
  // Le traître : une molécule à deux grosses boules, et un bras en plus.
  x11: "<circle class=\"e\" cx=\"8\" cy=\"12\" r=\"4.5\"/><circle class=\"p\" cx=\"17\" cy=\"9\" r=\"3.8\"/><circle class=\"c\" cx=\"3\" cy=\"6\" r=\"2.5\"/><circle class=\"c\" cx=\"3\" cy=\"18\" r=\"2.5\"/><circle class=\"c\" cx=\"8\" cy=\"20.5\" r=\"2.5\"/><circle class=\"c\" cx=\"21\" cy=\"4\" r=\"2.2\"/><path class=\"t\" d=\"M12 10.5l1.5-.5M19 6.5l1-1\"/>",
  // Le carburant de course : une voiture de course.
  x12: "<path class=\"p\" d=\"M3 15l3-5h9l5 5v3H3Z\"/><circle class=\"c\" cx=\"7\" cy=\"18\" r=\"2.5\"/><circle class=\"c\" cx=\"17\" cy=\"18\" r=\"2.5\"/><path class=\"t\" d=\"M9 10V7h4M21 17h2\"/><path class=\"e\" d=\"M18 12h3l-1-2\"/>",
  // Le triple verrou : deux boules, trois liaisons.
  x13: "<circle class=\"p\" cx=\"6.5\" cy=\"12\" r=\"5\"/><circle class=\"p\" cx=\"17.5\" cy=\"12\" r=\"5\"/><path class=\"t\" d=\"M11 9.8h2M11 12h2M11 14.2h2\"/>",
  // L'alliance : deux grosses boules côte à côte, six petites autour.
  x14: "<circle class=\"e\" cx=\"8\" cy=\"12\" r=\"4\"/><circle class=\"e\" cx=\"16\" cy=\"12\" r=\"4\"/><circle class=\"c\" cx=\"3\" cy=\"6\" r=\"2.2\"/><circle class=\"c\" cx=\"3\" cy=\"18\" r=\"2.2\"/><circle class=\"c\" cx=\"8\" cy=\"20.5\" r=\"2.2\"/><circle class=\"c\" cx=\"21\" cy=\"6\" r=\"2.2\"/><circle class=\"c\" cx=\"21\" cy=\"18\" r=\"2.2\"/><circle class=\"c\" cx=\"16\" cy=\"3.5\" r=\"2.2\"/><path class=\"t\" d=\"M12 12h0\"/>",
  // Le gros coup : une bouteille de gaz et sa flamme.
  x15: "<path class=\"c\" d=\"M7 21V8a5 5 0 0 1 10 0v13Z\"/><path class=\"t\" d=\"M10 3h4M12 1v2\"/><path class=\"p\" d=\"M12 10q3 4 1.5 7.5-1.5 2-3 0Q9 14 12 10Z\"/>",
  // Nourrir le monde : une usine et sa cheminée.
  x16: "<path class=\"p\" d=\"M3 21V11l5 3V11l5 3V11l5 3v7Z\"/><rect class=\"e\" x=\"16\" y=\"3\" width=\"3\" height=\"11\"/><path class=\"t\" d=\"M17.5 3q-2-2-1-4M18.5 3q2-2 1-4\"/><rect class=\"c\" x=\"6\" y=\"16\" width=\"3\" height=\"3\"/><rect class=\"c\" x=\"11\" y=\"16\" width=\"3\" height=\"3\"/>",
  // Le carburant liquide : un bidon à moitié plein.
  x17: "<path class=\"c\" d=\"M8 3h8v5l3 3v10H5V11l3-3Z\"/><path class=\"p\" d=\"M5 14h14v7H5Z\"/><path class=\"t\" d=\"M8 3v3M16 3v3M9 1h6\"/><path class=\"e\" d=\"M18 9l3-3M20 8l2-2\"/>",
  // La légendaire : une feuille au soleil.
  x18: "<path class=\"p\" d=\"M4 20Q4 6 20 4q-2 14-16 16Z\"/><path class=\"t\" d=\"M4 20 16 8M8 18q1-5 4-8\"/><circle class=\"c\" cx=\"19\" cy=\"18\" r=\"2.5\"/><path class=\"t\" d=\"M19 13.5v1.5M23 18h-1.5M19 22.5V21\"/>",
  // ---- les parenthèses ----
  // Le champ coupé en deux : un rectangle et sa clôture.
  p1: "<rect class=\"c\" x=\"2.5\" y=\"6\" width=\"19\" height=\"12\" rx=\"1.2\"/><path class=\"p\" d=\"M3.7 6h5.8v12H3.7a1.2 1.2 0 0 1-1.2-1.2V7.2A1.2 1.2 0 0 1 3.7 6Z\"/><path class=\"t\" d=\"M9.5 3.5v17\"/>",
  // Le moins devant la porte : une porte ronde, un trait devant.
  p2: "<path class=\"p\" d=\"M10 21V9a5.5 5.5 0 0 1 11 0v12Z\"/><circle class=\"c\" cx=\"18\" cy=\"14.5\" r=\"1.2\"/><path class=\"t\" d=\"M2 13h5.5M8 21h15\"/>",
  // Les quatre parcelles : un rectangle, deux clôtures en croix.
  p3: "<rect class=\"c\" x=\"2.5\" y=\"3.5\" width=\"19\" height=\"17\" rx=\"1.2\"/><rect class=\"p\" x=\"2.5\" y=\"3.5\" width=\"7\" height=\"6\"/><rect class=\"p\" x=\"9.5\" y=\"9.5\" width=\"12\" height=\"11\"/><path class=\"t\" d=\"M9.5 1.5v21M.5 9.5h23\"/>",
  // Le côté partagé : deux parcelles de même hauteur, prêtes à être collées.
  p4: "<rect class=\"c\" x=\"1.5\" y=\"6.5\" width=\"6.5\" height=\"11\"/><rect class=\"p\" x=\"12.5\" y=\"6.5\" width=\"10\" height=\"11\"/><path class=\"e\" d=\"M7.2 5h1.9v14H7.2ZM11.4 5h1.9v14h-1.9Z\"/>",
  // Le carré qui grandit : un carré, deux bandes, un coin.
  p5: "<rect class=\"c\" x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"1.2\"/><rect class=\"p\" x=\"3\" y=\"9\" width=\"12\" height=\"12\"/><path class=\"t\" d=\"M15 3v18M3 9h18\"/><rect class=\"e\" x=\"15\" y=\"3\" width=\"6\" height=\"6\"/>",
  // Le carré qui rétrécit : un carré plein, et le contour de ce qu'il était.
  p6: "<rect class=\"c\" x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"1.2\"/><rect class=\"p\" x=\"3\" y=\"3\" width=\"11\" height=\"11\"/><path class=\"t\" d=\"M20 20l-4-4M16 19.2V16h3.2\"/>",
  // Le coin découpé : un carré en L, et le petit carré retiré.
  p7: "<path class=\"p\" d=\"M2.5 2.5h17v10h-7v7h-10Z\"/><rect class=\"c\" x=\"15\" y=\"15\" width=\"6.5\" height=\"6.5\"/>",
  // Les trois empreintes : une loupe sur un carré.
  p8: "<rect class=\"p\" x=\"2.5\" y=\"2.5\" width=\"10\" height=\"10\" rx=\"1.2\"/><circle class=\"c\" cx=\"13.5\" cy=\"13.5\" r=\"5.2\"/><path class=\"t\" d=\"M17.4 17.4 22 22\"/>",
  // Les poupées russes : une poupée, sa ceinture, son visage.
  p9: "<path class=\"p\" d=\"M12 1.8a4.2 4.2 0 0 1 4.2 4.2c0 2.2 3.3 4 3.3 9.2a7.5 7.5 0 0 1-15 0c0-5.2 3.3-7 3.3-9.2A4.2 4.2 0 0 1 12 1.8Z\"/><circle class=\"c\" cx=\"12\" cy=\"6.3\" r=\"2.3\"/><path class=\"t\" d=\"M5 14.5h14\"/>",
  // Le zéro caché : deux boîtes, un zéro dans l'une.
  p10: "<rect class=\"p\" x=\"1.5\" y=\"7.5\" width=\"9\" height=\"10\" rx=\"1.2\"/><rect class=\"c\" x=\"13.5\" y=\"7.5\" width=\"9\" height=\"10\" rx=\"1.2\"/><ellipse class=\"t\" cx=\"18\" cy=\"12.5\" rx=\"1.9\" ry=\"2.7\"/><circle class=\"e\" cx=\"12\" cy=\"12.5\" r=\".9\"/>",
  // Le fond de la vallée : une courbe, une bille au plus bas.
  p11: "<path class=\"t\" d=\"M3 3q9 30 18 0M1.5 21.5h21\"/><circle class=\"p\" cx=\"12\" cy=\"15.3\" r=\"2.7\"/>",
  // ---- le poids de l'air ----
  // Le verre retourné : un verre plein, tête en bas, et la carte qui le ferme.
  air1: "<path class=\"p\" d=\"M8 3h8l1.5 13.5h-11Z\"/><rect class=\"e\" x=\"3.5\" y=\"17.2\" width=\"17\" height=\"2\" rx=\".7\"/><path class=\"t\" d=\"M12 23v-2.2\"/>",
  // Le bidon qui se froisse : un bidon aux flancs rentrés, son bouchon.
  air2: "<path class=\"p\" d=\"M6.5 6.5h11L15 11.5l2.5 4-1.5 6H8l-1.5-6 2.5-4Z\"/><rect class=\"e\" x=\"10\" y=\"2.5\" width=\"4\" height=\"4\" rx=\".8\"/>",
  // Seize chevaux : une boule en deux moitiés, tirée des deux côtés.
  air3: "<circle class=\"p\" cx=\"12\" cy=\"12\" r=\"6.3\"/><path class=\"t\" d=\"M12 4.2v15.6M5.7 12H1.5M18.3 12h4.2M3.6 9.8 1.5 12l2.1 2.2M20.4 9.8l2.1 2.2-2.1 2.2\"/>",
  // Le caillou au peson : un caillou pendu à un ressort, au-dessus d'un bocal d'eau.
  air4: "<path class=\"t\" d=\"M12 1.5v2.5l-2.5 1.2 5 1.6-5 1.6 5 1.6L12 11.2v1.8\"/><path class=\"e\" d=\"M9 13h6l1 3.5-3 1.5-4.5-1.5Z\"/><path class=\"c\" d=\"M4 15.5h16V22H4Z\"/><path class=\"t\" d=\"M4 12.5V22h16v-9.5\"/>",
  // Flotte ou coule : une barque sur l'eau, une boule au fond.
  air5: "<path class=\"p\" d=\"M3.5 5.5h11l-2.4 5H5.9Z\"/><path class=\"t\" d=\"M1.5 10.5q2.6-2 5.2 0t5.2 0 5.2 0 5.2 0\"/><circle class=\"e\" cx=\"17.5\" cy=\"19\" r=\"2.7\"/>",
  // Le clou et la raquette : un clou planté dans une planche.
  air6: "<rect class=\"e\" x=\"7\" y=\"2.5\" width=\"10\" height=\"2.6\" rx=\".8\"/><path class=\"p\" d=\"M10.5 5.1h3V15.5L12 20.5l-1.5-5Z\"/><path class=\"t\" d=\"M2 17.5h6M16 17.5h6\"/>",
  // La colonne de dix mètres : un long tube retourné sur une cuvette.
  air7: "<path class=\"p\" d=\"M4 18h16v3.5H4Z\"/><rect class=\"c\" x=\"10\" y=\"1.5\" width=\"4\" height=\"18\" rx=\"1.3\"/><rect class=\"p\" x=\"10\" y=\"7\" width=\"4\" height=\"12.5\"/><path class=\"t\" d=\"M4 15v6.5h16V15\"/>",
  // Plus profond, plus fort : un tonneau, un tuyau fin planté dessus.
  air8: "<path class=\"p\" d=\"M6 12q-2.2 5 0 10h12q2.2-5 0-10Z\"/><path class=\"t\" d=\"M5 17h14M12 12V2.5M9.8 1.5l2.2 2 2.2-2\"/>",
  // Le fond qui tombe : un tube, et le disque qui se détache.
  air9: "<rect class=\"c\" x=\"8\" y=\"1.5\" width=\"8\" height=\"14\"/><rect class=\"p\" x=\"8\" y=\"8.5\" width=\"8\" height=\"7\"/><rect class=\"e\" x=\"6.5\" y=\"18.6\" width=\"11\" height=\"2.2\" rx=\".8\" transform=\"rotate(-13 12 19.7)\"/>",
  // La seringue bouchée : une seringue couchée, un doigt sur l'embout.
  air10: "<rect class=\"c\" x=\"5.5\" y=\"8.5\" width=\"12\" height=\"7\" rx=\"1\"/><rect class=\"p\" x=\"10.5\" y=\"8.5\" width=\"3\" height=\"7\"/><path class=\"t\" d=\"M13.5 12h8.5M22 9v6M5.5 12H4\"/><circle class=\"e\" cx=\"2.7\" cy=\"12\" r=\"1.7\"/>",
  // La montagne et le ballon : deux sommets, un ballon au-dessus.
  air11: "<path class=\"p\" d=\"M1.5 21.5 8.5 9l4 6 2.5-3 7 9.5Z\"/><circle class=\"c\" cx=\"18\" cy=\"5\" r=\"3.2\"/><path class=\"t\" d=\"M18 8.2v2.8\"/>",
  // Le souffle qui aspire : deux feuilles qui se rapprochent, le souffle entre elles.
  air12: "<path class=\"p\" d=\"M11 2.5h2v10h2.3L12 17.5 8.7 12.5H11Z\"/><path class=\"t\" d=\"M6 3q4.5 9 0 18.5M18 3q-4.5 9 0 18.5\"/>",
  // ---- l'archipel « Les Nombres » : quarante-sept dessins, rangés dans leur fichier ----
  ...PICTOS_DES_NOMBRES,
  // ---- l'archipel « Les Formes » : trente dessins, rangés dans leur fichier ----
  ...PICTOS_DES_FORMES,
  // ---- les vingt-deux îles du 4 décembre 2026 : un dessin par étape du primaire ----
  ...PICTOS_DE_L_OCEAN,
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
