/*
  ÎLE « LA BALANCE » — LES FICHES DES ÉTAPES DU PRIMAIRE
  ======================================================
  Deux étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    balance1 « Le sac mystère »                : trouver un nombre caché ;
    balance2 « La même chose des deux côtés »  : résoudre une équation du premier degré.

  Le fil de l'île : une balance à deux plateaux, des sacs fermés et des billes toutes
  pareilles. Tant qu'on fait la même chose des deux côtés, la balance reste droite. On
  retire, on partage, jusqu'à ce qu'un sac soit seul sur son plateau.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// La balance. Chaque plateau se décrit ainsi : { sacs, billes, otees, groupes }.
//   sacs    : le nombre de sacs fermés, marqués d'un point d'interrogation ;
//   billes  : le nombre de billes posées ;
//   otees   : le nombre de billes qu'on vient de retirer, dessinées en pointillé ;
//   groupes : si on le donne, les billes sont rangées en autant de petits tas égaux.
function balance(gauche, droite, alt) {
  const plateau = (centre, { sacs = 0, billes = 0, otees = 0, groupes = 0 }) => {
    let svg = `<line class="t epais" x1="${centre - 70}" y1="112" x2="${centre + 70}" y2="112"/><line class="t" x1="${centre}" y1="112" x2="${centre}" y2="130"/>`;
    const bille = (x, rang, pleine) => `<circle class="${pleine ? "bleu" : "d"}" cx="${x}" cy="${101.5 - rang * 17}" r="7.5"/>`;
    const total = billes + otees;
    const ecart = sacs > 0 && total > 0 ? 6 : 0;
    // Combien de billes par rangée : ce qui tient à côté des sacs, réparti en rangées égales.
    const place = Math.max(1, Math.floor((140 - sacs * 32 - ecart) / 17));
    const rangees = Math.max(1, Math.ceil(total / place));
    const parRangee = groupes > 0 ? 0 : Math.ceil(total / rangees);
    const largeurDesBilles = groupes > 0 ? groupes * 34 + (groupes - 1) * 12 : parRangee * 17;
    let x = centre - (sacs * 32 + ecart + largeurDesBilles) / 2;
    for (let rang = 0; rang < sacs; rang += 1) {
      const milieu = x + 16;
      svg += `<path class="p" d="M${milieu - 13} 110q-6-22 6-32l-3-7h20l-3 7q12 10 6 32Z"/><text class="gras blanc" x="${milieu}" y="103" text-anchor="middle">?</text>`;
      x += 32;
    }
    x += ecart;
    if (groupes > 0) {
      // Des petits tas : deux billes de large, autant de rangées qu'il faut.
      const parTas = billes / groupes;
      for (let tas = 0; tas < groupes; tas += 1) {
        for (let rang = 0; rang < parTas; rang += 1) svg += bille(x + tas * 46 + 8.5 + (rang % 2) * 17, Math.floor(rang / 2), true);
      }
    } else {
      for (let rang = 0; rang < total; rang += 1) svg += bille(x + 8.5 + (rang % parRangee) * 17, Math.floor(rang / parRangee), rang < billes);
    }
    return svg;
  };
  return {
    type: "dessin",
    vue: [320, 112],
    alt,
    // Tout le dessin est remonté de 54 : rien ne se passe au-dessus des sacs.
    svg: `<g transform="translate(0 -54)">` + plateau(82, gauche) + plateau(238, droite)
      + `<line class="t epais" x1="82" y1="130" x2="238" y2="130"/><polygon class="e" points="160,130 146,158 174,158"/><line class="t" x1="126" y1="158" x2="194" y2="158"/></g>`,
  };
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  balance1: {
    accroche: [
      "Sur un plateau de la balance, un sac fermé et 3 billes. Sur l'autre plateau, 8 billes.",
      "Toutes les billes sont pareilles, et le sac vide ne pèse presque rien. La balance reste bien droite.",
      "Combien de billes sont cachées dans le sac ?",
    ],
    figure: balance({ sacs: 1, billes: 3 }, { billes: 8 }, "Une balance bien droite. À gauche, un sac fermé et 3 billes. À droite, 8 billes."),
    pari: {
      reponses: [
        { id: "a", texte: "11 billes" },
        { id: "b", texte: "5 billes" },
        { id: "c", texte: "8 billes" },
      ],
      bonne: "b",
      relectures: {
        a: "11, c'est 8 + 3. Mais les 3 billes sont déjà du côté du sac : avec elles, le sac pèse autant que 8 billes. Seul, il en contient donc moins : 5.",
        b: "Gagné. Le sac et 3 billes pèsent autant que 8 billes : le sac en contient 5, car 5 + 3 = 8.",
        c: "Si le sac contenait 8 billes, son plateau en porterait 8 + 3 = 11, et il descendrait. Or la balance est droite : le sac en contient 5.",
      },
    },
    gestes: [
      {
        bouton: "Retirer 3 billes de chaque côté",
        figure: balance({ sacs: 1, otees: 3 }, { billes: 5, otees: 3 }, "La balance, toujours droite. À gauche, le sac seul : ses 3 billes sont retirées. À droite, il reste 5 billes : 3 sont retirées."),
        texte: "On enlève les 3 billes posées à côté du sac. Pour que la balance reste droite, on en enlève aussi 3 sur l'autre plateau. Le même poids en moins des deux côtés : elle ne bouge pas.",
      },
      {
        bouton: "Lire la balance",
        figure: balance({ sacs: 1 }, { billes: 5 }, "La balance, toujours droite. À gauche, le sac seul. À droite, 5 billes."),
        texte: "Le sac est maintenant seul sur son plateau, en face de 5 billes. La balance est toujours droite : le sac contient 5 billes.",
      },
      {
        bouton: "L'écrire en calcul",
        figure: {
          type: "tableau",
          entetes: ["Sur la balance", "En calcul"],
          lignes: [["sac + 3 billes = 8", "? + 3 = 8"], ["on retire 3", "8 − 3 = 5"], ["le sac = 5 billes", "? = 5"]],
          surligner: [[2, 1]],
          alt: "Un tableau. Le sac et 3 billes pèsent 8 billes : ? + 3 = 8. On retire 3 : 8 − 3 = 5. Le sac contient 5 billes.",
        },
        texte: "On cherchait un nombre caché : « ? + 3 = 8 ». À ce nombre, on avait ajouté 3. Pour le retrouver, on défait ce geste : on retire 3. 8 − 3 = 5. On vérifie : 5 + 3 = 8.",
      },
    ],
    aRefaire: "Cache des haricots secs dans ta main fermée, poses-en quelques-uns à côté, et annonce le total à quelqu'un. À lui de trouver ce que cache ta main. Puis échangez les rôles.",
    defis: [
      {
        type: "nombre",
        consigne: "La balance est droite : un sac et 4 billes d'un côté, 10 billes de l'autre. Combien de billes y a-t-il dans le sac ?",
        figure: balance({ sacs: 1, billes: 4 }, { billes: 10 }, "Une balance bien droite. À gauche, un sac fermé et 4 billes. À droite, 10 billes."),
        attendu: 6,
        unite: "billes",
        reussi: "Oui : on retire 4 billes de chaque côté, et le sac reste seul en face de 6 billes.",
        rate: "Que faut-il retirer, des deux côtés, pour que le sac reste seul sur son plateau ?",
        indices: {
          "14": "14, c'est 10 + 4. Mais les 4 billes sont du côté du sac : il faut les retirer des deux plateaux, pas les ajouter.",
          "10": "Le sac n'est pas seul sur son plateau : il y a 4 billes avec lui. C'est ensemble qu'ils pèsent autant que 10 billes.",
        },
      },
      {
        type: "choix",
        consigne: "Un sac et 6 billes font face à 9 billes. Quel geste laisse le sac seul sur son plateau, sans faire pencher la balance ?",
        figure: balance({ sacs: 1, billes: 6 }, { billes: 9 }, "Une balance bien droite. À gauche, un sac fermé et 6 billes. À droite, 9 billes."),
        reponses: [
          { id: "a", texte: "Retirer 6 billes du côté du sac seulement" },
          { id: "b", texte: "Retirer 9 billes de chaque côté" },
          { id: "c", texte: "Retirer 6 billes de chaque côté" },
        ],
        bonne: "c",
        relectures: {
          a: "Le sac serait seul, mais son plateau deviendrait plus léger que l'autre. La balance pencherait, et elle ne dirait plus rien du sac.",
          b: "Du côté du sac, il n'y a que 6 billes posées : on ne peut pas en retirer 9 sans ouvrir le sac.",
          c: "Oui : 6 billes en moins de chaque côté. Le sac reste seul en face de 3 billes, et la balance est toujours droite.",
        },
      },
      {
        type: "nombre",
        consigne: "Sans balance, cette fois. Je pense à un nombre. Je lui retire 4 et je trouve 9. À quel nombre est-ce que je pensais ?",
        attendu: 13,
        reussi: "Oui : 13. On lui avait retiré 4 ; pour défaire ce geste, on ajoute 4. 9 + 4 = 13. On vérifie : 13 − 4 = 9.",
        rate: "On a retiré 4 au nombre caché. Quel geste défait « retirer 4 » ?",
        indices: {
          "5": "5, c'est 9 − 4 : tu as retiré 4 une deuxième fois. Pour défaire « retirer 4 », il faut le geste contraire.",
          "9": "9, c'est ce qu'on trouve après avoir retiré 4. Le nombre de départ était donc plus grand.",
        },
      },
    ],
    mots: [
      { mot: "L'inconnue", texte: "Le nombre caché, celui qu'on cherche. Ici, c'est le nombre de billes du sac." },
      { mot: "Défaire", texte: "Chercher un nombre inconnu, c'est défaire ce qu'on lui a fait. On lui a ajouté 3 ? On retire 3. On lui a retiré 4 ? On ajoute 4." },
      { mot: "De chaque côté", texte: "Le sac et 3 billes pèsent autant que 8 billes : on retire 3 billes de chaque côté. Le sac en contient 5." },
    ],
  },

  // -------------------------------------------------------------------------------------
  balance2: {
    accroche: [
      "Sur un plateau, trois sacs fermés et 2 billes. Sur l'autre, 14 billes. La balance est bien droite.",
      "Les trois sacs cachent tous le même nombre de billes.",
      "Combien de billes y a-t-il dans un seul sac ?",
    ],
    figure: balance({ sacs: 3, billes: 2 }, { billes: 14 }, "Une balance bien droite. À gauche, trois sacs fermés et 2 billes. À droite, 14 billes."),
    pari: {
      reponses: [
        { id: "a", texte: "4 billes" },
        { id: "b", texte: "12 billes" },
        { id: "c", texte: "9 billes" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. On retire 2 billes de chaque côté : trois sacs pour 12 billes. On partage en trois : 4 billes par sac.",
        b: "12, c'est 14 − 2 : tu as bien retiré 2 billes de chaque côté. Mais ces 12 billes font face à trois sacs. Il reste à les partager en trois : 4 par sac.",
        c: "9, c'est 14 − 2 − 3 : tu as retiré tous les nombres que tu voyais. Mais le 3 compte des sacs, pas des billes : on ne le retire pas, on partage en trois. Cela donne 4.",
      },
    },
    gestes: [
      {
        bouton: "Retirer 2 billes de chaque côté",
        figure: balance({ sacs: 3, otees: 2 }, { billes: 12, otees: 2 }, "La balance, toujours droite. À gauche, les trois sacs : leurs 2 billes sont retirées. À droite, il reste 12 billes : 2 sont retirées."),
        texte: "On retire les 2 billes posées à côté des sacs, et 2 billes sur l'autre plateau. La balance reste droite : trois sacs pèsent autant que 12 billes.",
      },
      {
        bouton: "Partager en trois",
        figure: balance({ sacs: 3 }, { billes: 12, groupes: 3 }, "La balance, toujours droite. À gauche, trois sacs. À droite, 12 billes rangées en trois tas de 4."),
        texte: "Trois sacs pareils en face de 12 billes : on fait trois tas égaux, un par sac. 12 ÷ 3 = 4. Chaque sac contient 4 billes. On vérifie : 4 + 4 + 4 + 2 = 14.",
      },
      {
        bouton: "L'écrire avec la lettre x",
        figure: {
          type: "tableau",
          entetes: ["Sur la balance", "À l'écrit"],
          lignes: [["3 sacs + 2 = 14", "3x + 2 = 14"], ["3 sacs = 12", "3x = 12"], ["1 sac = 4", "x = 4"]],
          surligner: [[2, 1]],
          alt: "Un tableau. Trois sacs et 2 billes valent 14 : 3x + 2 = 14. Trois sacs valent 12 : 3x = 12. Un sac vaut 4 : x = 4.",
        },
        texte: "À l'écrit, on appelle x le nombre de billes d'un sac. Trois sacs : 3x. La balance s'écrit 3x + 2 = 14. On retire 2 de chaque côté : 3x = 12. On partage en trois : x = 4.",
      },
    ],
    aRefaire: "Prépare une énigme : trois enveloppes qui cachent le même nombre de haricots secs, et quelques haricots posés à côté. Annonce le total. À un ami de trouver ce que cache une enveloppe, sans l'ouvrir.",
    defis: [
      {
        type: "nombre",
        consigne: "La balance est droite : deux sacs pareils et 3 billes d'un côté, 13 billes de l'autre. Combien de billes y a-t-il dans un sac ?",
        figure: balance({ sacs: 2, billes: 3 }, { billes: 13 }, "Une balance bien droite. À gauche, deux sacs fermés et 3 billes. À droite, 13 billes."),
        attendu: 5,
        unite: "billes",
        reussi: "Oui : on retire 3 billes de chaque côté, il reste deux sacs pour 10 billes. On partage en deux : 5 billes par sac.",
        rate: "Deux gestes, dans l'ordre : d'abord laisser les sacs seuls sur leur plateau, ensuite partager.",
        indices: {
          "10": "10, c'est ce qui reste en face des deux sacs quand on a retiré 3 billes de chaque côté. Il reste à partager en deux.",
          "8": "Tu as retiré le 3 et le 2. Mais le 2 compte des sacs, pas des billes : on ne le retire pas, on partage en deux.",
          "6.5": "Tu as partagé 13 en deux tout de suite. Retire d'abord 3 billes de chaque côté, pour que les sacs soient seuls sur leur plateau.",
        },
      },
      {
        type: "ranger",
        consigne: "Voici les lignes d'un calcul, dans le désordre. Remets-les dans l'ordre, de la première à la dernière.",
        elements: [
          { id: "a", texte: "2x = 14" },
          { id: "b", texte: "On vérifie : 2 × 7 + 6 = 20" },
          { id: "c", texte: "x = 7" },
          { id: "d", texte: "2x + 6 = 20" },
        ],
        ordre: ["d", "a", "c", "b"],
        reussi: "Oui. On part de 2x + 6 = 20. On retire 6 de chaque côté : 2x = 14. On partage en deux : x = 7. Et on vérifie.",
        rate: "Commence par la balance pleine : la ligne où x est le plus entouré. Ensuite, on retire d'abord ce qui est ajouté, puis on partage. La vérification vient à la fin.",
      },
      {
        type: "cocher",
        consigne: "La balance est droite : deux sacs pareils et 4 billes d'un côté, 10 billes de l'autre. Coche tous les gestes qui la laissent droite.",
        figure: balance({ sacs: 2, billes: 4 }, { billes: 10 }, "Une balance bien droite. À gauche, deux sacs fermés et 4 billes. À droite, 10 billes."),
        elements: [
          { id: "a", texte: "Retirer 4 billes de chaque côté" },
          { id: "b", texte: "Retirer 4 billes du côté des sacs seulement" },
          { id: "c", texte: "Ajouter 1 bille de chaque côté" },
          { id: "d", texte: "Retirer 2 billes à gauche et 4 billes à droite" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Retirer ou ajouter, peu importe : la balance reste droite tant qu'on fait la même chose des deux côtés.",
        rate: "Pour chaque geste, demande-toi : fait-on exactement la même chose sur les deux plateaux ? Et pense qu'on a aussi le droit d'ajouter.",
      },
    ],
    mots: [
      { mot: "Équation", texte: "Une égalité où se cache un nombre inconnu, comme 3x + 2 = 14. C'est une balance bien droite, écrite avec des signes." },
      { mot: "La lettre x", texte: "Le nom qu'on donne au nombre caché. 3x veut dire 3 fois x : trois sacs qui contiennent chacun x billes." },
      { mot: "La même chose des deux côtés", texte: "3x + 2 = 14. On retire 2 de chaque côté : 3x = 12. On partage en trois : x = 4." },
    ],
  },
};
