/*
  LES PICTOGRAMMES DE L'ARCHIPEL « LES FORMES »
  =============================================
  Trente petits dessins, un par étape des trois îles de l'archipel (2 décembre 2026), et six
  pour la quatrième île, « La maquette » (14 décembre 2026).
  Mêmes règles que dans pictos.js, qui les ajoute aux siens :
    - un carré de 24 sur 24 ;
    - quatre classes d'une lettre : t (trait), p (plein, couleur de l'île), e (plein, à
      l'encre), c (blanc cerné) ;
    - le dessin montre l'OBJET qu'on a entre les mains (la feuille pliée, la roue, le
      parchemin), jamais la notion, et jamais un chiffre écrit.

  Quelques dessins sont comptés, pas seulement jolis : la fleur a six pétales tracés au
  rayon du cercle, la photocopie est deux fois plus grande que l'original, le verre est
  rempli au tiers, la boule touche la boîte en haut, en bas et sur les côtés, le géant
  est deux fois plus haut que l'enfant, le parchemin compte trois pas puis deux, les deux
  flèches avancent de 3 et 2 puis de 1 et 4, le toit monte de 2 pour 3, les rails aussi
  montent de 3 pour 2, la cachette est à 3 et 4 du puits sur un cercle de rayon 5, et la
  tour a bien un troisième étage.
*/

import { PICTO_A_VENIR } from "./lignes-de-l-ocean.js";

