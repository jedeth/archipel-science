/*
  ÎLE « LE TAMBOUR » — LES LIGNES DE LA CARTE
  Une île de la seconde (12 décembre 2026) : le son n'avait pas d'île. Pas d'étape du primaire.
  Ses deux étapes du collège se jouent depuis le 14 décembre 2026 : leurs résumés (ceux écrits
  avec les cartes, tels quels) et leurs pictogrammes sont ici. Les résumés des cinq étapes du
  lycée sont dans tambour.suite.js.
*/
export const RESUMES = {
  // Étape 1, « Le riz qui saute »
  tambour1: "Pose quelques grains de riz sur la peau d'un tambour et frappe à côté, sans les toucher : les grains sautent. Tape plus fort : sautent-ils plus haut ? Mets la main sur ta gorge et chante : qu'est-ce qui vibre, là aussi ?",
  // Étape 6, « L'écho de la falaise »
  tambour6: "Crie face à une falaise à 170 mètres : l'écho revient une seconde plus tard. Pourquoi une seconde, et pas une demi ? Le dauphin et le sous-marin font pareil avec des sons trop aigus pour toi : comment savent-ils à quelle distance est le rocher ?",
};

export const PICTOS = {
  // Le tambour, sa peau, et trois grains de riz qui sautent au-dessus.
  tambour1: '<path class="p" d="M3 13v6a9 3 0 0 0 18 0v-6"/><ellipse class="c" cx="12" cy="13" rx="9" ry="3"/><circle class="e" cx="8" cy="7" r="1.2"/><circle class="e" cx="12" cy="4" r="1.2"/><circle class="e" cx="16" cy="7.5" r="1.2"/>',
  // Toi à gauche, deux ondes qui partent, la falaise à droite.
  tambour6: '<path class="p" d="M17 22V6l5-3v19z"/><circle class="c" cx="4" cy="10" r="2"/><path class="t" d="M4 12v6M2 22l2-4 2 4"/><path class="t" d="M8 8a5 5 0 0 1 0 6M11 6.5a7 7 0 0 1 0 9"/>',
};
