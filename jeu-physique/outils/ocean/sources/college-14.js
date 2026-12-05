// Les cartes du collège, lot 14 : les sept îles de la mer des machines qui n'ont pas de carte du primaire (6 décembre 2026).
// Dix-huit cartes, une par étape « C » : « La cuisine du restaurant » 3, « La vitrine » 3, « Le grand classeur » 2, « Le carnet
// de clients » 2, « La colonne vertébrale » 2, « Le plus court chemin » 2, « Le perroquet savant » 4. Comme les six îles de la
// mer d'école (college-13.js), elles entrent sur la carte avec ce lot, toutes leurs étapes en construction. Une carte existait
// au cran 1 (machines.js, « Les numéros qui répondent ») : réécrite, elle remplace l'ancienne. Trois refs (Pokémon, Animal
// Crossing, Qui est-ce ?), règle d'OCEAN.md § 5.
const COLLEGE_14 = {};
{
  // Un écran de code : fond sombre, lignes alignées à gauche
  const ecran = (x, y, w, h, lignes) => `<rect class="n" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` + lignes.map(([dx, dy, s]) => P.tg(x + dx, y + dy, s, "W s")).join("");
  // Un tableau : des lignes de cases, la première en couleur
  const tableau = (x, y, cols, lignes, w, h) => lignes.map((ligne, j) => ligne.map((s, i) => boite(x + i * w, y + j * h, w - 4, h - 4, j === 0 ? "f" : "w", s, j === 0 ? "W s" : "s")).join("")).join("");
  // Une tête de visage, pour Qui est-ce ?
  const visage = (cx, cy, cls = "w") => P.boule(cx, cy, 12, cls) + F.ronds([[cx - 4, cy - 3], [cx + 4, cy - 3]], 1.5, "n");

  Object.assign(COLLEGE_14, {
    serveur: [
      { t: "L'ordinateur sans écran", c: "Savoir ce qu'est un serveur", v: "voix",
        f: P.fond() + P.pave(40, 40, 110, 130, "g", 6) + [60, 84, 108, 132].map((y) => `<rect class="n" x="52" y="${y}" width="86" height="12" rx="3"/>` + F.ronds([[130, y + 6]], 2.5, "o")).join("") + F.fl(236, 100, 166, 100, true) + F.fl(166, 124, 236, 124) +
          T(262, 60, "ta machine", "s") + T(200, 92, "demande", "s") + T(200, 146, "réponse", "s") + T(95, 192, "sans écran, sans clavier", "s"),
        r: "Un serveur est un ordinateur comme un autre, sans écran ni clavier, allumé jour et nuit dans une salle climatisée, qui attend qu'on lui demande quelque chose : une page, une photo, un score. Il répond à des milliers de machines à la fois. Chaque site, chaque jeu en ligne tourne sur un ou plusieurs serveurs, souvent à des centaines de kilomètres.",
        p: "« Je suis un serveur. Je n'ai pas d'écran, personne ne me regarde, et je sers trois mille personnes par seconde sans lever la tête. Quand je tombe, on me réveille à deux heures du matin, et le journal parle de panne. Quand je tiens, personne ne parle de moi. Je préfère. »" },
      { t: "La commande et le plat", c: "Comprendre une requête et une réponse", v: "question",
        f: P.fond() + boite(20, 60, 100, 44, "w", "navigateur") + boite(200, 60, 100, 44, "g", "serveur") + F.fl(124, 72, 196, 72, true) + F.fl(196, 92, 124, 92) + T(160, 42, "GET /recette/crepes", "s") + T(160, 122, "200 + la page", "s") +
          T(160, 160, "une commande, un plat", "s") + T(160, 184, "et jamais de conversation", "s"),
        r: "Quand tu ouvres une page, ton navigateur envoie une commande au serveur, la requête : « donne-moi /recette/crepes ». Le serveur répond un numéro et le plat : la page, une image, des données. C'est le protocole HTTP ; le S de HTTPS dit que la commande est chiffrée. Une page de journal, c'est cent commandes, une par image.",
        p: "Le serveur ne se souvient de rien entre deux commandes : chaque requête arrive comme la première. Alors comment le site sait-il que c'est toi, de page en page, et que ton panier est encore plein ? Cherche ce que ton navigateur rajoute à chaque commande sans te le dire." },
      { t: "Les numéros qui répondent", c: "Lire la réponse d'un serveur", v: "pique",
        f: P.fond() + boite(22, 46, 84, 64, "f", "200", "W G") + boite(118, 46, 84, 64, "o", "404", "G") + boite(214, 46, 84, 64, "n", "500", "W G") + T(64, 140, "voilà", "s") + T(160, 140, "introuvable", "s") + T(256, 140, "en panne", "s") + T(160, 182, "trois chiffres avant chaque page", "s"),
        r: "À chaque demande, un serveur répond d'abord par un nombre. 200 : voici la page. 301 : elle a déménagé, va voir là-bas. 404 : cette adresse n'existe pas. 500 : le serveur a eu un problème. Le premier chiffre suffit : 2 tout va bien, 3 ailleurs, 4 erreur du visiteur, 5 erreur du serveur. Les journaux du serveur gardent chaque numéro, et on y lit les pannes.",
        p: "404 : tu t'es trompé d'adresse. 500 : c'est lui qui s'est trompé, et il l'avoue par écrit, à tout le monde, tout de suite. Peu de gens en font autant." },
    ],
    site: [
      { t: "La page est un texte", c: "Lire le HTML d'une page", v: "defi",
        f: P.fond() + ecran(16, 20, 288, 110, [[14, 30, "&lt;h1&gt;Crêpes&lt;/h1&gt;"], [14, 60, "&lt;p&gt;250 g de farine,"], [14, 90, "3 œufs, du lait&lt;/p&gt;"]]) + T(160, 160, "des balises autour des mots", "s") + T(160, 184, "le navigateur les lit, et dessine", "s"),
        r: "Une page web est un texte, écrit en HTML : des mots, et autour, des balises entre crochets qui disent ce qu'ils sont. Un titre entre h1, un paragraphe entre p, une image avec img, un lien avec a. Le navigateur lit ce texte et dessine la page. Tout site, même le plus beau, n'est que ça : un texte que tout le monde peut lire.",
        p: "Sur un ordinateur, ouvre n'importe quel site et appuie sur F12 : le capot s'ouvre, le HTML est là. Trouve le titre, double-clique dessus, écris ton prénom. La page change sous tes yeux. C'est sans danger : seule ta copie a changé, et elle redevient elle-même quand tu recharges." },
      { t: "Le lien", c: "Comprendre ce qu'est un lien hypertexte", v: "histoire",
        f: P.fond() + boite(20, 36, 120, 74, "w", "") + boite(180, 36, 120, 74, "w", "une autre") + T(80, 62, "une page", "s") + T(80, 92, "ici", "s") + `<path class="t" d="M66 98H94"/><path class="a" d="M94 100Q160 170 240 114"/>` + F.ronds([[240, 114]], 5, "h") + T(160, 150, "un mot souligné, une adresse derrière", "s") + T(160, 178, "on clique, l'autre page arrive", "s"),
        r: "Un lien, c'est un mot ou une image qui porte une adresse : on clique, le navigateur demande cette page au serveur. Le Web n'est que ça, des milliards de pages qui se renvoient les unes aux autres par des liens. L'adresse d'une page, l'URL, dit le protocole, le serveur et le chemin : https://fr.wikipedia.org/wiki/Crêpe.",
        p: "En 1989, Tim Berners-Lee, au CERN, propose de relier les documents du laboratoire par des liens cliquables ; son chef écrit en marge « vague, mais prometteur ». La première page du Web, en 1991, expliquait ce qu'est le Web. Elle est toujours en ligne, et elle n'a pas changé." },
      { t: "L'habillage", c: "Savoir ce que fait le CSS", v: "absurde",
        f: P.fond() + boite(20, 40, 120, 120, "w", "") + T(80, 76, "Crêpes", "s") + T(80, 100, "250 g de farine", "s") + T(80, 124, "3 œufs", "s") + boite(180, 40, 120, 120, "o", "") + T(240, 80, "Crêpes", "G") + T(240, 112, "250 g de farine", "s") + T(240, 136, "3 œufs", "s") +
          T(80, 184, "sans CSS", "s") + T(240, 184, "avec CSS", "s"),
        r: "Le HTML dit ce qu'il y a ; le CSS dit à quoi ça ressemble : la couleur du fond, la taille du titre, la place des colonnes, ce qui change quand l'écran est étroit. Une règle CSS, c'est un sélecteur et des propriétés : h1 { color: red }. Un seul fichier CSS habille des milliers de pages ; on le change, et tout le site change.",
        p: "Un site sans CSS, c'est du texte noir sur fond blanc, les titres en gros, les liens en bleu souligné : le Web de 1993. Mets tout en jaune sur jaune, en Comic Sans, à l'envers : la page est toujours là, parfaitement lisible pour la machine. Seuls les humains ont quitté le site." },
    ],
    donnees: [
      { t: "Le tableau", c: "Lire une table de données", v: "annonce",
        f: P.fond() + tableau(20, 26, 3, [["numéro", "nom", "prix"], ["1", "farine", "1,20"], ["2", "œufs", "2,90"], ["3", "lait", "0,95"]], 94, 30) + T(160, 168, "une ligne par chose,", "s") + T(160, 190, "une colonne par question", "s"),
        r: "Une base de données range des faits dans des tableaux : une ligne par chose (un produit, un élève, une facture), une colonne par question (le nom, le prix, la date). Chaque colonne a un type, nombre, texte ou date, et le tableau refuse ce qui n'est pas du bon type. Une boutique en a des dizaines, reliés entre eux, et ils tiennent des millions de lignes.",
        p: "Petite annonce. Tableau des produits, trois colonnes bien typées, cherche lignes sérieuses : un numéro, un nom, un prix en nombre. Refuse les prix écrits « environ deux euros » et les dates en « lundi dernier ». Capacité : des millions de lignes, pas une faute de frappe tolérée." },
      { t: "Le numéro unique", c: "Comprendre la clé primaire", v: "pince", ref: "Pokémon",
        f: P.fond() + tableau(20, 30, 3, [["n°", "nom", "type"], ["25", "Pikachu", "électrik"], ["25", "Pikachu", "électrik"], ["26", "Raichu", "électrik"]], 94, 34) + `<path style="stroke:#d1495b;stroke-width:4" d="M24 106L300 106"/>` + T(160, 190, "un numéro, une ligne, jamais deux", "s"),
        r: "Deux clients peuvent s'appeler Martin : pour les distinguer, chaque ligne reçoit un numéro qui n'appartient qu'à elle, la clé primaire. C'est par ce numéro que les autres tableaux la désignent : la facture 418 dit « client 1024 », pas « Martin ». Un numéro n'est jamais réutilisé, même quand la ligne est supprimée.",
        p: "Pikachu est le numéro 25 du Pokédex, depuis 1996 et pour toujours : on peut changer son nom, pas son numéro. Le jour où une base de données laisse entrer deux numéros 25, personne ne sait plus qui a été attrapé. Un informaticien le voit tout de suite : les deux lignes ont la même tête." },
    ],
    crm: [
      { t: "Le carnet d'adresses", c: "Tenir un carnet de contacts propre", v: "absurde",
        f: P.fond() + tableau(20, 30, 2, [["nom", "téléphone"], ["Martin Léa", "06 12…"], ["Lea MARTIN", "06 12…"], ["martin lea", "0612…"]], 140, 34) + T(160, 190, "une personne, trois fiches", "s"),
        r: "Le carnet de clients, c'est un tableau de personnes et de sociétés : nom, téléphone, courriel, adresse, et qui travaille où. Sa valeur tient à une règle : une personne, une fiche, à jour. Les doublons sont l'ennemi : Léa Martin écrite trois fois recevra trois fois la même lettre, et aucune des trois fiches ne dira tout.",
        p: "Un restaurant a noté sa meilleure cliente dans trois carnets différents : Léa Martin, MARTIN Léa, et « la dame du mardi ». Elle a reçu trois cartes de vœux, une invitation pour une inconnue, et le menu de Noël avec le prénom de son chien. Elle vient toujours le mardi. Par pitié." },
      { t: "Qui a dit quoi", c: "Garder l'historique des échanges", v: "voix",
        f: P.fond() + boite(20, 30, 280, 36, "f", "Léa Martin", "W") + [["3 mars", "appel : veut 40 couverts"], ["5 mars", "devis envoyé"], ["9 mars", "devis accepté"]].map(([d, s], i) => P.tg(30, 98 + i * 30, d, "s") + P.tg(110, 98 + i * 30, s, "s")).join("") + T(160, 190, "tout ce qu'on s'est dit, daté", "s"),
        r: "Sous chaque fiche, l'historique : chaque appel, chaque courriel, chaque rendez-vous, daté, avec qui a parlé et ce qui a été dit ou promis. Celui qui reprend le dossier sait tout en une minute. Sans historique, chaque client raconte son histoire à chaque personne, et les promesses se perdent avec celui qui les a faites.",
        p: "« Je suis la fiche de Léa Martin. Le 3 mars elle a appelé pour quarante couverts, le 5 on lui a envoyé un devis, le 9 elle a dit oui. Le serveur qui lui a promis une table près de la fenêtre a changé de métier. Moi, je m'en souviens. Elle aura sa fenêtre. »" },
    ],
    erp: [
      { t: "Le chemin d'une commande", c: "Suivre une commande du devis à l'encaissement", v: "pince", ref: "Animal Crossing",
        f: P.fond() + boite(40, 46, 100, 40, "w", "devis") + F.fl(144, 66, 176, 66, true) + boite(180, 46, 100, 40, "w", "commande") + boite(40, 110, 100, 40, "w", "livraison") + F.fl(144, 130, 176, 130, true) + boite(180, 110, 100, 40, "o", "facture") +
          T(160, 30, "un seul dossier, quatre papiers", "s") + T(160, 174, "puis l'encaissement,", "s") + T(160, 194, "et rien n'est recopié", "s"),
        r: "Une vente, c'est une suite de papiers : le devis qu'on propose, la commande quand le client dit oui, le bon de livraison quand ça part, la facture qu'il doit payer, l'encaissement quand il a payé. Le logiciel de gestion les enchaîne sans rien recopier : la facture naît de la commande, qui naît du devis. Chaque papier a son numéro, et on retrouve tout.",
        p: "Chez Tom Nook, le devis c'est la maison, la livraison le lendemain, la facture 98 000 clochettes, et tu paies quand tu veux, sans intérêts, sans relance. C'est la seule entreprise au monde qui tourne comme ça. Dans la vraie vie, la relance part à trente jours, et c'est le logiciel qui compte." },
      { t: "Le stock", c: "Tenir un stock : entrées, sorties, inventaire", v: "chiffre",
        f: P.fond() + boite(100, 60, 120, 80, "g", "") + T(160, 92, "farine", "s") + T(160, 122, "12 sacs", "G") + F.fl(20, 100, 96, 100) + T(56, 84, "+ 20 reçus", "s") + F.fl(224, 100, 300, 100) + T(262, 84, "− 8 vendus", "s") + T(160, 184, "stock = entrées − sorties", "s"),
        r: "Le stock, c'est ce qu'il y a dans la réserve, et il se calcule : ce qui est entré moins ce qui est sorti. Le logiciel le tient à jour à chaque livraison et à chaque vente, et prévient quand il reste trop peu. L'inventaire, c'est le jour où l'on compte pour de vrai : l'écart entre le compte et le calcul dit ce qui a été cassé, perdu, ou mal saisi.",
        p: "Un supermarché suit trente mille références et refait son inventaire une fois par an : une nuit entière, cent personnes, et l'écart avec le calcul fait près de 1 % du chiffre. Dans un restaurant, le compte des fûts de bière ne tombe jamais juste non plus, et chacun sait pourquoi." },
    ],
    chemin: [
      { t: "Chercher dans le désordre", c: "Chercher un par un, et compter les essais", v: "voix",
        f: P.fond() + [31, 7, 58, 12, 83, 44, 19, 66].map((n, i) => boite(20 + i * 36, 70, 32, 40, i === 5 ? "o" : "w", String(n), "s")).join("") + [0, 1, 2, 3, 4, 5].map((i) => T(36 + i * 36, 134, String(i + 1), "s")).join("") + T(160, 188, "le 44 ? six essais, un par un", "s"),
        r: "Pour trouver un nom dans une liste en désordre, il n'y a qu'une méthode : regarder les cases une par une, du début à la fin. En moyenne, on en regarde la moitié ; au pire, toutes. Mille noms, cinq cents essais. Un algorithme, c'est cette méthode écrite assez clairement pour qu'une machine la suive, et on le juge au nombre d'essais.",
        p: "« Je suis une liste de mille noms, en désordre. Cherche Léa : elle est quelque part. Non, pas là. Pas là non plus. Tu en es à quatre cents, tu as l'air fatigué. Si tu m'avais rangée par ordre alphabétique hier soir, on aurait fini en dix. Mais tu n'avais pas le temps. »" },
      { t: "Couper en deux", c: "Chercher par dichotomie dans une liste rangée", v: "defi", ref: "Qui est-ce ?",
        f: P.fond() + [[46, 60], [82, 60], [118, 60], [154, 60], [190, 60], [226, 60], [262, 60], [298, 60], [46, 100], [82, 100], [118, 100], [154, 100], [190, 100], [226, 100], [262, 100], [298, 100]].map(([x, y], i) => visage(x - 14, y, i < 8 ? "g" : "w")).join("") +
          `<path class="d" d="M20 80H300"/>` + T(160, 140, "« porte-t-il des lunettes ? »", "s") + T(160, 164, "la moitié tombe à chaque question", "s") + T(160, 188, "16 visages, 4 questions", "s"),
        r: "Dans une liste rangée, on ne cherche pas un par un : on regarde le milieu, on sait de quel côté est la réponse, on jette l'autre moitié, et on recommence. Mille noms, dix essais ; un million, vingt. C'est la dichotomie, et c'est pour ça qu'on range : chercher dans l'ordre coûte le nombre de fois qu'on peut couper en deux.",
        p: "Joue à Qui est-ce ? avec une règle de plus : chaque question doit éliminer la moitié des visages restants, ni plus ni moins. Vingt-quatre visages : combien de questions au pire ? Puis essaie « est-ce Paul ? » à chaque tour, et compte. Le jeu est gagné par celui qui coupe en deux, pas par celui qui devine." },
    ],
    ia: [
      { t: "Apprendre par l'exemple", c: "Comprendre qu'une IA apprend sur des exemples", v: "question",
        f: P.fond() + [["chat", 30], ["chat", 90], ["chien", 150], ["chat", 210]].map(([s, x]) => boite(x, 40, 54, 54, s === "chat" ? "o" : "b", s, "s")).join("") + F.fl(160, 108, 160, 134) + boite(100, 138, 120, 40, "g", "modèle") + T(160, 196, "mille exemples, puis elle devine", "s"),
        r: "Une IA n'a pas de règle écrite pour reconnaître un chat : on lui montre des milliers de photos étiquetées « chat » ou « chien », elle règle ses millions de boutons internes jusqu'à se tromper le moins possible, et elle devine ensuite sur des photos jamais vues. C'est l'entraînement. Les exemples sont tout : ce qui n'y est pas, elle ne le sait pas.",
        p: "Tu entraînes une IA avec mille photos de chats, toutes prises sur un canapé, et mille photos de chiens, toutes dans un jardin. Elle réussit à 100 %. Puis tu lui montres un chien sur un canapé. Que répond-elle, et qu'a-t-elle vraiment appris à reconnaître ?" },
      { t: "Le plus proche voisin", c: "Classer une chose par ressemblance", v: "absurde",
        f: P.fond() + F.ronds([[60, 60], [80, 90], [50, 110], [96, 56]], 8, "o") + F.ronds([[240, 70], [262, 110], [224, 124], [270, 60]], 8, "b") + P.boule(150, 100, 10, "w") + `<path class="d" d="M150 100L80 90M150 100L240 70"/>` + T(70, 150, "chats", "s") + T(250, 150, "chiens", "s") +
          T(150, 80, "?", "G") + T(160, 188, "le plus proche l'emporte", "s"),
        r: "La méthode la plus simple pour classer : mesurer la ressemblance avec chaque exemple connu, et donner à l'inconnu l'étiquette de son plus proche voisin, ou des cinq plus proches. Pas de règle, pas d'explication : « tu ressembles à ceux-là ». Ça marche étonnamment bien, à condition d'avoir choisi ce qu'on mesure : la taille, la couleur, la forme des oreilles.",
        p: "Une IA à plus proche voisin classe une tomate dans les fruits, parce qu'elle est ronde et rouge comme la pomme vue hier. Puis elle met la pomme verte dans les légumes, à côté du poivron. Puis le ballon de basket chez les oranges. Elle n'a jamais tort : elle ressemble." },
      { t: "Elle se trompe avec aplomb", c: "Vérifier ce qu'une IA affirme", v: "pince",
        f: P.fond() + ecran(16, 24, 288, 100, [[14, 32, "Le pont de Tancarville"], [14, 60, "a été inauguré en 1962"], [14, 88, "par Charles de Gaulle."]]) + T(160, 150, "faux : 1959, sans lui", "s") + T(160, 178, "écrit avec le même ton que le vrai", "s"),
        r: "Une IA qui écrit calcule le mot le plus probable après les précédents. Elle ne vérifie rien : quand elle ne sait pas, elle fabrique une date, un nom, une référence, avec le même ton assuré que quand elle sait. On dit qu'elle hallucine. Elle hérite aussi des travers de ses exemples. Toute réponse qui compte se vérifie ailleurs.",
        p: "Demande-lui la date d'un pont, elle en donne une au jour près, avec le nom du ministre. Demande-lui sa source, elle en invente une, avec le numéro de page. Demande-lui si elle est sûre, elle s'excuse et en donne une autre. Aucun élève n'a jamais eu autant d'aplomb." },
      { t: "Bien demander", c: "Écrire une consigne claire, relire, recouper", v: "annonce",
        f: P.fond() + ecran(16, 20, 288, 80, [[14, 30, "Explique la photosynthèse"], [14, 58, "à un enfant de 10 ans, en 5 lignes."]]) + [["qui", 60], ["quoi", 130], ["pour qui", 200], ["combien", 270]].map(([s, x]) => T(x, 134, s, "s")).join("") + T(160, 166, "puis relire, puis vérifier", "s") + T(160, 190, "l'IA n'est pas une source", "s"),
        r: "Une IA répond à ce qu'on lui écrit, pas à ce qu'on pense : une consigne claire dit quoi, pour qui, sous quelle forme, en combien, et donne les faits dont il faut partir. On relit la réponse comme un devoir d'élève : ce qui est vrai, ce qui manque, ce qui est inventé. Et ce qui compte se recoupe avec une source qui, elle, répond de ce qu'elle dit.",
        p: "Petite annonce. Intelligence artificielle, très cultivée, jamais fatiguée, cherche consigne précise avec contexte, longueur et public. Répond à tout, même à ce qu'elle ignore. Demande un relecteur sérieux, de préférence quelqu'un qui connaît déjà la réponse." },
    ],
  });
}

rangerAuCollege(COLLEGE_14);
