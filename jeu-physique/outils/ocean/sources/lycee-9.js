// Les cartes du lycée, lot 9 (15 décembre 2026) : la dernière étape de l'océan jusqu'à la seconde qui n'avait pas de
// carte (audit du 15 décembre 2026, hors des six premières îles et de l'informatique) : Le robot 10, « La recette
// nommée », les fonctions en Python. Sa notion, fonctions-programmation, se joue déjà avec python5 ; robot10 n'a pas
// de fiche : la carte ne fait pas jouer l'étape.
// Règles de CARTES-POKEMON.md, comme lycee-1.js. La forme : le robot a douze cartes ; au lycée, il avait la voix, la
// pique et le défi : l'histoire. Aucune ref, aucun pont : la pastille seule.
// LES FAITS : sur l'EDSAC, à Cambridge (en service en mai 1949), David Wheeler met au point l'appel d'un
// sous-programme, le « saut de Wheeler » ; en 1951, Wilkes, Wheeler et Gill publient « The Preparation of Programs
// for an Electronic Digital Computer », tenu pour le premier livre de programmation, avec sa bibliothèque de
// sous-programmes. Python est publié par Guido van Rossum en février 1991 ; son nom vient du Monty Python's Flying
// Circus (la FAQ de Python le dit).
// LE MOULE DE LA BRIQUE (tranche M4e, 17 décembre 2026, PROCHAINE-TRANCHE.md de 12 h 10, § 2) : les cartes de ce lot
// passent au moule de la brique (moule, résumé et adresse mot pour mot du § 2.2, ses formules), et leurs dessins au CRAN 3 :
// ni fond, ni ombre, ni reflet, ni voile, ni couleur écrite à la main ; deux couleurs, l'encre et celle de l'île ; la mesure
// en pointillé violet (classe m) ; un mot au plus par étiquette. Le sujet de chaque dessin ne change pas.
const LYCEE_9 = {};
{
  // Trois carrés, dessinés par la même recette : carre(20), carre(34), carre(48).
  const carres = [[196, 20], [228, 34], [274, 48]].map(([x, c]) => `<rect class="f" x="${x - c / 2}" y="${118 - c}" width="${c}" height="${c}"/>`).join("");
  Object.assign(LYCEE_9, {
    robot: [
      { t: "La recette nommée", c: "Définir et appeler une fonction en Python : un nom, un paramètre, un retour", v: "histoire",
        moule: "brique",
        resume: "Une fonction est une recette nommée : def carre(c): l'écrit une fois, avec un paramètre ; carre(20) l'appelle autant qu'on veut. return rend un résultat réutilisable.",
        adresse: "Chaque bouton d'une appli appelle une fonction écrite une fois — « envoyer », « payer » — réemployée partout, plutôt que recopiée à chaque écran.",
        f: `<rect class="w" x="10" y="40" width="160" height="96" rx="8"/>` +
          P.tg(36, 66, "def", "s") + P.tg(74, 66, "carre(c):", "s") + T(90, 90, "4 × avance(c)", "s") + T(90, 112, "et tourne(90)", "s") +
          carres + `<path class="e" d="M176 118H300"/>` +
          T(196, 136, "20", "s") + T(228, 136, "34", "s") + T(274, 136, "48", "s") + T(160, 196, "3 appels", "s"),
        r: "Une fonction est une recette nommée : def carre(c): l'écrit une fois, avec un paramètre c ; carre(20), carre(48) l'appellent autant de fois qu'on veut. Avec return, elle renvoie un résultat : def aire(c): return c * c, et aire(5) vaut 25.",
        p: "Vers 1950, à Cambridge, David Wheeler en a assez de recopier les mêmes ordres sur l'EDSAC : il invente le saut qui part dans un sous-programme et sait en revenir. On l'appelle encore le saut de Wheeler.",
        pastille: "1991 : Guido van Rossum publie Python ; une recette s'y nomme avec def. Le nom du langage vient des Monty Python, pas du serpent." },
    ],
  });
}

rangerAuLycee(LYCEE_9);
