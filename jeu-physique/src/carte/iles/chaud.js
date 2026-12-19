/*
  ÎLE « LE CHAUD ET LE FROID » — LES LIGNES DE LA CARTE
  Les étapes du primaire et du collège : leur résumé et leur pictogramme (voir MOULE.md, § 5).
  Et, depuis le 14 décembre 2026, une de la seconde : chaud13, à l'atelier de la matière.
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
  // Étape 5, « La cuillère brûlante » (collège, 9 décembre 2026)
  chaud5: "Une cuillère en métal oubliée dans la soupe chaude : son manche brûle, alors qu'il ne trempe pas. La chaleur a voyagé dans le métal. Est-ce sa seule façon de se déplacer ? Pense au radiateur, puis au soleil sur ta joue.",
  // Étape 6, « Le sable et la mer »
  chaud6: "Midi, à la plage. Le sable te brûle les pieds, la mer est fraîche. Pourtant le même soleil chauffe les deux depuis le matin. Pourquoi l'eau a-t-elle si peu chauffé ?",
  // Étape 7, « Les grains qui gigotent »
  chaud7: "Zoome dans une goutte d'eau, encore et encore, jusqu'à voir ses grains minuscules. Ils ne tiennent pas en place. Chauffe la goutte et regarde-les faire. Que mesure donc un thermomètre, au fond ?",
  // Étape 8, « Le froid a un fond »
  chaud8: "Tu peux toujours chauffer plus : mille degrés, un million. Dans l'autre sens, refroidis, refroidis encore, et la matière se calme peu à peu. Peut-on descendre aussi bas qu'on veut ?",
  // Étape 14, « Le téléphone qui chauffe » (collège, 14 décembre 2026)
  chaud14: "Une heure de jeu sur ton téléphone : la batterie est passée de 100 % à 70 %, et il est tiède dans ta main, lui qui n'a rien d'un radiateur. Qu'est devenue l'énergie qui manque à la batterie ?",
  // Étape 13, « Le prix du glaçon » (la seconde, 12 décembre 2026 ; jouable le 14)
  chaud15: "Sans son air, la Terre aurait en moyenne −18 °C ; elle a +15 °C. Quels gaz de l'air lui tiennent chaud, et comment ? Et pourquoi en ajouter la réchauffe encore ?",
  chaud13: "Un glaçon de 20 grammes : pour le faire fondre, il faut lui fournir 6 700 joules, sans que sa température bouge. Deux glaçons ? Le double. Combien d'énergie pour fondre un kilogramme de glace, et combien de temps avec une bouilloire de 2 000 watts ?",
  // Étape 16, « Ce qui ne s'épuise pas » (collège, 15 décembre 2026, au matin : la 6e)
  chaud16: "Le pétrole a mis des millions d'années à se former sous terre ; on le brûle en une seconde. Le vent, lui, revient chaque jour, et le Soleil se lève chaque matin. Quelles ressources en énergie s'épuisent, et lesquelles ne s'épuisent pas ?",
  // Étape 9, « Le fouet qui chauffe l'eau »
  chaud9: "Pas de plaque, pas de bouilloire : seulement un fouet de cuisine qui tourne dans un bol d'eau bien isolé. Tu fouettes longtemps, et le thermomètre monte un tout petit peu. D'où vient cette chaleur ?",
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
  // Un bol de soupe, une cuillère qui dépasse, de la vapeur.
  chaud5: '<path class="p" d="M3 12H17L15.5 20.5H4.5Z"/><path class="t" d="M12 13L20.5 3"/><path class="t" d="M7 9q1.5-2 0-4M11 9q1.5-2 0-4"/>',
  // Le soleil au-dessus du sable et de la mer.
  chaud6: '<circle class="c" cx="18.5" cy="5.5" r="3.5"/><path class="t" d="M18.5 0v1.5M18.5 9.5V11M13 5.5h1.5M22 5.5h2"/><path class="p" d="M1 13H12V21H1Z"/><path class="e" d="M12 14H23V21H12Z"/>',
  // Une boîte de molécules qui s'agitent.
  chaud7: '<rect class="c" x="2" y="4" width="20" height="16" rx="2"/><circle class="p" cx="7" cy="9" r="2"/><circle class="p" cx="15" cy="8" r="2"/><circle class="p" cx="11" cy="14" r="2"/><circle class="p" cx="18" cy="15" r="2"/><circle class="e" cx="6" cy="16" r="2"/>',
  // Un thermomètre, et le plancher en dessous.
  chaud8: '<rect class="c" x="8" y="2" width="5" height="14" rx="2.5"/><circle class="p" cx="10.5" cy="18" r="4"/><path class="t" d="M10.5 9v7"/><path class="t" d="M16 4h4M16 8h4M16 12h4"/><rect class="e" x="3" y="21.5" width="18" height="2"/>',
  // Un téléphone, et la chaleur qui en sort.
  chaud14: '<rect class="c" x="3" y="2" width="10" height="19" rx="2"/><rect class="p" x="4.5" y="4" width="7" height="13" rx="0.5"/><path class="t" d="M15.5 7q1.5 2 0 4q-1.5 2 0 4M19.5 7q1.5 2 0 4q-1.5 2 0 4"/>',
  // Le sol, une onde qui monte et une molécule qui en renvoie une part.
  chaud15: '<rect class="e" x="1" y="20" width="22" height="3"/><path class="t" d="M7 19q2-2 0-4q-2-2 0-4q2-2 0-4"/><circle class="c" cx="12" cy="5" r="2.2"/><circle class="p" cx="16.5" cy="5" r="2.2"/><circle class="c" cx="21" cy="5" r="2.2"/><path class="t" d="M17 9q-2 2 0 4q2 2 0 4"/>',
  // Un glaçon qui fond en une flaque, et le palier d'une courbe de température.
  chaud13: '<rect class="c" x="3" y="9" width="8" height="8" rx="1"/><path class="p" d="M2 20.5c3-1.5 8-1.5 11 0z"/><path class="t" d="M14 21V3M14 21h8M14 14h4l2-8"/>',
  // Une éolienne, et le Soleil derrière elle.
  chaud16: '<circle class="p" cx="18" cy="6" r="4"/><path class="t" d="M10 23V11"/><path class="c" d="M10 11L9 2.5L11 2.5Z"/><path class="c" d="M10 11L2.5 15L3.5 16.7Z"/><path class="c" d="M10 11L17.5 15L16.5 16.7Z"/><circle class="e" cx="10" cy="11" r="1.2"/>',
  // Un fouet de cuisine dans un bol.
  chaud9: '<path class="c" d="M3 13h18l-2.5 8h-13Z"/><path class="t" d="M12 2v14"/><path class="p" d="M12 16c-3-1-4-5-2-8M12 16c3-1 4-5 2-8M12 16c-1.5-2-1.5-6 0-8"/>',
};