export const PICTOS_DES_FORMES = {
  // ---- règle et compas ----
  // La fleur à six pétales : la rosace, six pétales dans un cercle.
  compas1: '<circle class="c" cx="12" cy="12" r="9.5"/><path class="p" d="M12 12A9.5 9.5 0 0 1 12 2.5A9.5 9.5 0 0 1 12 12ZM12 12A9.5 9.5 0 0 1 20.23 7.25A9.5 9.5 0 0 1 12 12ZM12 12A9.5 9.5 0 0 1 20.23 16.75A9.5 9.5 0 0 1 12 12ZM12 12A9.5 9.5 0 0 1 12 21.5A9.5 9.5 0 0 1 12 12ZM12 12A9.5 9.5 0 0 1 3.77 16.75A9.5 9.5 0 0 1 12 12ZM12 12A9.5 9.5 0 0 1 3.77 7.25A9.5 9.5 0 0 1 12 12Z"/>',
  // Le milieu sans mesurer : une route entre deux villages, quatre coups de compas, le panneau.
  compas2: '<path class="t" d="M4 12h16M9.4 2.4A11 11 0 0 1 14 7.4M14.6 2.4A11 11 0 0 0 10 7.4M9.4 21.6A11 11 0 0 0 14 16.6M14.6 21.6A11 11 0 0 1 10 16.6"/><circle class="e" cx="4" cy="12" r="1.7"/><circle class="e" cx="20" cy="12" r="1.7"/><circle class="p" cx="12" cy="12" r="2.4"/>',
  // Le pliage : le pli de la feuille, une aile à l'encre et son empreinte de l'autre côté.
  compas3: '<path class="p" d="M12 12C8 4 2.5 4 3 9.5 3.3 12.5 7 12.5 12 12 6 13.5 4 16.5 5.5 19.5 7.5 22 11 18 12 12Z"/><path class="c" d="M12 12C16 4 21.5 4 21 9.5 20.7 12.5 17 12.5 12 12 18 13.5 20 16.5 18.5 19.5 16.5 22 13 18 12 12Z"/><path class="t" d="M12 2v20"/>',
  // Le coin partagé : une pointe de tarte et le trait du couteau.
  compas4: '<path class="p" d="M3 20h18A18 18 0 0 0 14.57 6.21Z"/><path class="t" d="M3 20 22 11.1"/>',
  // Les trois coins déchirés : trois coins de papier posés pointe contre pointe.
  compas5: '<path class="p" d="M12 17h10A10 10 0 0 0 15.42 7.6Z"/><path class="c" d="M12 17 15.42 7.6A10 10 0 0 0 6.26 8.81Z"/><path class="e" d="M12 17 6.26 8.81A10 10 0 0 0 2 17Z"/><path class="t" d="M12 17 6.26 8.81A10 10 0 0 0 2 17Z"/>',
  // Trois baguettes : une longue, deux courtes qui ne se rejoignent pas.
  compas6: '<rect class="p" x="2" y="17.5" width="20" height="3" rx="1.5"/><path class="c" d="M2.7 15.9 5.3 17.1 9.8 7.6 7.2 6.4Z"/><path class="c" d="M18.7 17 21.3 16 18.8 10 16.2 11Z"/>',
  // Demi-tour : une carte à jouer, un cœur à l'endroit, un cœur à l'envers.
  compas7: '<rect class="c" x="5.5" y="2" width="13" height="20" rx="1.8"/><path class="p" d="M9.7 10C6.6 7.6 7.3 4.7 9.7 6.3 12.1 4.7 12.8 7.6 9.7 10Z"/><path class="p" d="M14.3 14C17.4 16.4 16.7 19.3 14.3 17.7 11.9 19.3 11.2 16.4 14.3 14Z"/><circle class="e" cx="12" cy="12" r="1.1"/>',
  // Glisser, tourner : un fanion, son jumeau qui a glissé, et la flèche qui tourne.
  compas8: '<path class="p" d="M3 13.5v-9l7 4.5Z"/><path class="c" d="M13.5 13.5v-9l7 4.5Z"/><path class="t" d="M6 20.5a6.5 6.5 0 0 1 11.5-.6"/><path class="e" d="M18.6 22.4l1-4.6-4.1 1.6Z"/>',
  // Le sol sans trou : trois carreaux à six côtés, serrés les uns contre les autres.
  compas9: '<path class="p" d="M7.5 2.3 12 4.9v5.2l-4.5 2.6L3 10.1V4.9Z"/><path class="c" d="M16.5 2.3 21 4.9v5.2l-4.5 2.6L12 10.1V4.9Z"/><path class="e" d="M12 10.1l4.5 2.6v5.2L12 20.5l-4.5-2.6v-5.2Z"/><path class="t" d="M12 10.1l4.5 2.6v5.2L12 20.5l-4.5-2.6v-5.2Z"/>',
  // Le cercle voit tout : deux piquets, le fil tendu, et le promeneur sur le cercle.
  compas10: '<circle class="c" cx="12" cy="12" r="9.5"/><path class="p" d="M2.5 12h19L16.75 3.77Z"/><circle class="e" cx="2.5" cy="12" r="1.7"/><circle class="e" cx="21.5" cy="12" r="1.7"/>',
  // La photocopieuse : une feuille, et sa copie deux fois plus grande.
  compas11: '<rect class="c" x="1.5" y="12.5" width="6" height="8" rx=".8"/><path class="p" d="M3 18.5h3l-3-3Z"/><rect class="c" x="10" y="4.5" width="12" height="16" rx=".8"/><path class="p" d="M13 16.5h6l-6-6Z"/>',
  // Le triangle au téléphone (14 décembre 2026) : un triangle tracé de ses trois côtés, et les
  // deux coups de compas qui se croisent à son sommet.
  compas13: '<path class="p" d="M3 19H21L14.3 9.1Z"/><path class="t" d="M16.1 11.6A15 15 0 0 0 11.9 7M16.9 7.7A12 12 0 0 0 12.1 11"/><circle class="e" cx="3" cy="19" r="1.6"/><circle class="e" cx="21" cy="19" r="1.6"/><circle class="e" cx="14.3" cy="9.1" r="1.4"/>',
  // Les baguettes croisées (la nuit du 14 décembre 2026) : un parallélogramme et ses diagonales.
  compas14: '<path class="p" d="M2 18L8 6H22L16 18Z"/><path class="t" d="M2 18L22 6M8 6L16 18"/><circle class="e" cx="12" cy="12" r="1.6"/>',
  // Le Z des parallèles : deux droites parallèles, une sécante, et les deux coins du Z.
  compas15: '<path class="p" d="M13.75 7L9.75 7A4 4 0 0 0 12.43 10.78Z"/><path class="p" d="M10.25 17L14.25 17A4 4 0 0 0 11.57 13.22Z"/><path class="t" d="M1 7H23M1 17H23M15.5 2L8.5 22"/>',
  // Trois hauteurs, un point : un triangle, une hauteur et son angle droit.
  compas16: '<path class="p" d="M2 20H22L15 4Z"/><path class="t" d="M15 4V20M12.5 20V17.5H15"/><circle class="e" cx="15" cy="4" r="1.6"/>',
  // ---- le plein et le creux ----
  // La clôture et le gazon : une pelouse derrière sa barrière.
  plein1: '<path class="p" d="M2 6h20v10.5H2Z"/><path class="t" d="M2 16.5h20M4 13.5v7M8 13.5v7M12 13.5v7M16 13.5v7M20 13.5v7"/>',
  // Le triangle est un demi-rectangle : un carton coupé d'un coin à l'autre.
  plein2: '<rect class="c" x="2.5" y="5" width="19" height="14"/><path class="p" d="M2.5 19h19V5Z"/>',
  // Le tour de la roue : une roue posée sur une règle.
  plein3: '<rect class="p" x="1.5" y="17" width="21" height="4.5" rx=".8"/><path class="t" d="M5.5 17v2M9.5 17v2M13.5 17v2M17.5 17v2"/><circle class="c" cx="9" cy="10" r="6.9"/><path class="t" d="M9 3.1v13.8M2.1 10h13.8"/><circle class="e" cx="9" cy="10" r="1.4"/>',
  // La pizza en bandes : une pizza découpée en anneaux, et le coup de couteau jusqu'au centre.
  plein4: '<circle class="p" cx="12" cy="12" r="9.5"/><circle class="c" cx="12" cy="12" r="6.3"/><circle class="p" cx="12" cy="12" r="3.1"/><path class="t" d="M12 12h9.5"/>',
  // Empiler les étages : trois étages posés l'un sur l'autre.
  plein5: '<path class="c" d="M3.5 6.5 8 2.5h13v14.5l-4.5 4V6.5Z"/><rect class="p" x="3.5" y="16.5" width="13" height="5"/><rect class="p" x="3.5" y="11.5" width="13" height="5"/><rect class="p" x="3.5" y="6.5" width="13" height="5"/><path class="t" d="M16.5 6.5 21 2.5"/>',
  // Changer de bouteille : une bouteille, et un cube creux à moitié rempli.
  plein6: '<path class="p" d="M2.5 22V11.5q0-2 1.5-3.5V4.5h3V8q1.5 1.5 1.5 3.5V22Z"/><rect class="e" x="3.5" y="1.5" width="4" height="3" rx=".7"/><path class="c" d="M12 12.5h8V22h-8Z"/><path class="p" d="M12 17.5h8V22h-8Z"/><path class="t" d="M12 12.5l2.5-3h8l-2.5 3M22.5 9.5V19L20 22"/>',
  // Trois pour remplir : un cornet et un verre droit de même ouverture, le verre rempli au tiers.
  plein7: '<path class="p" d="M2 7 6.5 21.5 11 7Z"/><ellipse class="c" cx="6.5" cy="7" rx="4.5" ry="1.8"/><path class="c" d="M13 7v13a4.5 1.8 0 0 0 9 0V7"/><path class="p" d="M13 15.5V20a4.5 1.8 0 0 0 9 0v-4.5a4.5 1.8 0 0 1-9 0Z"/><ellipse class="c" cx="17.5" cy="7" rx="4.5" ry="1.8"/>',
  // La boule dans la boîte : une boule qui touche sa boîte ronde de partout.
  plein8: '<path class="c" d="M4 4a8 2.2 0 0 1 16 0v16a8 2.2 0 0 1-16 0Z"/><circle class="p" cx="12" cy="12" r="8"/><path class="t" d="M4 4a8 2.2 0 0 0 16 0"/>',
  // Le géant ne tient pas debout : un enfant, et un géant deux fois plus haut.
  plein9: '<circle class="p" cx="4.8" cy="14.2" r="1.7"/><path class="t" d="M4.8 15.9v3.3M4.8 19.2 3 22.4M4.8 19.2l1.8 3.2M2.6 17.3H7"/><circle class="p" cx="15.5" cy="5" r="3.4"/><path class="t" d="M15.5 8.4V15M15.5 15l-3.6 6.4M15.5 15l3.6 6.4M11.1 11.2h8.8"/>',
  // ---- la carte au trésor ----
  // Touché, coulé : le quadrillage, une case visée, un tir dans l'eau.
  tresor1: '<rect class="c" x="3" y="3" width="18" height="18"/><rect class="p" x="9" y="3" width="6" height="6"/><path class="t" d="M9 3v18M15 3v18M3 9h18M3 15h18"/><circle class="e" cx="18" cy="18" r="1.7"/>',
  // Trois pas à l'est, deux au nord : le départ, trois pas vers la droite, deux vers le haut.
  tresor2: '<circle class="c" cx="4" cy="19" r="2.5"/><circle class="e" cx="9" cy="19" r="1.5"/><circle class="e" cx="14" cy="19" r="1.5"/><circle class="e" cx="19" cy="19" r="1.5"/><circle class="e" cx="19" cy="14" r="1.5"/><circle class="p" cx="19" cy="8" r="3.2"/>',
  // Le tour du monde : un globe, ses lignes, et un bateau quelque part.
  tresor3: '<circle class="c" cx="12" cy="12" r="9.5"/><ellipse class="t" cx="12" cy="12" rx="4.2" ry="9.5"/><path class="t" d="M2.5 12h19M4.3 6.5h15.4M4.3 17.5h15.4"/><circle class="p" cx="16.6" cy="8.6" r="2.4"/>',
  // Bout à bout : deux flèches, la seconde part d'où la première arrive.
  // Un globe, son équateur et un méridien.
  tresor3: '<circle class="c" cx="12" cy="12" r="9.5"/><path class="t" d="M2.5 12h19M12 2.5a5.5 9.5 0 0 1 0 19M12 2.5a5.5 9.5 0 0 0 0 19"/><circle class="p" cx="16" cy="8" r="2"/>',
  tresor4: '<path class="t" d="M3 20 12 14M12 14 15 2"/><path class="e" d="M12 14 10.3 17.2 8.4 14.4Z"/><path class="e" d="M15 2 15.9 5.5 12.6 4.7Z"/><circle class="c" cx="3" cy="20" r="2.2"/>',
  // Le milieu du pont : un pont sur l'eau, et son pilier.
  tresor5: '<path class="p" d="M1.5 8h21v3.5h-21Z"/><rect class="c" x="10.3" y="11.5" width="3.4" height="9"/><path class="t" d="M1.5 5v3M22.5 5v3M1.5 20.5q2.2-2 4.4 0M18.1 20.5q2.2-2 4.4 0"/>',
  // La pente du toit : une maison sous un toit à une seule pente.
  tresor6: '<path class="c" d="M5 17.3 19 7.9V21.5H5Z"/><path class="p" d="M3 15 21 3v3.6L3 18.6Z"/><rect class="e" x="10.5" y="16" width="3" height="5.5"/>',
  // Les rails : deux rails qui filent côte à côte sur leurs traverses.
  tresor7: '<rect class="p" x="4.7" y="17" width="7.6" height="2"/><rect class="p" x="7.7" y="12.5" width="7.6" height="2"/><rect class="p" x="10.7" y="8" width="7.6" height="2"/><rect class="p" x="13.7" y="3.5" width="7.6" height="2"/><path class="t" d="M4 21 16 3M9 21 21 3"/>',
  // L'équerre invisible : deux murs qui se rencontrent, et l'équerre glissée dans le coin.
  tresor8: '<path class="p" d="M2 2h3.5v16.5H22V22H2Z"/><path class="c" d="M7.5 16.5h10l-10-10Z"/>',
  // Le rond sur la carte : le puits, la corde tendue, une cachette sur le cercle.
  tresor9: '<circle class="t" cx="12" cy="12" r="9"/><path class="t" d="M12 12 17.4 4.8"/><circle class="c" cx="12" cy="12" r="2.8"/><circle class="e" cx="12" cy="12" r="1"/><circle class="p" cx="17.4" cy="4.8" r="2.6"/>',
  // Un étage de plus : une tour, et quelque chose qui brille au troisième étage.
  tresor10: '<path class="t" d="M2 22h20"/><rect class="c" x="7" y="2" width="10" height="20"/><path class="t" d="M7 7h10M7 12h10M7 17h10"/><rect class="p" x="9.5" y="3.4" width="5" height="2.4"/><rect class="e" x="10.6" y="18.6" width="2.8" height="3.4"/>',
  // ---- la maquette (14 décembre 2026) ----
  // Le dé à plat : la croix de six carrés, le 1 et le 6 aux deux bouts de la rangée de quatre, à un carré l'un de l'autre.
  maquette1: '<path class="c" d="M1 9.25h22v5.5H1ZM6.5 3.75h5.5v5.5H6.5ZM6.5 14.75h5.5v5.5H6.5Z"/><path class="t" d="M6.5 9.25v5.5M12 9.25v5.5M17.5 9.25v5.5"/><path class="p" d="M12 9.25h5.5v5.5H12Z"/><circle class="e" cx="3.75" cy="12" r="1"/>',
  // La boîte qui penche : un pavé en perspective, la face de devant entière, les deux autres en biais.
  maquette2: '<path class="c" d="M2 9h14v13H2Z"/><path class="p" d="M2 9l6-6h14l-6 6ZM16 9l6-6v13l-6 6Z"/>',
  // La mouche dans la boîte : une boîte en fil de fer, et la mouche au milieu.
  maquette3: '<path class="t" d="M2 8h14v14H2ZM8 2h14v14H8ZM2 8l6-6M16 8l6-6M16 22l6-6M2 22l6-6"/><ellipse class="c" cx="10" cy="11" rx="2.4" ry="1.5"/><ellipse class="c" cx="14" cy="11" rx="2.4" ry="1.5"/><circle class="e" cx="12" cy="13" r="2"/>',
  // Le cornet déplié : un cornet de glace, la boule posée dessus.
  maquette4: '<circle class="c" cx="12" cy="7.5" r="5.5"/><path class="p" d="M5 10h14l-7 13Z"/>',
  // Trancher le fromage : une bûche couchée, et sa tranche ronde posée à côté.
  maquette5: '<path class="c" d="M5 6h10v14H5Z"/><ellipse class="c" cx="5" cy="13" rx="2.5" ry="7"/><ellipse class="p" cx="20" cy="13" rx="2.5" ry="7"/><path class="t" d="M17.5 2v3"/>',
  // Vu du ciel : un drone en haut, et ce qu'il voit d'un cône debout : un rond et sa pointe.
  maquette6: '<path class="t" d="M5 5h14"/><circle class="c" cx="5" cy="5" r="3"/><circle class="c" cx="19" cy="5" r="3"/><rect class="e" x="9" y="4" width="6" height="4" rx="1"/><circle class="p" cx="12" cy="18" r="5"/><circle class="e" cx="12" cy="18" r="1"/>',
  // ---- les étapes de la seconde (11 décembre 2026), en construction : la barrière de chantier,
  // comme sur les îles de l'océan. Leur dessin viendra avec leur fiche.
  compas12: PICTO_A_VENIR,
  tresor11: PICTO_A_VENIR,
  tresor12: PICTO_A_VENIR,
  // Deux flèches d'un même point, et le parallélogramme qu'elles tendent. (14 décembre 2026)
  tresor13: '<path class="p" d="M3 19L11 16L21 8L13 11Z"/><path class="t" d="M3 19L11 16M3 19L13 11"/><circle class="e" cx="3" cy="19" r="1.6"/>',
};
