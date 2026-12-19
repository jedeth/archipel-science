/*
  ÎLE « LES ESCALIERS » — LES LIGNES DE LA CARTE
  Les étapes du primaire : leur résumé et leur pictogramme (voir MOULE.md, § 5).
*/
export const RESUMES = {
  // Étape 1, « La suite logique »
  escaliers1: "Sur les marches d'un escalier, quelqu'un a peint des nombres : 2, 5, 8, 11. La peinture de la cinquième marche s'est effacée. Quel nombre y était écrit ? Et comment en être sûr ?",
  // Étape 2, « Toujours la même marche »
  escaliers2: "Un escalier de dix marches. Sur les cinq premières, on lit 3, 5, 7, 9, 11. Les autres nombres sont cachés. Quel nombre est écrit sur la dixième marche ? Trouve-le sans monter les marches une à une.",
  // Étape 3, « L'écolier qui additionnait vite »
  escaliers3: "Au tableau, une addition très longue : 1 + 2 + 3 + 4, et ainsi de suite jusqu'à 100. Un écolier donne le total presque tout de suite, sans calculatrice. Combien vaut ce total, et comment a-t-il fait ?",
  // Étape 4, « Le nénuphar »
  escaliers4: "Sur un étang pousse un nénuphar. Chaque jour, la surface qu'il couvre double. Le 30e jour, il couvre l'étang tout entier. Quel jour en couvrait-il seulement la moitié ?",
  // Étape 5, « Les lapins »
  escaliers5: "Un couple de jeunes lapins arrive dans un enclos. Après un mois, il a un couple de petits chaque mois, et les petits font pareil. On compte les couples : 1, 1, 2, 3, 5, 8. Combien le mois suivant ?",
  // Étape 6, « Toujours le même zoom »
  escaliers6: "Une photocopieuse réglée sur 150 %. Tu copies un dessin de 10 cm, puis tu copies la copie, puis la copie de la copie. La marche n'est plus la même à chaque fois. Qu'est-ce qui, alors, ne change jamais ?",
  // Étape 9, « La recette du suivant »
  escaliers9: "Une seule recette pour fabriquer la marche suivante : coupe le nombre en deux, puis ajoute 3. Pars de 100 et applique-la vingt fois. Recommence en partant de 0. Où ces deux escaliers t'emmènent-ils ?",
};
export const PICTOS = {
  // Quatre marches, et la place vide de la cinquième.
  escaliers1: '<path class="p" d="M2 21.5V17h4v-4h4V9h4V5h4v16.5Z"/><rect class="c" x="18" y="2" width="4" height="19.5"/>',
  // Un escalier aux marches toutes égales, et une bille posée sur la première.
  escaliers2: '<path class="p" d="M2 21.5v-4h4v-4h4v-4h4v-4h4v-4h4v20Z"/><circle class="e" cx="4" cy="15.4" r="1.7"/>',
  // Une ardoise : des points reliés deux par deux par des ponts.
  escaliers3: '<rect class="c" x="2" y="4" width="20" height="15" rx="1.5"/><path class="t" d="M5.5 15a6.5 6.5 0 0 1 13 0"/><path class="t" d="M9.5 15a2.5 2.5 0 0 1 5 0"/><circle class="e" cx="5.5" cy="15.5" r="1"/><circle class="e" cx="9.5" cy="15.5" r="1"/><circle class="e" cx="14.5" cy="15.5" r="1"/><circle class="e" cx="18.5" cy="15.5" r="1"/>',
  // Une feuille de nénuphar, son entaille et sa fleur.
  escaliers4: '<circle class="p" cx="12" cy="13" r="8.5"/><path class="c" d="M12 13L21.5 9.5V15Z"/><circle class="c" cx="8" cy="10.5" r="2.4"/>',
  // Une tête de lapin : deux oreilles, deux yeux.
  escaliers5: '<ellipse class="p" cx="9" cy="6.8" rx="2" ry="5"/><ellipse class="p" cx="15" cy="6.8" rx="2" ry="5"/><circle class="p" cx="12" cy="15.5" r="6.5"/><circle class="e" cx="9.8" cy="14.6" r="1"/><circle class="e" cx="14.2" cy="14.6" r="1"/>',
  // Une photocopieuse et sa feuille.
  escaliers6: '<rect class="c" x="2" y="9" width="20" height="9" rx="1.5"/><rect class="p" x="6" y="3" width="12" height="6"/><rect class="c" x="5" y="18" width="14" height="3.5"/><path class="t" d="M5 13h14"/>',
  // Un escalier aux marches de plus en plus courtes, qui se tasse contre une ligne.
  escaliers9: '<path class="t" d="M2 18.5H22"/><path class="p" d="M2 21.5V3h5v8.5h5V15h5v2h5v4.5Z"/>',
};
