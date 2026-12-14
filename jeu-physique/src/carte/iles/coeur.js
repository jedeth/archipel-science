// ÎLE « LE CŒUR DE L'ATOME » : sur la carte, le résumé et le pictogramme des étapes du primaire et du collège,
// et, depuis le 14 décembre 2026, de deux étapes de la seconde (coeur9, coeur10).
// Le résumé pose la scène de la fiche (contenus/coeur.js) et sa question, sans la réponse.
export const RESUMES = {
  coeur2: "Mille dés sur une grande table. À chaque tour, on lance tous ceux qui restent, et ceux qui tombent sur un nombre pair sortent du jeu. Combien de tours faut-il pour qu'il n'en reste presque plus ?",
  coeur1: "Une plaque photo emballée dans du papier noir, rangée au fond d'un tiroir, un cristal posé dessus. Aucune lumière n'entre. Quand on la développe, elle porte pourtant une tache. Qui a dessiné dans le noir ?",
  coeur9: "Un neutron frappe un très gros noyau : il se casse en deux, et lâche à son tour deux ou trois neutrons. Autour, d'autres gros noyaux attendent. Que va-t-il se passer ? Règle le jeu pour que ça ne s'emballe pas.",   // la seconde, jouable depuis le 14 décembre 2026
  coeur10: "Deux petits noyaux se repoussent de toutes leurs forces, car ils portent la même charge. Au cœur du Soleil, ils finissent pourtant par se coller. Que faut-il pour les y forcer ? Chauffe, serre, et guette l'éclair.",
  coeur3: "Le fer de ton sang, le calcium de tes os, l'or d'une bague : ces atomes sont bien plus vieux que la Terre. Où ont-ils été fabriqués ? Remonte leur piste, du plus léger au plus lourd.",
};

export const PICTOS = {
  // Un tas de dés, et un dé qui s'en va.
  coeur2: '<rect class="c" x="2.5" y="13" width="7.5" height="7.5" rx="1.5"/><rect class="c" x="11" y="13" width="7.5" height="7.5" rx="1.5"/><rect class="p" x="6.5" y="4.5" width="7.5" height="7.5" rx="1.5"/><circle class="e" cx="6.2" cy="16.7" r="1.3"/><circle class="e" cx="14.7" cy="16.7" r="1.3"/><circle class="e" cx="10.2" cy="8.2" r="1.3"/><rect class="e" x="17.5" y="3" width="4.5" height="4.5" rx="1" transform="rotate(15 19.7 5.2)"/>',
  // Une plaque noircie, et l'ombre blanche d'une croix.
  coeur1: '<rect class="e" x="3" y="4" width="18" height="16" rx="1.5"/><path class="c" d="M10.5 7h3v3.5H17v3h-3.5V17h-3v-3.5H7v-3h3.5Z"/>',
  // Une étoile qui éclate.
  coeur3: '<circle class="p" cx="12" cy="12" r="5"/><path class="t" d="M12 1v4M12 19v4M1 12h4M19 12h4M4.2 4.2l2.8 2.8M17 17l2.8 2.8M4.2 19.8L7 17M17 7l2.8-2.8"/>',
  // Un gros noyau cassé en deux morceaux, un petit neutron qui s'en va.
  coeur9: '<circle class="p" cx="7.5" cy="9" r="5.5"/><circle class="p" cx="12" cy="17" r="4.5"/><path class="t" d="M14.5 6.5l3-2"/><circle class="e" cx="20" cy="3.5" r="2"/><circle class="e" cx="20.5" cy="13" r="2"/>',
  // Deux petits noyaux qui se touchent, et l'éclair autour.
  coeur10: '<circle class="p" cx="9" cy="12" r="4"/><circle class="p" cx="15" cy="12" r="4"/><path class="t" d="M12 2v3M12 19v3M3 4.5l2 2M21 4.5l-2 2M3 19.5l2-2M21 19.5l-2-2"/>',
};
