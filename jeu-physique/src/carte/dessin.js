/*
  LE DESSIN DE LA CARTE
  =====================
  Ce fichier écrit le dessin de la carte : la mer, les îles, les sentiers, les
  pictogrammes. Il ne calcule pas où sont les choses (c'est geometrie.js et monde.js) :
  il les dessine.

  Le dessin est du SVG : une image décrite par du texte, que le navigateur trace. Chaque
  fonction rend un morceau de ce texte ; dessinerLeMonde() les assemble.

  Pourquoi du texte, et pas des balises écrites dans un composant Svelte ? La carte
  compte plusieurs milliers de petites formes qui ne bougent jamais. Les écrire d'un coup
  en texte est plus simple et plus rapide que de les confier une à une à Svelte.
  Ce texte ne contient que ce que ce fichier fabrique : jamais rien que le joueur a tapé.

  L'image n'a pas de feuille de style : chaque forme porte ses couleurs sur elle.
*/
import { A, B, H, ecran, decle, cle, creerHasard, etatDeLaCase } from "./geometrie.js";
import { habiller } from "./pictos.js";
import { TOUS_LES_LIENS } from "./monde.js";
import { dessinerLeNidSurLaCarte } from "./dragon.js";

// ---------------------------------------------------------------------------------------
// 1. Les couleurs
// ---------------------------------------------------------------------------------------
// Pour chaque sol : deux teintes du dessus (alternées, pour deviner le damier), la face
// gauche (éclairée), la face droite (à l'ombre), et la « lèvre » du haut de chaque face.
const SOLS = {
  herbe:   { dessus: ["#97d45f", "#8ecb56"], gauche: "#b9875a", droite: "#93653c", levreG: "#74b545", levreD: "#5f9d38" },
  prairie: { dessus: ["#7fcf8a", "#76c681"], gauche: "#a8825a", droite: "#86623e", levreG: "#5fae6c", levreD: "#4f9a5d" },
  sable:   { dessus: ["#f6e1a4", "#f0d997"], gauche: "#dfc078", droite: "#c7a65d", levreG: "#ead08b", levreD: "#d6b870" },
  roche:   { dessus: ["#c9c4bc", "#c0bbb3"], gauche: "#a39e97", droite: "#827d77", levreG: "#b3aea6", levreD: "#938e88" },
  neige:   { dessus: ["#ffffff", "#f3f8fc"], gauche: "#c3ced9", droite: "#9fabb8", levreG: "#e4ecf3", levreD: "#c9d4de" },
  eau:     { dessus: ["#6fd0f0", "#63c7ea"], gauche: "#a8825a", droite: "#86623e", levreG: "#5fae6c", levreD: "#4f9a5d" },
  brume:   { dessus: ["#a9c3d6", "#a2bdd1"], gauche: "#8eaabf", droite: "#7895ab", levreG: "#9bb6ca", levreD: "#86a2b8" },
  // Deux sols de l'archipel « Les Nombres » : la glace de l'île « Sous zéro », le pavage de
  // terre cuite de l'île « Les briques ».
  banquise: { dessus: ["#f1f8fc", "#e4f0f8"], gauche: "#9fc4de", droite: "#7aa6c6", levreG: "#cfe6f3", levreD: "#b3d3e6" },
  pave:     { dessus: ["#ecd3b8", "#e3c6a8"], gauche: "#b9805a", droite: "#96603e", levreG: "#d3ab8a", levreD: "#ba8e6d" },
};
// Le sentier, selon l'état de l'étape à laquelle il mène : [le bord de la case, son pavé].
const SENTIER = {
  traverse: ["#f5b93a", "#ffdc74"],   // doré : le chemin parcouru
  ouvert:   ["#f2a35a", "#fff1cf"],   // clair, bordé d'orange : le chemin qui s'ouvre
  envue:    ["#9fa8a1", "#c3cac4"],   // gris : pas encore
};
// Le socle rond d'une étape : [le dessus, la tranche].
const SOCLE = {
  traverse: ["#f2a81d", "#c9860f"],
  ouvert:   ["#ff8a1f", "#d96c0a"],
  envue:    ["#9aa39d", "#7e8781"],
};

// Écrit un nombre avec une décimale au plus : le dessin reste court.
function n(x) {
  return String(Math.round(x * 10) / 10);
}
// Écrit une liste de points [x, y] pour un polygone.
function points(liste) {
  return liste.map(([x, y]) => n(x) + "," + n(y)).join(" ");
}

// ---------------------------------------------------------------------------------------
// 2. Les petits dessins du décor
// ---------------------------------------------------------------------------------------
// Chacun est tracé autour du point (0, 0), qui sera le centre de sa case. Les y négatifs
// montent. « ombre » pose une tache sombre au pied du dessin.
function ombre(rx = 8, ry = 3.5) {
  return `<ellipse cx="0" cy="1" rx="${rx}" ry="${ry}" fill="#1d3b2a" opacity=".18"/>`;
}

