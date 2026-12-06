// ÎLE « L'AIMANT » : sur la carte, le résumé et le pictogramme des étapes du primaire et du collège.
// Le résumé pose la scène de la fiche (contenus/aimant.js) et sa question, sans la réponse.
export const RESUMES = {
  aimant1: "Tu frottes un ballon de baudruche sur tes cheveux secs, une dizaine de fois. Puis tu l'écartes de quelques centimètres : il ne touche plus ta tête. Que font tes cheveux ?",
  aimant2: "Un aimant droit est caché sous une feuille de papier. Un adulte y saupoudre de la limaille de fer, une fine poussière de fer, puis tapote la feuille. Quel dessin la limaille va-t-elle former ?",
  aimant3: "Un aimant droit a un bout rouge, le nord, et un bout bleu, le sud. Il tombe et se casse en deux, juste au milieu. Tu ramasses le morceau rouge. Qu'as-tu dans la main ?",
  aimant4: "Tu pends un aimant droit à un fil, bien à plat, loin de tout objet en fer. Il tourne, se balance, puis s'arrête. Tu le relances dix fois. Dans quelle direction s'arrête-t-il ?",
  aimant5: "Un grand clou en fer ne retient pas un seul trombone. Un adulte enroule autour du clou un long fil électrique gainé, relié à une pile de 1,5 V. On approche le clou des trombones. Que se passe-t-il ?",
  aimant6: "Une boussole posée sous un fil, une pile, un interrupteur. Tu fermes le circuit et l'aiguille sursaute, sans aucun aimant à côté. Qu'est-ce qui l'a poussée ? Retourne la pile, et regarde encore.",
  aimant7: "Une bobine de fil, un aimant, une pile. Tu branches, et la bobine se met à tourner toute seule. Qui la pousse, et pourquoi ne s'arrête-t-elle pas au bout d'un demi-tour ? Monte-la pièce par pièce.",
  aimant8: "Pas de pile cette fois : une bobine, un aimant, une petite lampe. L'aimant posé au creux de la bobine, la lampe reste éteinte. Que faut-il faire pour qu'elle brille ? Essaie tout ce qui te vient.",
};

export const PICTOS = {
  // Le ballon de baudruche, son nœud et sa ficelle.
  aimant1: '<ellipse class="p" cx="12" cy="9" rx="6.5" ry="7.5"/><path class="e" d="M11 16.5h2l1 2h-4Z"/><path class="t" d="M12 18.5q-2 1.5 0 3.5"/>',
  // L'aimant droit et deux lignes de limaille qui vont d'un bout à l'autre.
  aimant2: '<rect class="e" x="6" y="10" width="6" height="4"/><rect class="p" x="12" y="10" width="6" height="4"/><path class="t" d="M6.5 9q5.5-9 11 0"/><path class="t" d="M6.5 15q5.5 9 11 0"/>',
  // L'aimant cassé en deux morceaux.
  aimant3: '<rect class="e" x="2" y="9.5" width="8" height="5"/><rect class="p" x="14" y="9.5" width="8" height="5"/><path class="t" d="M12.5 5l-2 3.5 3 3.5-3 3.5 2 3.5"/>',
  // L'aimant pendu à son fil, qui tourne.
  aimant4: '<path class="t" d="M12 2v9"/><rect class="e" x="4" y="11" width="8" height="4"/><rect class="p" x="12" y="11" width="8" height="4"/><path class="t" d="M5 19q7 4 14 0"/>',
  // Le clou et les tours du fil enroulé.
  aimant5: '<rect class="c" x="4" y="10.5" width="15.5" height="3"/><rect class="e" x="2" y="8.5" width="2" height="7"/><path class="c" d="M19.5 10.5l3 1.5-3 1.5Z"/><path class="t" d="M7 9v6M10 9v6M13 9v6M16 9v6"/>',
  // Une boussole sous un fil : l'aiguille de travers.
  aimant6: '<path class="t" d="M12 1v22"/><circle class="c" cx="12" cy="12" r="7"/><path class="p" d="M5.5 12L12 10.2V13.8Z"/><path class="e" d="M18.5 12L12 10.2V13.8Z"/>',
  // Une bobine qui tourne entre deux aimants.
  aimant7: '<rect class="p" x="1" y="7" width="4" height="10"/><rect class="c" x="19" y="7" width="4" height="10"/><path class="e" d="M8.5 15.5L15.5 8.5L17 10L10 17Z"/><path class="t" d="M12 3.5a8.5 8.5 0 0 1 6 2.5"/>',
  // Un aimant qui entre dans une bobine, et une lampe.
  aimant8: '<rect class="p" x="1" y="10" width="7" height="5"/><path class="t" d="M10 7v11M13 7v11M16 7v11"/><circle class="c" cx="20.5" cy="6" r="3"/>',
};
