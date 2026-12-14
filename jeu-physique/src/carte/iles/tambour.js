/*
  ÎLE « LE TAMBOUR » — LES LIGNES DE LA CARTE
  Une île de la seconde (12 décembre 2026) : le son n'avait pas d'île. Pas d'étape du primaire.
  Ses deux étapes du collège se jouent depuis le 14 décembre 2026, et ses cinq étapes du lycée
  depuis le même jour, dans l'atelier du son : leurs résumés (ceux écrits avec les cartes, tels
  quels) et leurs pictogrammes sont ici.
*/
export const RESUMES = {
  // Étape 1, « Le riz qui saute »
  tambour1: "Pose quelques grains de riz sur la peau d'un tambour et frappe à côté, sans les toucher : les grains sautent. Tape plus fort : sautent-ils plus haut ? Mets la main sur ta gorge et chante : qu'est-ce qui vibre, là aussi ?",
  // Étape 6, « L'écho de la falaise »
  tambour6: "Crie face à une falaise à 170 mètres : l'écho revient une seconde plus tard. Pourquoi une seconde, et pas une demi ? Le dauphin et le sous-marin font pareil avec des sons trop aigus pour toi : comment savent-ils à quelle distance est le rocher ?",
  // Étape 2, « Le tic-tac » (jouable le 14 décembre 2026)
  tambour2: "Sur l'écran, le son d'un diapason dessine une vague qui se répète. Mesure la durée d'un motif complet : c'est la période. Combien de motifs passent en une seconde ? Ce nombre, en hertz, dit si la note est grave ou aiguë.",
  // Étape 3, « Le coup de pistolet » (jouable le 14 décembre 2026)
  tambour3: "Deux micros à 100 mètres l'un de l'autre, un claquement de mains à côté du premier. Le second l'entend 0,29 seconde plus tard. Quelle est la vitesse du son ? Et pourquoi vois-tu l'éclair bien avant d'entendre le tonnerre ?",
  // Étape 4, « Le mur du bruit » (jouable le 14 décembre 2026)
  tambour4: "Un chuchotement : 30 décibels. Une conversation : 60. Un concert : 110. De 30 à 60, le son transporte mille fois plus de puissance, pas deux fois. Alors, deux haut-parleurs identiques qui jouent ensemble : 60 + 60 = 120 ?",
  // Étape 5, « La même note, deux voix » (jouable le 14 décembre 2026)
  tambour5: "Un piano et une flûte jouent le même la, 440 hertz. Même hauteur, et pourtant tu les reconnais les yeux fermés. Sur l'écran, les deux vagues n'ont pas la même forme. D'où vient la différence, et que montre le spectre de chaque son ?",
  // Étape 7, « Ce que l'oreille n'entend pas » (jouable le 14 décembre 2026)
  tambour7: "L'oreille entend de 20 à 20 000 hertz, et ce plafond baisse avec l'âge : les adultes n'entendent plus le sifflement aigu que tu entends encore. Le chien monte à 45 000, la chauve-souris crie à 100 000. Qu'est-ce qu'un ultrason, et à quoi sert-il ?",
  // Étape 8, « Trois courts, trois longs » (collège, 15 décembre 2026, au matin : la 6e)
  tambour8: "Un bateau en panne, la nuit, sans téléphone : une lampe, une corne de brume, une radio. Trois éclairs courts, trois longs, trois courts : SOS. Un message peut-il voyager en lumière, en son, en courant ?",
};

export const PICTOS = {
  // Le tambour, sa peau, et trois grains de riz qui sautent au-dessus.
  tambour1: '<path class="p" d="M3 13v6a9 3 0 0 0 18 0v-6"/><ellipse class="c" cx="12" cy="13" rx="9" ry="3"/><circle class="e" cx="8" cy="7" r="1.2"/><circle class="e" cx="12" cy="4" r="1.2"/><circle class="e" cx="16" cy="7.5" r="1.2"/>',
  // Toi à gauche, deux ondes qui partent, la falaise à droite.
  tambour6: '<path class="p" d="M17 22V6l5-3v19z"/><circle class="c" cx="4" cy="10" r="2"/><path class="t" d="M4 12v6M2 22l2-4 2 4"/><path class="t" d="M8 8a5 5 0 0 1 0 6M11 6.5a7 7 0 0 1 0 9"/>',
  // Une vague qui se répète, et la durée d'un motif.
  tambour2: '<path class="t" d="M1 11c1.6-5.3 3.4-5.3 5 0s3.4 5.3 5 0 3.4-5.3 5 0 3.4 5.3 5 0"/><path class="t" d="M6 19h10M6 17v4M16 17v4"/>',
  // Deux micros, et le son qui va de l'un à l'autre.
  tambour3: '<circle class="p" cx="4" cy="8" r="2.5"/><path class="t" d="M4 10.5V20M20 10.5V20"/><circle class="p" cx="20" cy="8" r="2.5"/><path class="t" d="M9 5a7 7 0 0 1 0 10M12.5 3a10 10 0 0 1 0 14"/>',
  // Un haut-parleur, et le son qui en sort.
  tambour4: '<path class="p" d="M3 9h4l5-4v14l-5-4H3Z"/><path class="t" d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>',
  // Un spectre : une barre par harmonique, de plus en plus basses.
  tambour5: '<path class="t" d="M2 21h20"/><rect class="p" x="4" y="5" width="2.5" height="16"/><rect class="p" x="9" y="10" width="2.5" height="11"/><rect class="p" x="14" y="13" width="2.5" height="8"/><rect class="p" x="19" y="16" width="2.5" height="5"/>',
  // Une vague très serrée, barrée : trop aiguë pour l'oreille.
  tambour7: '<path class="t" d="M1 12c.8-3 1.7-3 2.5 0s1.7 3 2.5 0 1.7-3 2.5 0 1.7 3 2.5 0 1.7-3 2.5 0 1.7 3 2.5 0 1.7-3 2.5 0 1.7 3 2.5 0"/><path class="t" d="M4 21L20 3"/>',
  // Une lampe, et SOS en points et en traits.
  tambour8: '<path class="p" d="M2 9h5l3-3v12l-3-3H2Z"/><circle class="e" cx="13" cy="12" r="1.2"/><circle class="e" cx="16" cy="12" r="1.2"/><circle class="e" cx="19" cy="12" r="1.2"/><path class="t" d="M12 17h3M17 17h3M12 7h3M17 7h3"/>',
};