const DECORS = {
  conifere: ombre() +
    '<rect x="-1.6" y="-7" width="3.2" height="8" fill="#7a5230"/>' +
    '<path d="M0-23 11-5-11-5Z" fill="#4bab64"/><path d="M0-23 11-5 0-5Z" fill="#37904f"/>' +
    '<path d="M0-32 8-15-8-15Z" fill="#5cbd72"/><path d="M0-32 8-15 0-15Z" fill="#43a05b"/>',
  arbre: ombre() +
    '<rect x="-1.8" y="-9" width="3.6" height="10" fill="#80552f"/>' +
    '<circle cx="0" cy="-17" r="10" fill="#5dba5a"/><path d="M0-27a10 10 0 0 1 0 20Z" fill="#46a04b"/>' +
    '<circle cx="-3.5" cy="-20" r="3" fill="#8bd77c" opacity=".7"/>',
  saule: ombre(10, 4) +
    '<rect x="-1.8" y="-9" width="3.6" height="10" fill="#80552f"/>' +
    '<circle cx="0" cy="-17" r="10.5" fill="#8fd08a"/><path d="M0-27.5a10.5 10.5 0 0 1 0 21Z" fill="#74bb73"/>' +
    '<g fill="none" stroke="#5fae62" stroke-width="2.2" stroke-linecap="round">' +
    '<path d="M-9-13v8"/><path d="M-5-9v9"/><path d="M0-8v9"/><path d="M5-9v9"/><path d="M9-13v8"/></g>',
  palmier: ombre(7, 3) +
    '<path d="M0 0q4-11-1-21" fill="none" stroke="#a5713d" stroke-width="3.2" stroke-linecap="round"/>' +
    '<g fill="none" stroke="#3fa55a" stroke-width="3.4" stroke-linecap="round">' +
    '<path d="M-1-21q8-7 15 1"/><path d="M-1-21q-8-7-15 1"/><path d="M-1-21q6-10 12-9"/><path d="M-1-21q-6-10-12-9"/></g>',
  rocher: '<ellipse cx="0" cy="1" rx="9" ry="3.5" fill="#1d3b2a" opacity=".15"/>' +
    '<path d="M-8 1-5-7 1-10 7-5 8 1Z" fill="#b9b4ad"/><path d="M1-10 7-5 8 1 1 1Z" fill="#8f8a84"/>',
  roseau: '<g fill="none" stroke="#3f9a52" stroke-width="2" stroke-linecap="round">' +
    '<path d="M-4 2q-1-8 1-14"/><path d="M0 2q0-9 0-17"/><path d="M4 2q1-7-1-12"/></g>' +
    '<ellipse cx="0" cy="-15" rx="1.8" ry="3.5" fill="#8a5a33"/>',
  // ---- les repères du ressort ----
  cabane: ombre(12, 4.5) +
    '<rect x="-9" y="-14" width="18" height="14" fill="#dba56b"/><rect x="0" y="-14" width="9" height="14" fill="#bd8650"/>' +
    '<path d="M-12-13 0-25 12-13Z" fill="#c2503f"/><path d="M0-25 12-13 0-13Z" fill="#9c3c30"/>' +
    '<rect x="-5.5" y="-8" width="4.5" height="8" fill="#6b4a2f"/><rect x="3" y="-10" width="3.6" height="3.6" fill="#fff3b0"/>',
  horloge: ombre(9, 4) +
    '<rect x="-6.5" y="-35" width="13" height="35" fill="#ebe0cb"/><rect x="0" y="-35" width="6.5" height="35" fill="#cfc1a8"/>' +
    '<path d="M-8.5-35 0-48 8.5-35Z" fill="#c2503f"/><path d="M0-48 8.5-35 0-35Z" fill="#9c3c30"/>' +
    '<circle cx="0" cy="-27" r="4.6" fill="#fff" stroke="#27303d" stroke-width="1.2"/>' +
    '<path d="M0-27v-2.8M0-27h2.2" stroke="#27303d" stroke-width="1.1" stroke-linecap="round"/>' +
    '<path d="M0-20 2.6-9" stroke="#27303d" stroke-width="1.1"/><circle cx="2.8" cy="-8.4" r="2.1" fill="#f2a81d" stroke="#27303d" stroke-width=".9"/>',
  // ---- les repères de la mesure ----
  // La pyramide occupe quatre cases : son ancre est la case de devant.
  pyramide: '<path d="M-48-12 0 12 0-70Z" fill="#f8da80"/><path d="M0 12 48-12 0-70Z" fill="#d7ad52"/>' +
    '<path d="M-48-12 0 12 48-12" fill="none" stroke="#b58c3a" stroke-width="1.5"/>' +
    '<g stroke="#e9c467" stroke-width="1"><path d="M-36-27 0-9"/><path d="M-24-41 0-29"/><path d="M-12-56 0-50"/></g>',
  colonnes: ombre(12, 4) +
    '<g fill="#f3ead8" stroke="#b9a98a" stroke-width="1"><rect x="-10" y="-22" width="4.5" height="22"/>' +
    '<rect x="-2.2" y="-22" width="4.5" height="22"/><rect x="5.5" y="-22" width="4.5" height="22"/>' +
    '<path d="M-13-22h26l-13-9Z"/></g>',
  // L'obélisque et son ombre allongée sur le sable.
  obelisque: '<path d="M2 1 31 10 28 13 0 3Z" fill="#7a5a1e" opacity=".28"/>' +
    '<path d="M-3.6 0-2.2-35 0-40 2.2-35 3.6 0Z" fill="#f4dfa2"/><path d="M0 0 0-40 2.2-35 3.6 0Z" fill="#cfae5f"/>',
  // ---- les repères de la vague ----
  phare: ombre(10, 4) +
    '<path d="M-7 0-4.5-36 4.5-36 7 0Z" fill="#fbfbf7"/><path d="M0-36 4.5-36 7 0 0 0Z" fill="#dfe3e6"/>' +
    '<path d="M-6.4-9-5.6-19 5.6-19 6.4-9Z" fill="#e5484d"/><path d="M-5-28-4.6-34 4.6-34 5-28Z" fill="#e5484d"/>' +
    '<rect x="-4.5" y="-45" width="9" height="9" fill="#ffe27a" stroke="#3a4250" stroke-width="1.2"/>' +
    '<path d="M-7-45 0-53 7-45Z" fill="#e5484d"/><path d="M-18-43-6-41-18-38Z" fill="#fff3b0" opacity=".7"/>',
  barque: ombre(13, 4) +
    '<path d="M-13-5h26l-4.5 6.5h-17Z" fill="#8a5a33"/><path d="M-10-5h20l-1.6 2.6h-16.8Z" fill="#c08d57"/>' +
    '<path d="M-3-4 9-12" stroke="#6b4a2f" stroke-width="1.6" stroke-linecap="round"/>',
  // ---- le repère de l'eau ----
  puits: ombre(10, 4) +
    '<rect x="-7" y="-8" width="14" height="8" fill="#c0bbb3"/><rect x="0" y="-8" width="7" height="8" fill="#96918a"/>' +
    '<ellipse cx="0" cy="-8" rx="7" ry="3" fill="#5aa9d6" stroke="#827d77" stroke-width="1.2"/>' +
    '<path d="M-6-9v-12M6-9v-12" stroke="#80552f" stroke-width="1.8" stroke-linecap="round"/>' +
    '<path d="M-9.5-20 0-28 9.5-20Z" fill="#c2503f"/><path d="M0-28 9.5-20 0-20Z" fill="#9c3c30"/>',
  // ---- les repères du laboratoire ----
  // La fusée : près de l'étape du décollage.
  fusee: ombre(9, 3.5) +
    '<path d="M-5 0-5-24a5 7 0 0 1 10 0V0Z" fill="#f4f1ea" stroke="#3a4250" stroke-width="1.2"/>' +
    '<path d="M0-34-5-24h10Z" fill="#e5484d"/><path d="M-5-6-10 2h5Z M5-6l5 8H5Z" fill="#e5484d"/>' +
    '<circle cx="0" cy="-16" r="2.4" fill="#49b6e6" stroke="#3a4250" stroke-width="1"/>' +
    '<path d="M-3 0q3 7 6 0" fill="#ffb347"/>',
  // L'usine : son toit en dents de scie, sa cheminée et sa fumée. Près des engrais.
  usine: ombre(14, 5) +
    '<path d="M-16 0v-14l8 5v-5l8 5v-5l8 5V0Z" fill="#c9b8a8" stroke="#6b5a4e" stroke-width="1"/>' +
    '<rect x="-14" y="-30" width="5" height="18" fill="#8d7b6e" stroke="#5c4d43" stroke-width="1"/>' +
    '<circle cx="-11" cy="-34" r="3.2" fill="#e8e3dc" opacity=".8"/><circle cx="-7" cy="-39" r="4" fill="#e8e3dc" opacity=".6"/>' +
    '<rect x="-4" y="-7" width="3" height="3" fill="#ffe27a"/><rect x="4" y="-7" width="3" height="3" fill="#ffe27a"/>',
  // La serre : une maison de verre, trois plants dedans. Derrière la photosynthèse.
  serre: ombre(13, 4.5) +
    '<path d="M-14 0v-12l14-9 14 9V0Z" fill="#d7f2ef" stroke="#4d8f87" stroke-width="1.2" opacity=".92"/>' +
    '<path d="M-14-12h28M0-21V0M-7-16.5V0M7-16.5V0" fill="none" stroke="#4d8f87" stroke-width="1"/>' +
    '<path d="M-10-3q2-6 5 0M-2-3q2-7 5 0M6-3q2-5 4 0" fill="#58b36b"/>',
  // ---- les repères de l'île des parenthèses ----
  // Le portique : deux pierres dressées, courbées comme une parenthèse qui s'ouvre et une
  // qui se ferme. On passe entre les deux pour entrer sur l'île.
  portique: ombre(15, 4.5) +
    '<g fill="none" stroke-linecap="round">' +
    '<path d="M-9 0q-10-16 0-32" stroke="#7d7872" stroke-width="7"/><path d="M-9.6-.6q-10-16 0-31" stroke="#d6d1c8" stroke-width="4"/>' +
    '<path d="M9 0q10-16 0-32" stroke="#7d7872" stroke-width="7"/><path d="M8.4-.6q10-16 0-31" stroke="#b9b4ad" stroke-width="4"/></g>',
  // ---- les repères de l'île « Le poids de l'air » ----
  // La manche à air : un mât, un manchon rayé que le vent gonfle. Elle montre que l'air
  // pousse, lui qu'on ne voit pas.
  manche: ombre(6, 2.6) +
    '<path d="M0 0V-31" stroke="#6b5a48" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M0-31 17-28V-22L0-19Z" fill="#fffdf6" stroke="#a2332b" stroke-width="1"/>' +
    '<path d="M0-31 5.5-30V-20L0-19ZM11-29.1 17-28V-22L11-20.9Z" fill="#e5484d"/>',
  // Le ballon captif : une enveloppe rayée, sa nacelle, la corde qui le retient au sol.
  // Plus il monte, moins l'air appuie sur lui.
  ballon: ombre(7, 3) +
    '<path d="M0 0V-17" stroke="#5a4636" stroke-width=".9" stroke-dasharray="2.2 2"/>' +
    '<path d="M-4.5-28.5-2.5-22M4.5-28.5 2.5-22" stroke="#5a4636" stroke-width=".9"/>' +
    '<rect x="-3.2" y="-22.5" width="6.4" height="5.5" rx="1.2" fill="#8a5a33"/>' +
    '<path d="M-11.5-41a11.5 11.5 0 0 1 23 0q0 7-7 13h-9q-7-6-7-13Z" fill="#e5484d" stroke="#8f2a2e" stroke-width="1"/>' +
    '<path d="M-3.6-51.9q-4 11 .4 23.9h6.4q4.4-12.9.4-23.9a11.5 11.5 0 0 0-7.2 0Z" fill="#ffd24a"/>',
  // ---- les repères de l'archipel « Les Nombres » ----
  // Le gâteau, au milieu de l'île des parts : il est posé sur son plat, une part est déjà
  // partie. Par le trou, on voit la tranche et sa couche de confiture.
  gateau: '<g transform="scale(1.3)"><ellipse cx="0" cy="-1" rx="20" ry="9.5" fill="#1d3b2a" opacity=".16"/>' +
    '<ellipse cx="0" cy="-2.5" rx="19" ry="9" fill="#fbf8f1" stroke="#c9c1b3" stroke-width="1"/>' +
    '<path d="M-15-13V-3A15 7 0 0 0 3.9 3.8V-6.2Z" fill="#e9c48b"/>' +
    '<path d="M12.3-9V1A15 7 0 0 0 15-3V-13Z" fill="#d3a868"/>' +
    '<path d="M0-13 12.3-9V1L3.9-1.7V-6.2Z" fill="#f8e6bd"/>' +
    '<g fill="none" stroke="#c2503f" stroke-width="1.8"><path d="M-15-8A15 7 0 0 0 3.9-1.2"/><path d="M3.6-6.8 12.3-4"/></g>' +
    '<path d="M0-13 3.9-6.2A15 7 0 1 1 12.3-9Z" fill="#fff6e8" stroke="#f0b7c4" stroke-width="1.3" stroke-linejoin="round"/>' +
    '<circle cx="-6" cy="-15.5" r="2.5" fill="#e5484d"/><circle cx="-6.8" cy="-16.3" r=".8" fill="#fff" opacity=".7"/></g>',
  // L'igloo de l'île « Sous zéro » : un dôme de blocs de neige, une entrée sombre.
  igloo: ombre(15, 5) +
    '<path d="M-13 0a13 13 0 0 1 26 0Z" fill="#f8fcff"/><path d="M0-13a13 13 0 0 1 13 13H0Z" fill="#dbe8f2"/>' +
    '<g fill="none" stroke="#a5bdd0" stroke-width=".9"><path d="M-12.2-4.5h24.4M-9.4-9h18.8"/>' +
    '<path d="M-8 0v-4.5M8 0v-4.5M-4-4.5V-9M4-4.5V-9M0-9v-4"/></g>' +
    '<path d="M-13 0a13 13 0 0 1 26 0" fill="none" stroke="#86a3ba" stroke-width="1.2"/>' +
    '<path d="M-4.5 1v-5.5a4.5 4.5 0 0 1 9 0V1Z" fill="#3d5870"/>',
  // Le grand thermomètre : un trait plus long marque le zéro, et le liquide est en dessous.
  thermometre: ombre(8, 3.2) +
    '<rect x="-3.6" y="-42" width="7.2" height="36" rx="3.6" fill="#fdfdfb" stroke="#3a4250" stroke-width="1.2"/>' +
    '<circle cx="0" cy="-5.5" r="6" fill="#e5484d" stroke="#3a4250" stroke-width="1.2"/>' +
    '<rect x="-1.3" y="-17" width="2.6" height="11" rx="1.3" fill="#e5484d"/>' +
    '<g stroke="#3a4250" stroke-linecap="round"><path d="M6.5-14h3M6.5-20h3M6.5-32h3M6.5-38h3" stroke-width="1"/><path d="M6.5-26h6" stroke-width="1.7"/></g>',
  // Le moulin de l'île « La même recette » : il donne la farine.
  moulin: ombre(11, 4.5) +
    '<path d="M-7.5 0-5-25H5L7.5 0Z" fill="#f3ead8"/><path d="M0-25h5L7.5 0H0Z" fill="#d6c8ac"/>' +
    '<path d="M-6.5-25 0-35 6.5-25Z" fill="#c2503f"/><path d="M0-35 6.5-25H0Z" fill="#9c3c30"/>' +
    '<rect x="-2.2" y="-7" width="4.4" height="7" fill="#6b4a2f"/>' +
    '<g fill="#fffdf6" stroke="#6b4a2f" stroke-width=".8" stroke-linejoin="round">' +
    '<path d="M-3-29-12-38-9-41 0-32Z"/><path d="M3-29 12-38 15-35 6-26Z"/><path d="M3-23 12-14 9-11 0-20Z"/><path d="M-3-23-12-14-15-17-6-26Z"/></g>' +
    '<path d="M-12-38 12-14M12-38-12-14" stroke="#6b4a2f" stroke-width="1.5" stroke-linecap="round"/>' +
    '<circle cx="0" cy="-26" r="1.9" fill="#6b4a2f"/>',
  // La tour de l'île « Les briques » : on la monte brique après brique.
  tour: ombre(11, 4.5) +
    '<path d="M-8 0V-34h-2v-5h5v5h2.5v-5h5v5H5v-5h5v5H8V0Z" fill="#cf6a44"/>' +
    '<path d="M0 0V-34h2.5v-5h0v5H5v-5h5v5H8V0Z" fill="#a9512f"/>' +
    '<g fill="none" stroke="#f3d6c2" stroke-width=".8" opacity=".85"><path d="M-8-6H8M-8-12H8M-8-18H8M-8-24H8M-8-30H8"/>' +
    '<path d="M-3-6v-6M4-6v-6M-5-18v-6M2-18v-6M-3-30v-4M4-30v-4M-1-12v-6M5.5-12v-6M-1-24v-6M5.5-24v-6"/></g>' +
    '<path d="M-2.6 0v-6a2.6 2.6 0 0 1 5.2 0V0Z" fill="#4a2a1c"/>',
  // L'observatoire de l'île « Géants et minuscules » : une coupole, et la lunette qui sort
  // par sa fente pour regarder le très grand.
  observatoire: ombre(12, 4.5) +
    '<rect x="-9" y="-10" width="18" height="10" fill="#f4f0e7"/><rect x="0" y="-10" width="9" height="10" fill="#d4cec1"/>' +
    '<path d="M-9-10a9 9 0 0 1 18 0Z" fill="#e3eaf0" stroke="#6b7785" stroke-width="1"/>' +
    '<path d="M-1.6-18.8a9 9 0 0 1 4.4.4L4-10H-1Z" fill="#3a4250"/>' +
    '<path d="M1.5-13.5 11-23" stroke="#3a4250" stroke-width="3.2" stroke-linecap="round"/>' +
    '<path d="M9.6-21.6 11-23" stroke="#9fd3ee" stroke-width="3.2" stroke-linecap="round"/>' +
    '<rect x="-2" y="-5" width="4" height="5" fill="#6b4a2f"/>',
  // L'arbre géant de la même île : trois fois plus haut que les autres.
  sequoia: ombre(12, 5) +
    '<path d="M-4 1-2.6-26h5.2L4 1Z" fill="#a4603c"/><path d="M0-26h2.6L4 1H0Z" fill="#824627"/>' +
    '<path d="M0-40 15-16H-15Z" fill="#3f9a57"/><path d="M0-40 15-16H0Z" fill="#2f7f45"/>' +
    '<path d="M0-50 12-28H-12Z" fill="#4bab64"/><path d="M0-50 12-28H0Z" fill="#37904f"/>' +
    '<path d="M0-60 9-40H-9Z" fill="#5cbd72"/><path d="M0-60 9-40H0Z" fill="#43a05b"/>',
  // La corde à treize nœuds de l'île « Le côté du carré », tendue entre trois piquets.
  // Douze intervalles égaux : trois, quatre et cinq. Sur le sol, l'angle du piquet de
  // devant est droit : les deux petits côtés suivent les deux directions des cases.
  // Un nœud est caché au pied de chaque piquet (le premier et le treizième se rejoignent).
  piquets: '<path d="M0 2L21.6 -8.8L-28.8 -12.4Z" fill="#f6e7b4" fill-opacity=".55" stroke="#8a5a2b" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<g fill="#4a2f1a"><circle cx="7.2" cy="-1.6" r="1.5"/><circle cx="14.4" cy="-5.2" r="1.5"/><circle cx="-7.2" cy="-1.6" r="1.5"/><circle cx="-14.4" cy="-5.2" r="1.5"/><circle cx="-21.6" cy="-8.8" r="1.5"/><circle cx="11.52" cy="-9.52" r="1.5"/><circle cx="1.44" cy="-10.24" r="1.5"/><circle cx="-8.64" cy="-10.96" r="1.5"/><circle cx="-18.72" cy="-11.68" r="1.5"/></g>' +
    '<g stroke="#6b4a2f" stroke-width="2.8" stroke-linecap="round"><path d="M21.6 -8.8v-10M-28.8 -12.4v-10M0 2v-10"/></g>',
  // ---- les repères de l'archipel « Les Formes » ----
  // Le grand compas de l'île « Règle et compas » : il vient de tracer une rosace à six
  // pétales sur une place ronde. La place couvre neuf cases : son ancre est la case de
  // devant, et tout le dessin est remonté de deux demi-cases pour tomber au milieu.
  compas: '<ellipse cx="0" cy="-22" rx="45" ry="22.5" fill="#1d3b2a" opacity=".18"/>' +
    '<ellipse cx="0" cy="-24" rx="44" ry="22" fill="#f6efdf" stroke="#b9a98a" stroke-width="1.4"/>' +
    '<g transform="translate(0 -24) scale(1 .5)"><path d="M0 0A40 40 0 0 1 34.6 20A40 40 0 0 1 0 0ZM0 0A40 40 0 0 1 0 40A40 40 0 0 1 0 0ZM0 0A40 40 0 0 1 -34.6 20A40 40 0 0 1 0 0ZM0 0A40 40 0 0 1 -34.6 -20A40 40 0 0 1 0 0ZM0 0A40 40 0 0 1 0 -40A40 40 0 0 1 0 0ZM0 0A40 40 0 0 1 34.6 -20A40 40 0 0 1 0 0Z" fill="#f0b48c" stroke="#a9522a" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<circle r="40" fill="none" stroke="#a9522a" stroke-width="2"/></g>' +
    '<g stroke-linecap="round"><path d="M18-84 0-24" stroke="#5d6875" stroke-width="3.6"/><path d="M18-84 36-16" stroke="#8d99a6" stroke-width="3.6"/>' +
    '<path d="M1.5-29 0-24" stroke="#22262c" stroke-width="1.6"/><path d="M34.4-22 36-16" stroke="#e5484d" stroke-width="3.6"/>' +
    '<path d="M18-84V-94" stroke="#3a4250" stroke-width="3.2"/></g>' +
    '<circle cx="18" cy="-84" r="4.4" fill="#f2a81d" stroke="#3a4250" stroke-width="1.4"/>',
  // Le verre droit de l'île « Le plein et le creux » : un cylindre, rempli au tiers. C'est
  // ce que donne le cône d'à côté quand on le vide dedans.
  cylindre: ombre(13, 5) +
    '<path d="M-11-11V-1A11 5.5 0 0 0 11-1V-11Z" fill="#3a9fdb"/><ellipse cx="0" cy="-11" rx="11" ry="5.5" fill="#8fd2f2"/>' +
    '<path d="M-11-31V-1A11 5.5 0 0 0 11-1V-31A11 5.5 0 0 1-11-31Z" fill="#eaf8fe" fill-opacity=".5" stroke="#5d7f95" stroke-width="1.1"/>' +
    '<ellipse cx="0" cy="-31" rx="11" ry="5.5" fill="#f6fcff" fill-opacity=".55" stroke="#5d7f95" stroke-width="1.1"/>' +
    '<path d="M-10.8-11.6h4M-10.8-21.6h4" stroke="#5d7f95" stroke-width="1" stroke-linecap="round"/>',
  // Le cône de la même île : même fond, même hauteur que le verre. Il en faut trois pour
  // le remplir.
  cone: ombre(13, 5) +
    '<path d="M-11-1A11 5.5 0 0 0 11-1L0-31Z" fill="#cf6a44"/><path d="M0 4.5A11 5.5 0 0 0 11-1L0-31Z" fill="#a9512f"/>' +
    '<path d="M-7.3-11A7.3 3.6 0 0 0 7.3-11M-3.7-21A3.7 1.8 0 0 0 3.7-21" fill="none" stroke="#f3d6c2" stroke-width=".9" opacity=".8"/>',
  // La croix de l'île « La carte au trésor » : peinte sur le sol, là où il faut creuser.
  // Ses deux traits suivent les deux directions des cases. Une pelle attend à côté.
  croix: '<path d="M-12-6 12 6M-12 6 12-6" stroke="#8f2a2e" stroke-width="5.4" stroke-linecap="round"/>' +
    '<path d="M-12-6 12 6M-12 6 12-6" stroke="#e5484d" stroke-width="3.4" stroke-linecap="round"/>' +
    '<ellipse cx="17" cy="-9" rx="5" ry="2" fill="#1d3b2a" opacity=".18"/>' +
    '<path d="M14.5-12.5 19.5-12.5 19-7.5Q17-5.5 15-7.5Z" fill="#9aa5b1" stroke="#5d6875" stroke-width=".8"/>' +
    '<path d="M17-12.5V-30M14-30h6" stroke="#8a5a33" stroke-width="2.2" stroke-linecap="round"/>',
  // La rose des vents de la même île : une dalle ronde, quatre pointes, celle du nord en
  // rouge. Elle dit dans quel sens compter les pas.
  rose: '<ellipse cx="0" cy="1.5" rx="19" ry="9.5" fill="#1d3b2a" opacity=".18"/>' +
    '<g transform="scale(1 .5)"><circle r="18.5" fill="#efe7d6" stroke="#9c8f78" stroke-width="1.6"/>' +
    '<path d="M0-16 3.6-3.6 16 0 3.6 3.6 0 16-3.6 3.6-16 0-3.6-3.6Z" fill="#fffdf6" stroke="#5a4636" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M0-16 3.6-3.6 0 0ZM16 0 3.6 3.6 0 0ZM0 16-3.6 3.6 0 0ZM-16 0-3.6-3.6 0 0Z" fill="#5a4636"/>' +
    '<path d="M0-16 3.6-3.6 0 0-3.6-3.6Z" fill="#e5484d" stroke="#8f2a2e" stroke-width="1.2" stroke-linejoin="round"/></g>',
  // Le nid du dragon n'est pas ici : son dessin change avec le stade du dragon. Il est
  // fabriqué par dragon.js, et posé par dessinerLIle comme les autres décors.
};

