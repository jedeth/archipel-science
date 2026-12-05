// Les cartes du collège, lot 12 : l'archipel du Fil, dans la mer des machines (6 décembre 2026). Neuf cartes, une par étape « C »
// des deux îles, déjà sur la carte avec leur carte du primaire : « La lettre en morceaux » 5 (dont l'étape prime « Les câbles
// sous la mer »), « Le cadenas » 4. Oubliées du lot 11, rattrapées ici. Une existait au cran 1 (machines.js, « La lettre en
// morceaux ») : réécrite, elle remplace l'ancienne. Kit de dessin du primaire (P). Une ref (Among Us), règle d'OCEAN.md § 5.
const COLLEGE_12 = {};
{
  // Une enveloppe : le rabat par-dessus
  const enveloppe = (x, y, w, h) => P.pave(x, y, w, h, "w", 6) + `<path class="t" d="M${x} ${y}L${x + w / 2} ${y + h * .6}L${x + w} ${y}"/>`;
  // Un routeur : un rond, sa lettre
  const routeur = (cx, cy) => F.ronds([[cx, cy]], 26, "w") + T(cx, cy + 10, "R", "G");

  Object.assign(COLLEGE_12, {
    paquet: [
      { t: "L'adresse sur l'enveloppe", c: "Lire une adresse IP", v: "chiffre",
        f: P.fond() + enveloppe(30, 48, 170, 92) + T(115, 128, "192.168.1.12", "s") + T(255, 70, "4 milliards", "s") + T(255, 90, "d'adresses", "s") + T(255, 120, "toutes", "s") + T(255, 140, "prises", "s") + T(160, 184, "IPv6 : 3,4 × 10³⁸ adresses", "s"),
        r: "Chaque machine d'un réseau a une adresse, quatre nombres de 0 à 255 : 192.168.1.12. Les adresses qui commencent par 192.168 sont celles de la maison ; la box, elle, a une adresse publique, vue de tout Internet. Quatre nombres font 4 milliards d'adresses : il n'y en a plus assez, et la nouvelle écriture, IPv6, en a 3,4 × 10³⁸.",
        p: "Les 4 294 967 296 adresses de l'ancien Internet ont toutes été distribuées en 2011. La nouvelle écriture en offre 340 milliards de milliards de milliards de milliards : de quoi en donner mille milliards à chaque grain de sable de la Terre. On a vu venir." },
      { t: "La lettre en morceaux", c: "Suivre un message découpé en paquets", v: "voix",
        f: P.fond() + `<path class="t" d="M52 100L120 44L200 44L268 100M52 100L160 100L268 100M52 100L120 158L200 158L268 100"/>` + F.ronds([[120, 44], [200, 44], [160, 100], [120, 158], [200, 158]], 9, "w") + boite(14, 80, 40, 40, "g", "A") + boite(266, 80, 40, 40, "g", "B") +
          boite(148, 28, 28, 28, "f", "1", "W s") + boite(92, 86, 28, 28, "f", "2", "W s") + boite(148, 144, 28, 28, "f", "3", "W s") + T(160, 194, "trois paquets, trois routes", "s"),
        r: "Sur Internet, un message est découpé en paquets numérotés, de 1 500 octets au plus. Chacun porte l'adresse du destinataire et voyage de routeur en routeur, par la route libre du moment ; deux paquets du même message peuvent prendre deux chemins. À l'arrivée, on les remet dans l'ordre, et on redemande ceux qui manquent.",
        p: "« Je suis le paquet numéro 2 d'une photo de chat. Mes frères sont passés par Londres, moi par l'Islande : une ligne était pleine. Je suis arrivé après le 3, personne ne s'en est aperçu. On m'a rangé à ma place, et le chat avait toujours ses deux oreilles. »" },
      { t: "Le facteur de chaque carrefour", c: "Comprendre ce que fait un routeur", v: "defi",
        f: P.fond() + F.fl(20, 100, 82, 100, true) + T(50, 86, "paquet", "s") + routeur(110, 100) + F.fl(136, 86, 206, 46, true) + F.fl(136, 100, 206, 100, true) + F.fl(136, 114, 206, 154, true) +
          P.tg(214, 52, "vers A : 1", "s") + P.tg(214, 106, "vers B : 2", "s") + P.tg(214, 160, "vers C : 3", "s") + T(160, 192, "il ne connaît que le prochain pas", "s"),
        r: "Un routeur est un carrefour. Il lit l'adresse de chaque paquet, regarde sa table (« pour là-bas, sortie 2 »), et le pousse vers le routeur suivant. Il ne connaît pas le chemin entier, seulement le prochain pas, et sa table se met à jour quand une ligne tombe. Un paquet traverse dix à vingt routeurs pour aller de ta maison à un site.",
        p: "Sur un ordinateur, ouvre un terminal et tape tracert fr.wikipedia.org (ou traceroute sur Mac). Chaque ligne est un routeur traversé, avec le temps de l'aller-retour en millisecondes. Compte-les, et cherche à quelle ligne ton paquet quitte la maison." },
      { t: "L'annuaire", c: "Savoir ce que fait le DNS", v: "annonce",
        f: P.fond() + P.pave(30, 40, 260, 120, "w", 8) + `<path class="t" d="M160 40V160"/>` + T(95, 90, "monsite.fr", "s") + T(225, 90, "203.0.113.7", "s") + T(95, 122, "le nom", "s") + T(225, 122, "le numéro", "s") + T(160, 188, "le DNS : l'annuaire d'Internet", "s"),
        r: "Les machines se trouvent par leurs adresses, les gens retiennent des noms : wikipedia.org. Le DNS est l'annuaire qui va du nom à l'adresse. Avant d'ouvrir une page, ton ordinateur demande à un serveur DNS « quel numéro pour ce nom ? », et garde la réponse un moment. Si l'annuaire tombe, les sites marchent, mais plus personne ne les trouve.",
        p: "Petite annonce. Nom de domaine libre, court, sans tiret, cherche adresse IP pour relation stable, un ou deux ans renouvelables. Plus de 350 millions de noms déjà pris : les bons partent vite, et les fautes de frappe sont déjà réservées par des gens pas très gentils." },
      { t: "Les câbles sous la mer", c: "Savoir par où passe Internet", v: "pique",
        f: P.fond("ciel") + `<rect x="0" y="92" width="320" height="108" fill="url(#p-eau)"/><path class="g" d="M0 92V58Q40 48 72 92Z"/><path class="g" d="M320 92V54Q280 44 248 92Z"/><path class="e" style="stroke-width:3" d="M64 94Q160 196 256 94"/>` +
          T(160, 44, "99 % des données", "s") + T(160, 64, "entre les continents", "s") + T(160, 140, "un câble gros comme", "s W") + T(160, 160, "un tuyau d'arrosage", "s W") + T(160, 190, "jusqu'à 39 000 km", "s W"),
        r: "Presque tout ce qui passe entre les continents, 99 %, va par des câbles de fibre optique posés au fond des océans : près de 500 câbles, gros comme un tuyau d'arrosage au large, blindés près des côtes. Les satellites ne font qu'une part minuscule, lente et chère. Un câble coupé par une ancre, et un pays entier ralentit.",
        p: "Tu croyais que ton message passait par l'espace. Il passe par un tuyau au fond de la mer, mordu de temps en temps par un requin : en 2014, un grand site a dû gainer ses câbles de kevlar. Le premier câble transatlantique, en 1858, a tenu trois semaines ; le message de la reine Victoria a mis seize heures." },
    ],
    cadenas: [
      { t: "Casser le code", c: "Casser un alphabet décalé en comptant les lettres", v: "chiffre",
        f: P.fond() + F.barres([118, 63, 61, 60, 58, 57, 53, 50], 40, 32, 24, 150) + ["E", "S", "A", "I", "T", "N", "R", "U"].map((l, i) => T(52 + 32 * i, 172, l, "s")).join("") + T(52, 24, "15 %", "s") + T(200, 60, "en français", "s") + T(160, 194, "la lettre la plus fréquente", "s"),
        r: "Dans un texte français, le E fait près de 15 % des lettres, loin devant S, A, I, T, N. Un alphabet décalé ne change pas ces proportions : la lettre la plus fréquente du message codé est presque sûrement un E déguisé. On lit le décalage, et tout le message tombe. C'est l'analyse des fréquences, connue depuis le IXᵉ siècle.",
        p: "Un message de trente lettres où le W revient six fois : W est un E, le décalage est de 18, et le secret a tenu une minute. Jules César n'a jamais été percé à jour : personne autour de lui ne comptait les lettres. Aujourd'hui, un téléphone le fait avant la fin de la phrase." },
      { t: "Le mot de passe", c: "Choisir un mot de passe qui tient", v: "voix",
        f: P.fond() + boite(26, 40, 268, 44, "o", "P@ssw0rd", "G") + T(160, 110, "cassé en une seconde", "s") + boite(26, 126, 268, 44, "f", "tortue violette mange du riz", "W s") + T(160, 192, "des siècles", "s"),
        r: "Un mot de passe se casse en essayant : d'abord les listes de mots connus, puis toutes les combinaisons. Huit signes compliqués, c'est quelques heures de machine ; quatre mots au hasard, c'est des siècles, et ça se retient. Long vaut mieux que compliqué, et jamais le même pour deux sites : quand l'un fuit, l'autre tombe.",
        p: "« Je suis 123456, le mot de passe le plus utilisé au monde depuis dix ans. Des millions de gens me font confiance. Je suis dans toutes les listes des voleurs, en première ligne. Je suis essayé avant même qu'on ait fini de taper ton nom. Et chaque année, on me choisit encore. »" },
      { t: "Le faux message", c: "Reconnaître un hameçonnage", v: "question", ref: "Among Us",
        f: P.fond() + P.pave(40, 24, 240, 122, "w", 10) + P.tg(54, 54, "Votre colis est bloqué !", "s") + P.tg(54, 82, "Payez 1,99 € ici avant ce soir :", "s") + P.tg(54, 112, "la-poste-colis.xyz", "s") + `<path style="stroke:#d1495b;stroke-width:3" d="M54 118H214"/>` +
          T(160, 178, "urgence, lien bizarre, argent", "s"),
        r: "Un hameçonnage est un message qui imite une banque, la poste, un jeu, pour te faire cliquer et donner un mot de passe ou un paiement. Trois signes : l'urgence (« avant ce soir »), un lien dont l'adresse n'est pas celle de la vraie entreprise, une demande d'argent ou de code. Dans le doute, on n'ouvre pas le lien : on va soi-même sur le vrai site.",
        p: "Dans Among Us, l'imposteur a la même combinaison que les autres ; c'est à ce qu'il fait qu'on le trouve, pas à quoi il ressemble. Un message peut avoir le logo de la poste et la bonne couleur. Qui t'écrirait à minuit pour 1,99 €, et que veut-il que tu fasses dans la minute ?" },
      { t: "Trois copies", c: "Sauvegarder ce qu'on ne veut pas perdre", v: "defi",
        f: P.fond() + T(160, 36, "3 copies, 2 supports, 1 ailleurs", "s") + boite(16, 60, 88, 60, "f", "ordi", "W") + boite(116, 60, 88, 60, "o", "disque") + boite(216, 60, 88, 60, "b", "nuage") + T(60, 150, "chez toi", "s") + T(160, 150, "chez toi", "s") + T(260, 150, "ailleurs", "s") +
          T(160, 188, "une panne, il en reste deux", "s"),
        r: "Un fichier qui n'existe qu'à un endroit n'existe pas vraiment : un disque meurt sans prévenir, un téléphone se perd. La règle des sauvegardes : trois copies, sur deux supports différents, dont une ailleurs que chez soi. Et une sauvegarde qu'on n'a jamais essayé de restaurer n'est qu'un espoir.",
        p: "Ce soir, cherche où sont tes photos, et compte les endroits. Un seul : tu n'as aucune sauvegarde, seulement l'original. Puis copie-les sur une clé, et essaie d'en rouvrir une depuis la clé, sur un autre ordinateur. C'est ce dernier geste que tout le monde oublie." },
    ],
  });
}

rangerAuCollege(COLLEGE_12);
