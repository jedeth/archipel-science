// ÎLE « LA BALANCE » : sur la carte, le résumé et le pictogramme des étapes du primaire.
// Le résumé pose la scène de la fiche (contenus/balance.js) et sa question, sans la réponse.
export const RESUMES = {
  balance1: "Sur un plateau de la balance, un sac fermé et trois billes. Sur l'autre, huit billes. La balance ne penche pas. Combien de billes dans le sac ? Trouve-le sans l'ouvrir.",
  balance2: "Trois sacs identiques et deux billes sur un plateau, quatorze billes sur l'autre, et la balance reste droite. Combien de billes dans un seul sac ? Deux gestes suffisent, à condition de ne jamais la faire pencher.",
};

export const PICTOS = {
  // Le sac fermé, posé sur son plateau, et une bille à côté.
  balance1: '<path class="t" d="M2.5 20.5h19"/><path class="p" d="M5 20.5q-3-6.5 2.5-10h5q5.5 3.5 2.5 10Z"/><path class="t" d="M7.5 10.5 6.5 6q3.5 1.5 7 0l-1 4.5"/><circle class="c" cx="18.5" cy="17.5" r="2.8"/>',
  // La balance à deux plateaux.
  balance2: '<path class="t" d="M12 4.5v16M4.5 7h15M7.5 20.5h9M4.5 7 2 14M4.5 7 7 14M19.5 7 17 14M19.5 7 22 14"/><path class="p" d="M1.8 14h5.4a2.7 2.7 0 0 1-5.4 0Z"/><path class="p" d="M16.8 14h5.4a2.7 2.7 0 0 1-5.4 0Z"/>',
};