// ---------------------------------------------------------------------------------------
// 3. Une île
// ---------------------------------------------------------------------------------------
// Le halo d'eau claire autour d'une île : un losange plus grand, sous chaque case.
function dessinerLesHautsFonds(ile, ox, oy) {
  let sortie = "";
  for (const k of ile.haut.keys()) {
    const [x0, y0] = ecran(...decle(k), 0);
    const x = x0 + ox;
    const y = y0 + oy + 6;
    sortie += `<path d="M${n(x)} ${n(y - B * 2.1)}l${n(A * 2.1)} ${n(B * 2.1)}l${n(-A * 2.1)} ${n(B * 2.1)}l${n(-A * 2.1)} ${n(-B * 2.1)}Z"/>`;
  }
  return `<g fill="#7fd6f2" opacity=".42">${sortie}</g>`;
}

/*
  Dessine une île posée en (ox, oy).
    etats : pour chaque épisode, "traverse", "ouvert" ou "envue" ;
    stade : le stade du dragon, pour l'île qui porte son nid (voir dragon.js).
  Les cases sont tracées de l'arrière vers l'avant : d'abord les petites sommes u + v.
*/
function dessinerLIle(ile, ox, oy, etats, stade) {
  const cases = [...ile.haut.keys()].map(decle).sort((p, q) => p[0] + p[1] - q[0] - q[1] || p[0] - p[1] - q[0] + q[1]);
  let sortie = "";
  for (const [u, v] of cases) {
    const k = cle(u, v);
    const h = ile.haut.get(k);
    const sol = ile.solDe.get(k);
    const teintes = SOLS[sol];
    const [x0, y0] = ecran(u, v, h);
    const x = x0 + ox;
    const y = y0 + oy + (sol === "eau" ? 4 : 0);     // l'étang est un peu en creux

    // Les deux faces visibles. On ne dessine que ce qui dépasse de la case voisine.
    for (const cote of ["gauche", "droite"]) {
      const voisine = cote === "gauche" ? cle(u, v + 1) : cle(u + 1, v);
      const hauteurVoisine = ile.haut.get(voisine) ?? 0;
      const chute = (h - hauteurVoisine) * H;
      if (chute <= 0) continue;
      const arete = cote === "gauche" ? [[x - A, y], [x, y + B]] : [[x, y + B], [x + A, y]];
      const bas = [[arete[1][0], arete[1][1] + chute], [arete[0][0], arete[0][1] + chute]];
      const levre = [[arete[1][0], arete[1][1] + 4], [arete[0][0], arete[0][1] + 4]];
      sortie += `<polygon points="${points([...arete, ...bas])}" fill="${teintes[cote]}"/>`;
      sortie += `<polygon points="${points([...arete, ...levre])}" fill="${cote === "gauche" ? teintes.levreG : teintes.levreD}"/>`;
      if (hauteurVoisine === 0) {                     // au pied de la falaise : l'écume
        sortie += `<path d="M${n(bas[0][0])} ${n(bas[0][1])}L${n(bas[1][0])} ${n(bas[1][1])}" stroke="#e9fbff" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>`;
      }
    }

    // Le dessus de la case.
    const losange = [[x, y - B], [x + A, y], [x, y + B], [x - A, y]];
    const surLeSentier = ile.parent.has(k);
    if (surLeSentier) {
      const [bord, pave] = SENTIER[etatDeLaCase(ile, k, etats)];
      const dedans = [[x, y - B + 2.5], [x + A - 5, y], [x, y + B - 2.5], [x - A + 5, y]];
      sortie += `<polygon points="${points(losange)}" fill="${bord}"/><polygon points="${points(dedans)}" fill="${pave}"/>`;
    } else {
      sortie += `<polygon points="${points(losange)}" fill="${teintes.dessus[Math.abs(u + v) % 2]}"/>`;
      if (sol === "eau") {
        // Un reflet, et un nénuphar sur une case sur deux (sauf si l'île n'en veut pas).
        sortie += `<path d="M${n(x - 5)} ${n(y - 3)}q4-2.5 8 0" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`;
        if (Math.abs(u) % 2 === 0 && ile.nenuphars !== false) {
          sortie += `<ellipse cx="${n(x + 5)}" cy="${n(y + 3)}" rx="5" ry="2.6" fill="#4fae62"/><circle cx="${n(x + 6)}" cy="${n(y + 2)}" r="1.6" fill="#f7a8c4"/>`;
        }
      } else if ((sol === "herbe" || sol === "prairie") && Math.abs(u * 7 + v * 13) % 5 === 0) {
        // Quelques brins d'herbe.
        sortie += `<path d="M${n(x - 6)} ${n(y)}l1.5-4 1.5 4m3 2 1.5-4 1.5 4" fill="none" stroke="${teintes.levreG}" stroke-width="1.3" stroke-linecap="round"/>`;
      } else if (sol === "pave") {
        // Le joint entre deux pavés : il coupe la case en deux, dans un sens puis dans l'autre.
        const sens = Math.abs(u + v) % 2 === 0 ? 1 : -1;
        sortie += `<path d="M${n(x - (A / 2) * sens)} ${n(y - B / 2)}L${n(x + (A / 2) * sens)} ${n(y + B / 2)}" stroke="#f7e9d9" stroke-width="1.1" opacity=".8"/>`;
      } else if (sol === "banquise" && Math.abs(u * 7 + v * 13) % 4 === 0) {
        // Une fine fêlure dans la glace, sur une case sur quatre.
        sortie += `<path d="M${n(x - 8)} ${n(y + 1)}l5-2.5 4 2 5-1.5" fill="none" stroke="#b9d8ea" stroke-width="1.1" stroke-linecap="round"/>`;
      }
    }

    // Le socle rond d'une étape.
    const nom = ile.caseDe.get(k);
    if (nom !== undefined) {
      const [clair, sombre] = SOCLE[etats[nom]];
      sortie += `<ellipse cx="${n(x)}" cy="${n(y + 1.5)}" rx="15" ry="7.5" fill="${sombre}"/><ellipse cx="${n(x)}" cy="${n(y - 1.5)}" rx="15" ry="7.5" fill="${clair}"/>`;
      sortie += `<ellipse cx="${n(x - 2)}" cy="${n(y - 2.6)}" rx="8" ry="3.6" fill="#fff" opacity=".45"/>`;
    }

    // Le décor posé sur la case.
    const dessin = ile.decor.get(k);
    if (dessin !== undefined) {
      // Le nid du dragon : plus dessiné depuis le retrait de l'ancienne appli (23/12/2026 : stade null) ;
      // le dragon ne grandissait que dans l'ancienne page des exercices. Ses données restent ; son
      // remplaçant neutre viendra en V3.
      if (dessin === "nid" && stade === null) continue;
      sortie += `<g transform="translate(${n(x)} ${n(y)})">${dessin === "nid" ? dessinerLeNidSurLaCarte(stade) : DECORS[dessin]}</g>`;
    }
  }
  return sortie;
}

