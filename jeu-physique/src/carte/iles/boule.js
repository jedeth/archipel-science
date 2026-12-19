// ÎLE « LA BOULE DE NEIGE » : sur la carte, les résumés et les pictogrammes des étapes qui se jouent (boule1, du
// primaire ; boule2 à boule4, du collège, depuis le 14 décembre 2026).
// Le résumé pose la scène de la fiche (contenus/boule.js) et sa question, sans la réponse.
export const RESUMES = {
  boule1: "Dans une école de 1 000 élèves, un élève apprend un secret. À chaque tour, chacun de ceux qui viennent de l'apprendre le répète à deux autres. Au bout de combien de tours toute l'école est-elle au courant ?",
  // Étape 2, « Les intérêts des intérêts »
  boule2: "Tu places 100 € à la banque, qui ajoute chaque année 10 % de ce qu'il y a sur le compte. La première année, elle ajoute 10 €. La deuxième, encore 10 €, ou un peu plus ? Suis ton compte pendant trente ans.",
  // Étape 3, « Le temps qui double »
  boule3: "Une colonie de bactéries met vingt minutes à passer de 100 à 200. Combien de temps lui faudra-t-il pour passer de 200 à 400, puis d'un million à deux millions ? Parie, puis laisse tourner le chronomètre.",
  // Étape 4, « La moitié, toujours la moitié »
  boule4: "Mille pièces sur la table. Tu les lances toutes et tu retires celles qui tombent sur face. Tu relances celles qui restent, et ainsi de suite. Au bout de combien de lancers la table sera-t-elle vide ? Parie, puis trace la courbe.",
  // Étape 5, « La courbe qui est sa propre pente »
  boule5: "Imagine une courbe qui obéit à une seule règle : en chaque point, elle monte exactement aussi fort qu'elle est haute. Plus elle est haute, plus elle grimpe. Pars de la hauteur 1 et trace-la pas à pas : à quoi ressemble-t-elle ?",
};

export const PICTOS = {
  // Un élève parle à deux, qui parlent chacun à deux.
  boule1: '<path class="t" d="M12 5L7 11.5M12 5L17 11.5M7 11.5L4 19M7 11.5L10 19M17 11.5L14 19M17 11.5L20 19"/><circle class="p" cx="12" cy="4.5" r="2.5"/><circle class="p" cx="7" cy="11.5" r="2.2"/><circle class="p" cx="17" cy="11.5" r="2.2"/><circle class="e" cx="4" cy="19" r="1.8"/><circle class="e" cx="10" cy="19" r="1.8"/><circle class="e" cx="14" cy="19" r="1.8"/><circle class="e" cx="20" cy="19" r="1.8"/>',
  // Trois piles de pièces, de plus en plus hautes.
  boule2: '<rect class="c" x="2" y="17" width="5.5" height="4.5"/><rect class="c" x="9.2" y="12" width="5.5" height="9.5"/><rect class="p" x="16.5" y="3" width="5.5" height="18.5"/><path class="t" d="M1.5 21.5h21"/>',
  // Une boîte de culture et ses bactéries.
  boule3: '<ellipse class="c" cx="12" cy="12" rx="10" ry="9"/><circle class="p" cx="8" cy="9" r="1.6"/><circle class="p" cx="13" cy="7.5" r="1.6"/><circle class="p" cx="16" cy="12" r="1.6"/><circle class="p" cx="10" cy="14" r="1.6"/><circle class="p" cx="14.5" cy="16" r="1.6"/><circle class="p" cx="7" cy="16.5" r="1.6"/>',
  // Des pièces de moins en moins nombreuses : quatre, deux, une.
  boule4: '<circle class="c" cx="4.5" cy="7" r="2.6"/><circle class="c" cx="4.5" cy="12.5" r="2.6"/><circle class="c" cx="4.5" cy="18" r="2.6"/><circle class="c" cx="11.5" cy="12.5" r="2.6"/><circle class="c" cx="11.5" cy="18" r="2.6"/><circle class="p" cx="18.5" cy="18" r="2.6"/>',
  // La courbe qui grimpe de plus en plus vite, et le point où sa pente vaut sa hauteur.
  boule5: '<path class="t" d="M2.5 2v19.5H22"/><path class="t" d="M4 18.5C11 18 16 14 20.5 3"/><circle class="p" cx="14" cy="14.2" r="2.6"/>',
};
