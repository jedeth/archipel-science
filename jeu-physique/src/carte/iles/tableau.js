/*
  ÎLE « LE GRAND TABLEAU » — LES LIGNES DE LA CARTE
  Pas d'étape du primaire. L'île est entrée sur la carte le 6 décembre 2026, par la règle
  nouvelle : une île peut s'ouvrir au collège sans carte du primaire. Ses six étapes du collège se
  jouent depuis le 14 décembre 2026 (elles manquaient au parcours de physique-chimie de la seconde,
  la troisième aussi à celui de la 4e) : leurs résumés (ceux écrits avec les cartes, tels quels) et
  leurs pictogrammes sont ici. Les résumés des étapes du lycée sont dans tableau.suite.js.
*/
export const RESUMES = {
  // Étape 1, « Presque rien dedans »
  tableau1: "On bombarde une feuille d'or très fine avec de minuscules projectiles. Presque tous passent au travers comme si rien n'était là ; un sur des milliers rebondit en arrière. De quoi est donc fait l'atome, pour être si vide et si dur à la fois ?",
  // Étape 2, « Le numéro de la maison »
  tableau2: "Chaque élément a un numéro, de 1 à 118. Ce n'est pas un rang dans une liste : c'est un nombre de quelque chose, dans le noyau. De quoi ? Et que devient un atome de carbone, numéro 6, si on lui en ajoute un ?",
  // Étape 3, « La réussite du chimiste »
  tableau3: "Tu reçois les éléments en vrac, sur des cartes : leur masse, et leurs manières. Range-les par masse croissante, puis cherche quand les manières recommencent. Combien de colonnes faut-il pour que les cousins soient alignés ?",
  // Étape 4, « Les cases vides »
  tableau4: "Dans ton rangement, une case reste vide : aucun élément connu n'y va. Faut-il resserrer les rangs, ou laisser le trou ? Si tu le laisses, peux-tu dire à quoi ressemblera celui qui le remplira un jour ?",
  // Étape 5, « Les cousins »
  tableau5: "Lithium, sodium, potassium : trois métaux mous qui réagissent avec l'eau, de plus en plus fort. Hélium, néon, argon : trois gaz qui ne réagissent avec rien. Qu'ont en commun les membres d'une colonne ? Fais la famille du chlore.",
  // Étape 6, « La flamme qui signe »
  tableau6: "Du sel dans la flamme : elle devient jaune. Du cuivre : verte. Du potassium : violette. Chaque élément signe de sa couleur. Comment s'en servir pour reconnaître ce qu'il y a dans un sel inconnu, ou dans une étoile à des années-lumière ?",
};

export const PICTOS = {
  // Un atome : un grand cercle presque vide, un point au centre, deux électrons sur le bord.
  tableau1: '<circle class="t" cx="12" cy="12" r="9"/><circle class="e" cx="12" cy="12" r="1"/><circle class="p" cx="5.6" cy="5.6" r="1.6"/><circle class="p" cx="19.5" cy="15" r="1.6"/>',
  // Un noyau : sept grains serrés, deux sortes mêlées.
  tableau2: '<circle class="p" cx="12" cy="12" r="3"/><circle class="c" cx="17.5" cy="12" r="3"/><circle class="p" cx="14.8" cy="16.8" r="3"/><circle class="c" cx="9.2" cy="16.8" r="3"/><circle class="p" cx="6.5" cy="12" r="3"/><circle class="c" cx="9.2" cy="7.2" r="3"/><circle class="p" cx="14.8" cy="7.2" r="3"/>',
  // Des cartes rangées en deux lignes ; celle du début de chaque ligne, en couleur.
  tableau3: '<rect class="p" x="2" y="6" width="4" height="5"/><rect class="c" x="7" y="6" width="4" height="5"/><rect class="c" x="12" y="6" width="4" height="5"/><rect class="c" x="17" y="6" width="4" height="5"/><rect class="p" x="2" y="13" width="4" height="5"/><rect class="c" x="7" y="13" width="4" height="5"/><rect class="c" x="12" y="13" width="4" height="5"/><rect class="c" x="17" y="13" width="4" height="5"/>',
  // Six cases sur deux lignes, dont une vide, seulement cernée.
  tableau4: '<rect class="c" x="2" y="5" width="6" height="6"/><rect class="c" x="9" y="5" width="6" height="6"/><rect class="c" x="16" y="5" width="6" height="6"/><rect class="c" x="2" y="13" width="6" height="6"/><rect class="t" x="9" y="13" width="6" height="6"/><rect class="p" x="16" y="13" width="6" height="6"/>',
  // Trois colonnes de cases ; celle de gauche, la famille, en couleur.
  tableau5: '<rect class="p" x="3" y="3" width="5" height="5"/><rect class="p" x="3" y="9.5" width="5" height="5"/><rect class="p" x="3" y="16" width="5" height="5"/><rect class="c" x="10" y="3" width="5" height="5"/><rect class="c" x="10" y="9.5" width="5" height="5"/><rect class="c" x="10" y="16" width="5" height="5"/><rect class="c" x="17" y="3" width="5" height="5"/><rect class="c" x="17" y="9.5" width="5" height="5"/><rect class="c" x="17" y="16" width="5" height="5"/>',
  // Une flamme, et son cœur clair.
  tableau6: '<path class="p" d="M12 3c5 5 6 11 0 17c-6-6-5-12 0-17z"/><path class="c" d="M12 11c2 2 2.5 5 0 8c-2.5-3-2-6 0-8z"/><path class="t" d="M5 22h14"/>',
};