// ---------------------------------------------------------------------------------------
// 4. Les pictogrammes des étapes
// ---------------------------------------------------------------------------------------
/*
  Dessine la pastille ronde d'un épisode, centrée en (x, y), avec son pictogramme.
    etat    : "traverse", "ouvert" ou "envue" ;
    couleur : la couleur de l'île.
*/
export function dessinerLaPastille(nom, x, y, etat, couleur, rayon = 15.5) {
  const gris = etat === "envue";
  const encre = gris ? "#7f8a86" : "#27303d";
  const accent = gris ? "#b4bcb7" : couleur;
  const cerne = { traverse: couleur, ouvert: "#ff8a1f", envue: "#9aa39d" }[etat];
  const k = (rayon / 15.5) * 0.88;         // la taille du pictogramme suit celle de la pastille
  return (
    `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rayon)}" fill="${gris ? "#eef1ee" : "#fffdf6"}" stroke="${cerne}" stroke-width="${n((rayon / 15.5) * 3.2)}"/>` +
    `<g transform="translate(${n(x - 12 * k)} ${n(y - 12 * k)}) scale(${n(k * 100) / 100})"${gris ? ' opacity=".8"' : ""}>${habiller(nom, encre, accent)}</g>`
  );
}

// Les pastilles de toutes les étapes d'une île, avec leur tige, leur étoile, leurs lanternes.
// Elles sont dessinées après toutes les îles, pour n'être cachées par rien.
function dessinerLesEtapes(ile, monde, etats, traverses) {
  let sortie = "";
  for (const nom of Object.keys(ile.stations)) {
    const { x, y } = monde.stations[nom];          // le centre de la pastille
    const etat = etats[nom];
    if (etat === "ouvert") {                       // un halo orange : « tu peux y aller »
      sortie += `<circle cx="${n(x)}" cy="${n(y)}" r="21.5" fill="#ffab3d" opacity=".38"/>`;
    }
    sortie += `<path d="M${n(x)} ${n(y + 23.5)}v-9" stroke="${etat === "envue" ? "#7f8a86" : "#27303d"}" stroke-width="2.4" stroke-linecap="round"/>`;
    sortie += dessinerLaPastille(nom, x, y, etat, ile.couleur);
    if (etat === "traverse") {                     // une petite étoile : épisode traversé
      sortie += `<path transform="translate(${n(x + 12)} ${n(y - 12)})" d="M0-6 1.8-1.9 6.2-1.6 2.8 1.2 3.9 5.6 0 3.2-3.9 5.6-2.8 1.2-6.2-1.6-1.8-1.9Z" fill="#ffc93c" stroke="#9a6412" stroke-width="1"/>`;
    }
    // Les lanternes : une par lien de cet épisode avec une autre ligne.
    const mesLiens = TOUS_LES_LIENS.filter((lien) => lien.entre.includes(nom));
    mesLiens.forEach((lien, i) => {
      const lx = x + (i - (mesLiens.length - 1) / 2) * 8;
      const ly = y + 18.5;
      const allume = lien.entre.every((bout) => traverses.includes(bout));
      sortie += allume
        ? `<circle cx="${n(lx)}" cy="${n(ly)}" r="5.5" fill="#ffd24a" opacity=".45"/><circle cx="${n(lx)}" cy="${n(ly)}" r="2.9" fill="#ffd24a" stroke="#9a6412" stroke-width="1"/>`
        : `<circle cx="${n(lx)}" cy="${n(ly)}" r="2.8" fill="#e3e8e4" stroke="#7f8a86" stroke-width="1"/>`;
    });
  }
  return sortie;
}

