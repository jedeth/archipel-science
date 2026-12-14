// Les cartes du collège, lot 21 : trois étapes neuves du collège en physique (14 décembre 2026, la nuit), pour trois
// notions de la colonne « 5e » de l'outil de planification de Bordeaux (2020) que la carte n'avait pas (audit du
// parcours de 5e) : « Le ciel » 13 (les éclipses), « Pousser, tirer » 12 (les actions de contact et à distance),
// « Le rayon » 15 (source primaire ou objet diffusant). Aucune ref. Les faits : l'éclipse de la bataille de l'Halys,
// racontée par Hérodote, datée du 28 mai 585 av. J.-C. ; le Soleil est environ 400 fois plus large que la Lune et
// environ 400 fois plus loin. Les formes : l'histoire, la question et le défi, libres au collège de chaque île.
const COLLEGE_21 = {};
{
  Object.assign(COLLEGE_21, {
    ciel: [
      { t: "L'ombre de la Lune", c: "Expliquer une éclipse de Soleil et une éclipse de Lune", v: "histoire",
        f: P.fond() + P.boule(18, 100, 52, "o") + `<path d="M74 52L206 90M74 148L206 110" fill="none" stroke="#f2b705" stroke-width="3" stroke-dasharray="6 6"/>` +
          `<path d="M206 90L270 97V103L206 110Z" fill="#141210" opacity=".3"/>` + P.boule(288, 100, 26, "b") + P.boule(206, 100, 10, "g") +
          `<circle cx="266" cy="100" r="5" fill="#141210" opacity=".7"/>` +
          T(40, 186, "Soleil", "s") + T(206, 70, "Lune", "s") + T(288, 150, "Terre", "s") + T(196, 32, "nouvelle lune : éclipse", "s"),
        r: "Une éclipse de Soleil a lieu quand la Lune passe entre le Soleil et la Terre : son ombre tombe sur une petite région de la Terre, à la nouvelle lune. Une éclipse de Lune, quand la Terre passe entre le Soleil et la Lune : la pleine lune entre dans l'ombre de la Terre et rougit. Jamais le Soleil à l'œil nu.",
        p: "Le 28 mai 585 av. J.-C., raconte Hérodote, Lydiens et Mèdes se battaient depuis cinq ans quand le jour devint nuit, en pleine bataille. Effrayés par l'éclipse, les deux rois firent la paix, et un mariage pour la sceller." },
    ],
    pousser: [
      { t: "Sans toucher", c: "Distinguer une action de contact d'une action à distance", v: "question",
        f: P.fond() + P.ombre(160, 178, 130, 5) + P.pave(30, 96, 260, 18, "g", 3) + `<path class="g" d="M48 114V172M272 114V172" style="stroke-width:6"/>` +
          `<path class="e" d="M146 74h28M146 82h22a4 4 0 0 0 0-8" style="stroke-width:3"/>` +
          P.pave(140, 128, 40, 22, "f", 4) + `<path class="d" d="M160 124V100"/>` +
          T(160, 60, "le trombone suit", "s") + T(232, 146, "l'aimant", "s") + T(160, 194, "sans le toucher", "s"),
        r: "Un objet peut agir sur un autre en le touchant, une action de contact (le pied sur le ballon, le vent sur la voile), ou sans le toucher, une action à distance (la Terre sur la pomme, l'aimant sur le trombone). Une action peut mettre en mouvement, changer une vitesse ou une direction, déformer.",
        p: "La Terre attire la Lune, l'aimant attire le trombone, le ballon frotté attire tes cheveux, et aucun ne touche l'autre. Quand tu sautes, qui te fait redescendre, sans jamais te toucher ?" },
    ],
    rayon: [
      { t: "Voir dans le noir", c: "Distinguer une source primaire d'un objet diffusant", v: "defi",
        f: P.fond() + P.boule(46, 52, 20, "o") + F.fl(64, 66, 146, 124) + P.ombre(176, 168, 44, 5) + P.pave(134, 130, 84, 30, "w", 3) +
          F.fl(204, 124, 262, 86) + `<path class="w" d="M252 74q22-18 44 0q-22 18-44 0Z"/>` + `<circle class="n" cx="274" cy="74" r="6"/>` +
          T(46, 102, "source", "s") + T(176, 186, "objet diffusant", "s") + T(274, 112, "œil", "s"),
        r: "On voit un objet quand de la lumière venue de lui entre dans l'œil. Une source primaire produit sa lumière : le Soleil, une flamme, une lampe allumée. Un objet diffusant renvoie dans tous les sens la lumière qu'il reçoit : la Lune, un livre, ta main. Sans lumière, on ne voit rien.",
        p: "Dans une pièce sans fenêtre, éteins tout, ferme la porte et attends cinq minutes : cherche ta main devant tes yeux. Puis entrouvre la porte d'un centimètre. Ta main n'a pas changé ; c'est la lumière qui manquait." },
    ],
  });
}

rangerAuCollege(COLLEGE_21);
