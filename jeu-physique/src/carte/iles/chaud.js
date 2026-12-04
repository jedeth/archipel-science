/*
  ÎLE « LE CHAUD ET LE FROID » — LES LIGNES DE LA CARTE
  Les étapes du primaire : leur résumé et leur pictogramme (voir MOULE.md, § 5).
*/
export const RESUMES = {
  // Étape 1, « Tiède, c'est combien ? »
  chaud1: "Un bol d'eau attend sur la table. Tu rentres d'une bataille de boules de neige : ta main la trouve chaude. Ta sœur sort de son bain : sa main la trouve froide. Alors, cette eau, chaude ou froide ?",
  // Étape 2, « Le rail trop long »
  chaud2: "En hiver, entre deux rails d'acier posés bout à bout, on voit un petit espace, large comme un doigt. Que devient cet espace en plein été, quand le soleil chauffe la voie ?",
  // Étape 3, « L'eau qui refuse de chauffer »
  chaud3: "Un verre rempli de glaçons et d'un peu d'eau, dans une cuisine à 20 °C. Le thermomètre plongé dedans indique 0 °C. Plus tard, la moitié des glaçons a fondu. Qu'indique-t-il maintenant ?",
  // Étape 4, « Le mélange »
  chaud4: "Un verre d'eau à 20 °C, un verre d'eau à 40 °C, de la même taille. On verse les deux dans un saladier et on remue. Quelle température lit-on sur le thermomètre ?",
};

export const PICTOS = {
  // Un thermomètre et ses graduations.
  chaud1: '<rect class="c" x="8" y="2" width="5" height="14" rx="2.5"/><circle class="p" cx="10.5" cy="18" r="4"/><path class="t" d="M10.5 7v8"/><path class="t" d="M16 5h4M16 9h4M16 13h4"/>',
  // Deux rails bout à bout, avec un espace entre eux, sous le soleil.
  chaud2: '<circle class="c" cx="12" cy="5" r="3"/><rect class="e" x="1.5" y="11" width="9" height="3"/><rect class="e" x="13.5" y="11" width="9" height="3"/><rect class="p" x="3.5" y="14" width="4" height="3"/><rect class="p" x="16.5" y="14" width="4" height="3"/><path class="t" d="M1.5 19h21"/>',
  // Un verre d'eau où flottent deux glaçons.
  chaud3: '<path class="p" d="M6 10H18L16.5 21H7.5Z"/><path class="t" d="M5 3L7.5 21H16.5L19 3"/><rect class="c" x="7.5" y="6.5" width="4" height="4" rx="0.5"/><rect class="c" x="12.5" y="8" width="4" height="4" rx="0.5"/>',
  // Deux verres au-dessus d'un saladier.
  chaud4: '<rect class="c" x="3" y="2" width="5.5" height="7" rx="1"/><rect class="e" x="15.5" y="2" width="5.5" height="7" rx="1"/><path class="t" d="M8 10.5l2 2M16 10.5l-2 2"/><path class="p" d="M3 14H21Q21 21.5 12 21.5Q3 21.5 3 14Z"/>',
};