// ---------------------------------------------------------------------------------------
// 5. Le monde entier
// ---------------------------------------------------------------------------------------
/*
  Assemble le dessin de la carte.
    monde     : ce que rend placerLeMonde() (voir monde.js) ;
    etats     : l'état de chaque épisode ;
    traverses : la liste des épisodes traversés (pour allumer les lanternes) ;
    stade     : le stade du dragon, de 0 à 5, pour le nid de l'île « Les parenthèses » ; null : pas de nid
                (le jeu ne montre plus le dragon depuis le 23/12/2026).
                Sans rien dire : 0, l'œuf.
  Rend le texte SVG complet. L'épisode choisi, ses liens et le pion ne sont pas ici :
  ils changent souvent, et sont dessinés par-dessus dans Carte.svelte.
*/
export function dessinerLeMonde(monde, etats, traverses, stade = 0) {
  const { largeur, hauteur, origines, cadres } = monde;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largeur} ${hauteur}" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" aria-hidden="true">`;
  s += '<defs><linearGradient id="carte-mer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#49b6e6"/><stop offset="1" stop-color="#2f8fd0"/></linearGradient></defs>';
  s += `<rect width="${largeur}" height="${hauteur}" fill="url(#carte-mer)"/>`;

  // Les vaguelettes, semées au hasard (toujours le même), hors des îles.
  const hasard = creerHasard(3);
  let vagues = "";
  for (let i = 0; i < (largeur * hauteur) / 5200; i++) {
    const x = 8 + hasard() * (largeur - 34);
    const y = 8 + hasard() * (hauteur - 16);
    const surUneIle = Object.values(cadres).some((c) => x > c[0] - 14 && x < c[2] + 4 && y > c[1] + 20 && y < c[3] + 10);
    if (!surUneIle) vagues += `<path d="M${n(x)} ${n(y)}q4-3.5 8 0t8 0"/>`;
  }
  s += `<g fill="none" stroke="#dff6ff" stroke-width="1.6" stroke-linecap="round" opacity=".5">${vagues}</g>`;

  // Les îles du fond d'abord : celles dont le bas du cadre est le plus haut sur l'image.
  // « monde.iles » : les îles de la région que montre ce monde, et elles seules.
  const ordre = [...monde.iles].sort((p, q) => cadres[p.cle][3] - cadres[q.cle][3]);
  for (const ile of ordre) s += dessinerLesHautsFonds(ile, ...origines[ile.cle]);
  for (const [x, y] of monde.bateaux) {
    s += `<g transform="translate(${x} ${y})"><path d="M-9 0h18l-3.5 5h-11Z" fill="#8a5a33"/><path d="M0-1V-15L9-3Z" fill="#fff"/><path d="M-1-2V-12L-7-3Z" fill="#ffe9c9"/></g>`;
  }
  for (const ile of ordre) {
    s += `<g${ile.brume ? ' opacity=".8"' : ""}>${dessinerLIle(ile, ...origines[ile.cle], etats, stade)}</g>`;
  }
  for (const ile of ordre) s += dessinerLesEtapes(ile, monde, etats, traverses);

  // Le nom de chaque île, sur une banderole ; un point d'interrogation sur les îlots.
  for (const ile of ordre) {
    const [gauche, haut, droite, bas] = cadres[ile.cle];
    if (ile.brume) {
      const mx = (gauche + droite) / 2;
      const my = (haut + bas) / 2 + 10;
      for (const [rx, ry, voile] of [[0.5, 30, 0.22], [0.42, 22, 0.26], [0.3, 14, 0.3]]) {   // trois voiles : la brume
        s += `<ellipse cx="${n(mx)}" cy="${n(my)}" rx="${n((droite - gauche) * rx)}" ry="${ry}" fill="#fff" opacity="${voile}"/>`;
      }
      s += `<g transform="translate(${n(mx)} ${n(my - 6)})"><circle r="12" fill="#fffdf6" stroke="#55718a" stroke-width="2.4"/><text y="5" font-size="15" font-weight="800" fill="#3f5a72" text-anchor="middle">?</text></g>`;
    } else {
      const [ex, ey] = monde.etiquettes[ile.cle];
      const longueur = ile.nom.length * 8.6 + 26;
      s += `<g transform="translate(${ex} ${ey})"><rect x="${n(-longueur / 2)}" y="-13" width="${n(longueur)}" height="26" rx="13" fill="#fffdf6" stroke="${ile.couleur}" stroke-width="2.2"/>`;
      s += `<text y="5" font-size="13.5" font-weight="800" fill="#1f2430" text-anchor="middle">${ile.nom}</text></g>`;
    }
  }
  for (const [x, y, taille] of monde.nuages) {
    s += `<g transform="translate(${x} ${y}) scale(${taille})"><path d="M-30 8a11 11 0 0 1 4-21 15 15 0 0 1 28-4 12 12 0 0 1 20 9 9 9 0 0 1-2 17Z" fill="#fff" opacity=".85"/></g>`;
  }
  return s + "</svg>";
}

/*
  Rend le tracé de l'arc qui relie deux points de l'image, pour dessiner un lien.
  L'arc se bombe d'un quart de sa longueur, toujours du même côté.
*/
export function arcEntre(depart, arrivee) {
  const mx = (depart.x + arrivee.x) / 2;
  const my = (depart.y + arrivee.y) / 2;
  const dx = arrivee.x - depart.x;
  const dy = arrivee.y - depart.y;
  return `M${n(depart.x)} ${n(depart.y)}Q${n(mx - dy * 0.25)} ${n(my + dx * 0.25 - 14)} ${n(arrivee.x)} ${n(arrivee.y)}`;
}
