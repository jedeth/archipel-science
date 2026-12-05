// Les cartes du collège, lot 11 : la mer des machines (5 décembre 2026, dans la nuit). Douze cartes, une par étape « C » des
// trois îles déjà dans le jeu : « La machine toute nue » 3, « Le python » 5, « Le robot qui sort de l'écran » 4. Les autres
// îles de la mer (le fil, le serveur, les applications, le chemin, l'IA) n'ont pas de carte du primaire : elles restent dans
// la brume. Trois cartes existaient au cran 1 (machines.js) : réécrites, elles remplacent l'ancienne. Le binaire est déjà sur
// « Zéro et un » (robot7) : « Compter avec deux doigts » pose l'addition au lieu de redire la conversion.
// Kit de dessin du primaire (P). Trois refs (Minecraft, Mario Kart, Space Invaders), règle d'OCEAN.md § 5.
const COLLEGE_11 = {};
{
  // Un écran de code : fond sombre, lignes alignées à gauche
  const ecran = (x, y, w, h, lignes) => `<rect class="n" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` + lignes.map(([dx, dy, s]) => P.tg(x + dx, y + dy, s, "W s")).join("");
  // Une table de vérité : un titre, des lignes
  const table = (x, titre, lignes) => T(x, 48, titre, "G") + lignes.map((s, i) => T(x, 84 + 26 * i, s, "s")).join("");
  // Le robot vu de dessus : un pavé bleu, deux roues
  const robot = (x, y, w, h) => P.pave(x, y, w, h, "b", 8) + `<rect class="n" x="${x - 6}" y="${y + h * .3}" width="8" height="${r1(h * .4)}" rx="2"/><rect class="n" x="${x + w - 2}" y="${y + h * .3}" width="8" height="${r1(h * .4)}" rx="2"/>`;

  Object.assign(COLLEGE_11, {
    machine: [
      { t: "Compter avec deux doigts", c: "Poser une addition en binaire", v: "defi",
        f: P.fond() + [["", 50], ["1 0 1 1", 84], ["+ 0 1 1 0", 114], ["1 0 0 0 1", 160]].map(([s, y]) => T(118, y, s, "G")).join("") + T(118, 48, "1   1   1", "s") + `<path class="e" d="M40 130H196"/>` +
          T(260, 84, "11", "s") + T(260, 114, "+ 6", "s") + T(260, 160, "17", "s") + T(60, 48, "retenues", "s") + T(160, 192, "1 + 1 = 10 : je pose 0, je retiens 1", "s"),
        r: "En binaire, on pose une addition comme en base dix, avec une seule règle de plus : 1 + 1 = 10, on pose 0 et on retient 1 ; 1 + 1 + 1 = 11, on pose 1 et on retient 1. 1011 + 0110 = 10001, soit 11 + 6 = 17. Le processeur ne fait rien d'autre, des milliards de fois par seconde, avec des interrupteurs.",
        p: "Pose 1101 + 0111 en binaire, avec les retenues, sans passer par le décimal. Puis vérifie : 13 + 7. Quand c'est juste, essaie 1111 + 0001, et regarde ce que fait la retenue au bout : c'est exactement ce qui plante le niveau 256 de Pac-Man." },
      { t: "Tout est nombre", c: "Lire un octet et savoir que tout se code en nombres", v: "voix",
        f: P.fond() + F.cases(32, 50, 8, 32, 44, (i) => (i === 1 || i === 7 ? "f" : "w")) + [0, 1, 0, 0, 0, 0, 0, 1].map((b, i) => T(48 + i * 32, 80, b, b ? "W" : "")).join("") + [128, 64, 32, 16, 8, 4, 2, 1].map((v, i) => T(48 + i * 32, 36, v, "s")).join("") +
          T(160, 136, "64 + 1 = 65", "G") + T(160, 176, "et 65, c'est la lettre A", "s"),
        r: "Un octet, c'est huit bits, huit interrupteurs : 256 valeurs, de 0 à 255. Une lettre est un numéro (65 pour A, par convention), une couleur trois octets (rouge, vert, bleu), un son une suite de nombres mesurés 44 100 fois par seconde, une image un tableau de pixels. Tout ce que l'écran montre est une traduction de nombres, et une photo en pèse des millions.",
        p: "« Je suis un octet. Huit interrupteurs, 256 humeurs possibles. Ce matin je suis la lettre A. Ce soir je serai un peu de rouge dans une photo de chat. On ne me demande jamais mon avis. »" },
      { t: "Les portes", c: "Connaître les portes ET, OU, NON", v: "histoire", ref: "Minecraft",
        f: P.fond() + table(60, "ET", ["0 0 → 0", "0 1 → 0", "1 1 → 1"]) + table(160, "OU", ["0 0 → 0", "0 1 → 1", "1 1 → 1"]) + table(260, "NON", ["0 → 1", "1 → 0"]) + T(160, 188, "trois portes, et tout l'ordinateur", "s"),
        r: "Une porte logique prend un ou deux bits et en rend un. ET donne 1 seulement si les deux entrées sont à 1 ; OU donne 1 dès qu'une entrée est à 1 ; NON renverse. Avec ces trois-là, on fabrique tout : une addition, une mémoire, un processeur entier. En circuit, ET c'est deux interrupteurs en série, OU deux en parallèle.",
        p: "En 1937, Claude Shannon, 21 ans, montre dans son mémoire d'étudiant que des relais électriques peuvent faire les calculs de la logique de Boole : vrai et faux deviennent fermé et ouvert. Toute l'informatique en sort. Dans Minecraft, une torche de redstone est une porte NON, et des joueurs en ont fait des calculatrices. Shannon aurait adoré." },
    ],
    python: [
      { t: "La boîte à étiquette", c: "Comprendre ce qu'est une variable", v: "voix",
        f: P.fond() + P.pave(40, 70, 90, 70, "o", 6) + T(85, 60, "vitesse", "s") + T(85, 116, "20", "G") + F.fl(140, 105, 180, 105, true) + T(160, 90, "+ 5", "s") + P.pave(190, 70, 90, 70, "o", 6) + T(235, 60, "vitesse", "s") + T(235, 116, "25", "G") +
          T(160, 170, "vitesse = vitesse + 5", "s") + T(160, 192, "le = range, il ne compare pas", "s"),
        r: "Une variable est une boîte avec une étiquette : vitesse = 20 range 20 dans la boîte vitesse. Plus tard, vitesse = vitesse + 5 lit la boîte, ajoute 5 et remet le résultat : le signe = n'est pas une égalité, c'est un rangement. Une boîte garde une seule valeur, la dernière rangée. Son nom doit dire ce qu'elle contient : v ne dit rien, vitesse dit tout.",
        p: "« Je suis la variable score. Hier je valais 0, à midi 12, et ce soir 12 encore : on m'a réaffectée à moi-même, je n'ai rien senti. Un jour, quelqu'un a écrit score = \"douze\". Je suis devenue un mot. Python n'a rien dit, et le programme a planté trois lignes plus loin. »" },
      { t: "Si… sinon", c: "Écrire une condition", v: "question", ref: "Mario Kart",
        f: P.fond() + `<path class="w" d="M160 36L250 80L160 124L70 80Z"/>` + T(160, 74, "vitesse", "s") + T(160, 94, "> 50 ?", "s") + F.fl(70, 80, 76, 148, true) + F.fl(250, 80, 244, 148, true) + T(46, 120, "oui", "s") + T(274, 120, "non", "s") +
          P.pave(26, 150, 100, 36, "f", 6) + T(76, 174, "freiner", "s W") + P.pave(194, 150, 100, 36, "g", 6) + T(244, 174, "accélérer", "s"),
        r: "Un programme choisit avec si : « si la vitesse dépasse 50, alors freiner, sinon accélérer ». La condition est une question dont la réponse est vrai ou faux : vitesse > 50, nom == \"Léo\", pile vide. On enchaîne avec sinon si. Seule la branche dont la condition est vraie s'exécute ; les autres sont ignorées, pas effacées.",
        p: "Dans Mario Kart, le jeu regarde ta place avant de te donner un objet : si tu es dernier, un éclair ou une étoile ; sinon, si tu es au milieu, un champignon ; sinon, une banane. Et la carapace bleue, qui ne vise que le premier, de quel côté du si est-elle écrite ?" },
      { t: "Recommencer", c: "Écrire une boucle", v: "histoire", ref: "Space Invaders",
        f: P.fond() + ecran(16, 24, 184, 120, [[14, 34, "for i in range(3):"], [42, 66, "avance(10)"], [42, 98, "tourne(120)"]]) + `<path class="a" d="M214 140L300 140L257 66Z"/>` + T(160, 178, "trois fois le même bloc", "s"),
        r: "Une boucle répète un bloc d'instructions. « pour i de 1 à 10 » le fait un nombre de fois connu ; « tant que la pile n'est pas vide » le fait jusqu'à ce qu'une condition devienne fausse. Le bloc répété est décalé vers la droite : c'est l'indentation, et en Python elle fait partie de la grammaire. Si la condition reste vraie, la boucle ne s'arrête jamais.",
        p: "Space Invaders, 1978 : le programme redessine chaque envahisseur à chaque tour de boucle, et le processeur peine quand ils sont cinquante-cinq. Moins il en reste, plus la boucle tourne vite, plus ils accélèrent. Le créateur a trouvé ça terrifiant et l'a gardé : un défaut de boucle devenu la règle du jeu." },
      { t: "La recette qu'on nomme", c: "Définir et appeler une fonction", v: "annonce",
        f: P.fond() + ecran(16, 20, 288, 90, [[14, 32, "def aire_disque(r):"], [42, 64, "return 3.14 * r * r"]]) + T(160, 142, "aire_disque(2) → 12,56", "s") + T(160, 166, "aire_disque(10) → 314", "s") + T(160, 192, "écrite une fois, appelée mille fois", "s"),
        r: "Une fonction est un bloc d'instructions auquel on donne un nom et des entrées : def aire_disque(r), puis return 3.14 * r * r. On l'écrit une fois, on l'appelle autant de fois qu'on veut, avec des valeurs différentes : aire_disque(2), aire_disque(10). Ce qu'elle rend s'appelle le retour. Un bon programme est une pile de petites fonctions qui portent bien leur nom.",
        p: "Petite annonce. Fonction aire_disque(r), définie une fois au début du programme, cherche rayons de toutes tailles à transformer en aires. Déjà appelée quatre mille fois dans le programme, jamais recopiée. Accepte les décimaux. Refuse les mots, avec un message." },
      { t: "Le message d'erreur est un ami", c: "Lire un message d'erreur", v: "pince",
        f: P.fond() + `<rect class="n" x="16" y="18" width="288" height="150" rx="8"/>` + T(160, 56, "vitesse = 20", "W s") + T(160, 82, "print(vitese)", "W s") + T(160, 122, "NameError", "W G") + T(160, 150, "name 'vitese' is not defined", "W s") + T(160, 190, "ligne 2 : une lettre oubliée", "s"),
        r: "Un message d'erreur donne trois choses : la ligne, le type d'erreur, et ce que Python n'a pas compris. Ici, ligne 2, NameError : un nom inconnu, « vitese », avec une lettre en moins. On lit le message de bas en haut, on va à la ligne indiquée, on corrige, on relance. Les erreurs les plus fréquentes : un nom mal écrit, une parenthèse oubliée, un texte additionné à un nombre.",
        p: "Aucun professeur ne corrige aussi vite, ni avec aussi peu de tact. Mais il ne se trompe jamais sur la ligne, et il ne se lasse pas : tu peux lui rendre la même faute cent fois." },
    ],
    mbot: [
      { t: "Un carré, puis une étoile", c: "Programmer une figure fermée", v: "defi",
        f: P.fond() + `<path class="a" d="M36 44H126V134H36Z"/><path class="a" d="${trace([0, 1, 2, 3, 4, 5].map((i) => { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; return [232 + 58 * Math.cos(a), 94 + 58 * Math.sin(a)]; }))}"/>` + T(81, 172, "4 virages de 90°", "s") + T(236, 172, "5 virages de 144°", "s"),
        r: "Pour revenir à son point de départ dans le même sens, un robot doit avoir tourné d'un nombre entier de tours. Carré : 4 virages de 90°, un tour. Étoile à cinq branches : 5 virages de 144°, deux tours. En programme, c'est une boucle : répéter 5 fois (avancer, tourner de 144°). Sur un vrai robot, chaque virage se règle en durée de moteur : trop court ou trop long, et l'étoile ne se ferme pas.",
        p: "Fais le robot. Avance de trois pas, tourne de 144°, et recommence cinq fois. Si tu retrouves ta place, face au même mur, ton programme est juste. Sinon, c'est le parquet qui a tort." },
      { t: "Voir l'obstacle", c: "Mesurer une distance avec un capteur à ultrasons", v: "voix",
        f: P.fond() + robot(34, 90, 66, 50) + F.ronds([[100, 104], [100, 126]], 7, "w") + F.onde(114, 115, 236, 115, 8, 8, "#2b78c5") + `<rect class="g" x="250" y="60" width="26" height="110"/>` + T(263, 190, "mur", "s") +
          T(176, 90, "40 000 Hz", "s") + T(176, 150, "aller-retour", "s") + T(176, 170, "à 340 m/s, ÷ 2", "s"),
        r: "Le capteur envoie un petit cri trop aigu pour l'oreille, 40 000 vibrations par seconde, et chronomètre l'écho. Le son va à 340 m/s : un écho qui revient au bout de 6 millièmes de seconde a fait 2 m aller-retour, le mur est à 1 m. Le robot mesure ainsi de quelques centimètres à quelques mètres, plusieurs fois par seconde. Un mur en biais ou un coussin mou renvoient mal l'écho : il voit alors du vide.",
        p: "« Je suis le capteur à ultrasons, les deux yeux ronds du robot. Je crie, j'écoute, je divise par deux. Le chat m'entend, pas toi. Hier on m'a présenté un rideau : j'ai crié, rien n'est revenu, j'ai dit « la voie est libre ». Le robot est dans le rideau. »" },
      { t: "Suivre la ligne", c: "Suivre une ligne avec un capteur et des conditions", v: "absurde",
        f: P.fond() + `<path class="e" style="stroke-width:10" d="M20 170L300 30"/>` + robot(128, 64, 64, 56) + F.ronds([[144, 108]], 7, "n") + F.ronds([[176, 108]], 7, "w") + T(70, 40, "noir à gauche :", "s") + T(70, 60, "tourner à gauche", "s") + T(246, 178, "sinon : tout droit", "s"),
        r: "Sous le robot, des capteurs regardent le sol : clair ou sombre. Le programme tourne en boucle : si le capteur gauche voit la ligne noire, tourner à gauche ; si c'est le droit, tourner à droite ; sinon, tout droit. Le robot zigzague le long de la ligne : il ne la suit pas, il la perd et la retrouve des dizaines de fois par seconde.",
        p: "Un robot suiveur de ligne lâché dans un parking vide tourne en rond jusqu'à la panne de pile : il cherche une ligne. Posé sur une page de livre, il suit le texte, lettre après lettre, et s'arrête au point. Il ne sait pas lire, il obéit à ses deux conditions. Ne lui montre jamais une feuille de maths." },
      { t: "Le robot ment un peu", c: "Étalonner un robot et tenir compte des erreurs", v: "pique",
        f: P.fond() + `<path class="d" d="M60 50H150V140H60Z"/><path class="a" d="M60 140L152 138L156 50L66 46L58 122"/>` + T(105, 170, "prévu, réel", "s") + T(240, 70, "« avance de 50 »", "s") + T(240, 96, "47, 52, 49…", "s") + T(240, 126, "moyenne 49", "s") + T(240, 152, "× 1,02", "s"),
        r: "Le programme dit « avance de 50 cm » ; le robot avance de 47, puis de 52 : les roues patinent, la pile faiblit, le parquet n'est pas la moquette. On ne corrige pas en espérant, on mesure : dix essais, une moyenne, un coefficient. C'est l'étalonnage. Une mesure sans sa marge d'erreur ne vaut rien, et un virage de 90° qui fait 88° décale tout le carré.",
        p: "Sur l'écran, le robot virtuel a fait un carré parfait du premier coup, et il en est très fier. Sur le parquet, le vrai a fini sa figure à vingt centimètres du départ, tourné vers l'armoire. C'est le vrai qui a raison : il a rencontré le monde." },
    ],
  });
}

rangerAuCollege(COLLEGE_11);
