// ÎLE « POUSSER, TIRER » : sur la carte, le résumé et le pictogramme des étapes du primaire.
// Le résumé pose la scène de la fiche (contenus/pousser.js) et sa question, sans la réponse.
export const RESUMES = {
  pousser1: "Tu lances un palet avec le même élan : il s'arrête vite sur un tapis, va plus loin sur un parquet, encore bien plus loin sur la glace. Et sur un sol où plus rien ne le retiendrait, que ferait-il ?",
  pousser7: "Sur une balançoire à bascule, un adulte de 90 kg est assis tout près du pivot. Toi, tu pèses 30 kg. En t'asseyant de l'autre côté, peux-tu le soulever ?",
};

export const PICTOS = {
  // Le palet qui glisse sur la glace, avec ses traits de vitesse.
  pousser1: '<path class="t" d="M2 19.5h20"/><rect class="p" x="10" y="12" width="11" height="6" rx="2.5"/><path class="t" d="M2.5 13h5M4 16.5h3.5"/>',
  // La bascule sur son pivot : une grosse charge près du pivot, une petite au bout.
  pousser7: '<path class="t" d="M2 20.5h20"/><path class="e" d="M12 13L8.5 20h7Z"/><path class="t" d="M2.5 15.5L21.5 9.5"/><rect class="p" x="5.5" y="8.2" width="5" height="5" rx="1" transform="rotate(-17.5 8 10.7)"/><circle class="c" cx="19.5" cy="7.6" r="2.3"/>',
};
