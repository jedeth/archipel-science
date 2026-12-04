// ÎLE « LE ROBOT » : sur la carte, le résumé et le pictogramme des étapes du primaire.
// Le résumé pose la scène de la fiche (contenus/robot.js) et sa question, sans la réponse.
export const RESUMES = {
  robot1: "Tu donnes trois ordres à un robot de cuisine : prends le couteau, plonge-le dans le pot, étale sur le pain. Mais le pot de confiture est encore fermé. Que va faire le robot ?",
  robot2: "Pour tracer un carré, tu écris huit ordres au robot : avance, tourne, avance, tourne… Une amie parie qu'elle trace le même carré avec deux ordres seulement. Est-ce possible ?",
  robot3: "Un robot ne sent que la case juste devant lui. Sa consigne : « Si un mur est juste devant toi, tourne à droite. Sinon, avance d'une case. » Devant lui, trois cases libres, puis un mur. Que fait-il à son premier pas ?",
  robot4: "Le robot a une boîte étiquetée « pommes ». Dedans, un papier où est écrit 5. Tu lui dis : « Range 2 dans la boîte pommes. » Que contient la boîte maintenant ?",
  robot5: "Une amie pense à un nombre entre 1 et 100. Elle répond seulement « plus grand », « plus petit » ou « gagné ». En jouant le mieux possible, combien de propositions te faut-il au plus ?",
};

export const PICTOS = {
  // Le pot fermé et la tranche de pain, sur la table.
  robot1: '<rect class="c" x="12" y="8" width="9" height="12" rx="1.5"/><rect class="e" x="11" y="5" width="11" height="3.5" rx="1"/><rect class="p" x="2.5" y="15" width="8" height="5" rx="2"/><path class="t" d="M2 20.5h20"/>',
  // Le carré tracé, et le robot sur un coin.
  robot2: '<rect class="t" x="5" y="5" width="14" height="14"/><path class="t" d="M10 5h5M13 3l2 2-2 2"/><circle class="p" cx="5" cy="5" r="3"/>',
  // Le robot à roulettes, face au mur.
  robot3: '<rect class="e" x="17.5" y="2" width="4.5" height="20"/><rect class="p" x="3" y="9" width="9" height="7" rx="2"/><circle class="e" cx="5.5" cy="17.5" r="1.8"/><circle class="e" cx="9.5" cy="17.5" r="1.8"/><path class="t" d="M13.5 12.5h2"/>',
  // La boîte ouverte, avec son étiquette.
  robot4: '<path class="p" d="M3 9h18v11.5H3Z"/><path class="t" d="M3 9l2.5-4h13L21 9"/><rect class="c" x="7" y="12" width="10" height="5" rx="1"/>',
  // La bande des nombres, coupée en deux.
  robot5: '<rect class="c" x="2" y="9" width="20" height="6" rx="1"/><rect class="p" x="2" y="9" width="10" height="6" rx="1"/><path class="t" d="M12 4.5v15"/>',
};
