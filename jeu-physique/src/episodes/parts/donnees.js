/*
  ÎLE « LES PARTS DU GÂTEAU », ÉTAPES 1 À 5 — LES TEXTES ET LES NOMBRES
  =====================================================================
  Les cinq étapes de l'école primaire de l'île des fractions. Scénario : LIGNE-PARTS.md,
  à la racine du dépôt. Ce fichier range ce que les écrans disent et demandent : les
  accroches, les paris, les relectures des paris, les défis. Les écrans, eux, dessinent.

  LE MOULE, le même pour les cinq étapes :
    1. une question de tous les jours, et un PARI à trois réponses ;
    2. le joueur MANIPULE, et la réponse se voit ;
    3. « À TOI » : trois défis. Le troisième est un piège ;
    4. LA TROUVAILLE : la règle, dite avec ses mots. C'est celle de la carte ;
    5. LA CARTE gagnée, celle de l'océan.
  Un pari perdu ne coûte rien. Un défi raté se rejoue tout de suite. Ni chronomètre, ni
  score.

  AUCUNE BONNE RÉPONSE N'EST ÉCRITE À LA MAIN quand elle se calcule : les calculs sont dans
  src/lib/parts.js, et donnees.test.js vérifie que les textes d'ici disent la même chose.
*/
import { fraction, ecrire, sontEgales, partager } from "../../lib/parts.js";

// ---- Les accroches -------------------------------------------------------------------
// La question de chaque étape, phrase par phrase. Elle sert deux fois : au début de
// l'étape, et sur la porte de l'étape d'avant.
export const ACCROCHES = {
  parts1: [
    "Un gâteau au chocolat, six invités, un couteau.",
    "« Coupe pour que personne ne soit jaloux. »"
  ],
  parts2: [
    "Deux pizzas pareilles. L'une est coupée en 4, l'autre en 8.",
    "Tu manges 2 parts de la première. Ta voisine mange 4 parts de la seconde.",
    "Qui a le plus mangé ?"
  ],
  parts3: [
    "Une tarte aux pommes. Tu as très faim.",
    "Tu choisis un tiers ou un quart ?"
  ],
  parts4: [
    "La croûte de la pizza se déroule et devient une bande, de 0 à 1. Un quart de pizza, c'est un quart de croûte.",
    "Où habite 3/4 sur cette bande ?"
  ],
  parts5: [
    "La cour de récréation. Vingt-quatre élèves. Les trois quarts veulent jouer au ballon.",
    "Combien de dossards faut-il ?"
  ]
};

// ---- Les mots de la trouvaille -------------------------------------------------------
// Sous la règle de la carte, deux ou trois idées à garder, chacune avec son petit titre.
export const MOTS = {
  parts1: [
    { mot: "Le nombre du bas", texte: "Il dit en combien de parts égales on a coupé. On l'appelle le dénominateur." },
    { mot: "Le nombre du haut", texte: "Il dit combien de parts on prend. On l'appelle le numérateur." },
    { mot: "Des parts égales", texte: "Sans parts égales, pas de fraction : quatre morceaux inégaux ne font pas quatre quarts." }
  ],
  parts2: [
    { mot: "Des fractions égales", texte: "1/2, 2/4 et 4/8 : trois écritures, une seule quantité." },
    { mot: "Recouper", texte: "Recouper chaque part en deux double le nombre du bas, et aussi le nombre du haut." }
  ],
  parts3: [
    { mot: "Le même nombre en haut", texte: "Entre 1/3 et 1/4, la plus grosse part est celle qui a le plus petit nombre en bas : on a coupé en moins de parts." },
    { mot: "Le même nombre en bas", texte: "Entre 2/6 et 5/6, les parts ont la même taille : la plus grosse fraction est celle qui en prend le plus." },
    { mot: "En cas de doute", texte: "Recoupe pour avoir les mêmes parts : 1/2 vaut 4/8, donc 1/2 est plus grand que 3/8." }
  ],
  parts4: [
    { mot: "Une fraction est un nombre", texte: "Comme 0 et 1, elle a sa place sur la droite. 3/4 habite entre 0 et 1, plus près de 1." },
    { mot: "Deux noms, une seule place", texte: "1/2 et 2/4 habitent au même endroit : ce sont deux écritures du même nombre." },
    { mot: "Toujours de la place", texte: "Entre 0 et la plus petite fraction que tu trouves, il y en a encore une : 1/2, 1/4, 1/8, 1/16…" }
  ],
  parts5: [
    { mot: "Deux gestes", texte: "Le nombre du bas partage : 24 élèves en 4 équipes. Le nombre du haut prend : 3 équipes." },
    { mot: "Quand ça ne tombe pas juste", texte: "Les 3/4 de 10 élèves, on ne peut pas. Les 3/4 de 10 pizzas, si : 7 pizzas et demie. Tout dépend si on peut couper." }
  ]
};

// =====================================================================================
// ÉTAPE 1 — « LA DERNIÈRE PART »
// =====================================================================================
export const INVITES = 6;

export const PARI_1 = {
  question: "Quel nom donner à cette part ?",
  reponses: [
    { id: "cinquieme", texte: "Un cinquième" },
    { id: "sixieme", texte: "Un sixième" },
    { id: "demie", texte: "Une demie" }
  ],
  bonne: "sixieme",
  relectures: {
    sixieme: "Oui. Le gâteau a été coupé en six parts égales : chaque part est un sixième, même quand elle reste toute seule dans le plat.",
    cinquieme: "Cinq parts sont parties, c'est vrai. Mais le nom d'une part vient de la coupe : le gâteau a été coupé en six parts égales. C'est un sixième.",
    demie: "Une demie, ce serait la moitié du gâteau. Ici le gâteau a été coupé en six parts égales : cette part est un sixième."
  }
};

// Les deux défis où l'on sert : le plat, la fraction demandée, son nom en toutes lettres.
export const SERVICES = [
  { plat: "tarte", cible: fraction(1, 4), nom: "un quart", consigne: "Sers un quart de tarte. Choisis le nombre de parts, puis touche celles que tu sers." },
  { plat: "pizza", cible: fraction(3, 8), nom: "trois huitièmes", consigne: "Sers trois huitièmes de pizza." }
];

/**
 * Juge ce que le joueur a servi.
 * Reçoit : le nombre de parts servies, le nombre de parts du plat, le défi (voir SERVICES).
 * Renvoie : { juste, texte }. Une fraction égale à celle demandée est juste : 2 parts sur 8
 *           font bien un quart de tarte. Le texte le dit.
 */
export function jugerLeService(prises, parts, defi) {
  const { cible, nom, plat } = defi;
  if (prises === 0) {
    return { juste: false, texte: "Touche d'abord les parts que tu veux servir." };
  }
  const compte = prises + (prises > 1 ? " parts" : " part") + " sur " + parts;
  if (!sontEgales(fraction(prises, parts), cible)) {
    return { juste: false, texte: "Tu as servi " + compte + ". Pour " + nom + " : coupe en " + cible.bas + " parts égales, puis sers-en " + cible.haut + "." };
  }
  if (parts === cible.bas) {
    const debut = nom.charAt(0).toUpperCase() + nom.slice(1);
    return { juste: true, texte: debut + " : la " + plat + " est coupée en " + cible.bas + " parts égales, et tu en sers " + cible.haut + "." };
  }
  return { juste: true, texte: compte + ", c'est autant de " + plat + " que " + nom + ". Tu as un coup d'avance : l'étape 2 en parle." };
}

// Le piège : quatre morceaux, mais pas quatre parts égales. Les coups de couteau sont en
// tours (0 en haut). Le morceau montré est le deuxième : un cinquième du gâteau.
export const PIEGE_1 = {
  coupes: [0, 0.36, 0.56, 0.8],
  rang: 1,
  consigne: "Ce gâteau est coupé en quatre morceaux. Le morceau entouré est-il un quart ?",
  reponses: [{ id: "oui", texte: "Oui" }, { id: "non", texte: "Non" }],
  bonne: "non",
  relectures: {
    oui: "Regarde les quatre morceaux : ils n'ont pas la même taille. Un quart, c'est une part sur quatre parts égales.",
    non: "Bien vu. Quatre morceaux, mais pas quatre parts égales : celui-ci est plus petit qu'un quart."
  }
};

// =====================================================================================
// ÉTAPE 2 — « DEUX PIZZAS, LA MÊME FAIM »
// =====================================================================================
export const MA_PART = fraction(2, 4);
export const SA_PART = fraction(4, 8);

export const PARI_2 = {
  question: "Qui a le plus mangé ?",
  reponses: [
    { id: "moi", texte: "Moi" },
    { id: "voisine", texte: "Ma voisine" },
    { id: "pareil", texte: "Pareil" }
  ],
  bonne: "pareil",
  relectures: {
    pareil: "Oui. Tes 2 grosses parts couvrent exactement ses 4 petites : vous avez mangé autant de pizza.",
    moi: "Tes parts sont plus grosses, mais elle en a mangé plus. Tes 2 grosses parts couvrent exactement ses 4 petites : vous avez mangé autant.",
    voisine: "Elle a mangé plus de parts, mais des parts plus petites. Tes 2 grosses parts couvrent exactement ses 4 petites : vous avez mangé autant."
  }
};

// Défi 1 : la jumelle de 1/3. Une relecture par candidate, rangée sous son écriture.
export const JUMELLE = {
  consigne: "Trouve la jumelle de 1/3 : la fraction qui donne autant de pizza.",
  modele: fraction(1, 3),
  candidates: [fraction(2, 6), fraction(2, 5), fraction(3, 6)],
  relectures: {
    "2/6": "Oui. Chaque tiers recoupé en deux donne 2 sixièmes : 1/3 = 2/6.",
    "2/5": "Compare les dessins : 2/5 couvre un peu plus que 1/3. Ce n'est pas la jumelle.",
    "3/6": "3/6, c'est la moitié de la pizza. C'est plus qu'un tiers."
  }
};

// Défi 2 : recouper 3/4 en huitièmes.
export const RECOUPE = {
  consigne: "Voici 3/4 de pizza. On recoupe chaque part en deux. Combien de huitièmes cela fait-il ?",
  depart: fraction(3, 4),
  fois: 2,
  reponses: [fraction(4, 8), fraction(6, 8), fraction(7, 8)],
  relectures: {
    "6/8": "Oui. Chaque quart donne 2 huitièmes : 3 quarts donnent 6 huitièmes. 3/4 = 6/8.",
    "4/8": "4/8, c'est la moitié de la pizza. Recoupe les parts et compte les huitièmes colorés.",
    "7/8": "Presque. Recoupe les parts et compte les huitièmes colorés, un par un."
  }
};

// Défi 3, le piège : deux fractions qui se ressemblent sans être égales.
export const PIEGE_2 = {
  consigne: "2/4 et 3/8 : est-ce la même quantité de pizza ?",
  a: fraction(2, 4),
  b: fraction(3, 8),
  reponses: [{ id: "oui", texte: "Oui" }, { id: "non", texte: "Non" }],
  bonne: "non",
  relectures: {
    oui: "Recoupe 2/4 en huitièmes : cela fait 4/8. Or 3/8, c'est un huitième de moins.",
    non: "Bien vu. 2/4 vaut 4/8 : il manque un huitième à 3/8."
  }
};

// =====================================================================================
// ÉTAPE 3 — « LE PLUS GROS MORCEAU »
// =====================================================================================
export const LE_TIERS = fraction(1, 3);
export const LE_QUART = fraction(1, 4);

export const PARI_3 = {
  question: "Tu choisis un tiers ou un quart ?",
  reponses: [
    { id: "tiers", texte: "Le tiers" },
    { id: "quart", texte: "Le quart" },
    { id: "pareil", texte: "Pareil" }
  ],
  bonne: "tiers",
  relectures: {
    tiers: "Oui. Coupée en 3, la tarte donne de plus grosses parts que coupée en 4.",
    quart: "4 est plus grand que 3, mais c'est le nombre de parts. Coupée en 4, la tarte donne des parts plus petites : le tiers est plus gros.",
    pareil: "Dans les deux cas tu prends une seule part, mais pas de la même taille. Coupée en 3, la tarte donne de plus grosses parts : le tiers est plus gros."
  }
};

// Défi 1 : ranger du plus petit au plus gros. L'ordre d'ici est celui de l'écran.
export const A_RANGER = {
  consigne: "Range ces parts de la plus petite à la plus grosse. Touche-les dans l'ordre.",
  fractions: [fraction(1, 8), fraction(1, 2), fraction(1, 4)],
  reussi: "Oui. Plus le nombre du bas est grand, plus la part est petite.",
  rate: "Pas dans cet ordre. Regarde les dessins, et recommence."
};

// Défi 2 : les mêmes parts, il suffit de les compter.
export const DUEL = {
  consigne: "Une tarte coupée en 6. Quelle est la plus grosse part : 2/6 ou 5/6 ?",
  a: fraction(2, 6),
  b: fraction(5, 6),
  relectures: {
    "5/6": "Oui. Ce sont les mêmes parts, des sixièmes : 5 parts, c'est plus que 2.",
    "2/6": "Ce sont les mêmes parts, des sixièmes. Compte-les : 2 parts, ou 5 parts ?"
  }
};

// Défi 3, le piège : le plus grand nombre en haut ET en bas, et pourtant la plus petite.
export const PIEGE_3 = {
  consigne: "3/8 ou 1/2 : quelle est la plus grosse part ?",
  a: fraction(3, 8),
  b: fraction(1, 2),
  relectures: {
    "1/2": "Oui. 1/2 vaut 4/8 : un huitième de plus que 3/8.",
    "3/8": "3 est plus grand que 1, et 8 plus grand que 2. Et pourtant ! Regarde les dessins : 1/2 vaut 4/8."
  }
};

// =====================================================================================
// ÉTAPE 4 — « ENTRE ZÉRO ET UN »
// =====================================================================================
export const A_PLACER = fraction(3, 4);

// La relecture du pari : le joueur a touché la bande avant de la plier.
export const RELECTURE_DE_LA_MARQUE = {
  juste: "Ta marque du début était au bon endroit. Bien visé !",
  gauche: "Ta marque du début était trop à gauche : 3/4 habite plus près de 1.",
  droite: "Ta marque du début était trop à droite : 3/4 n'est pas tout au bout."
};

/**
 * Juge le trait touché sur la bande.
 * Reçoit : le rang du trait (0 pour le bord gauche), le nombre de pas de la bande, la
 *          fraction à poser.
 * Renvoie : { juste, texte }.
 */
export function jugerLeTrait(rang, pas, cible) {
  if (sontEgales(fraction(rang, pas), cible)) {
    return { juste: true, texte: pas + " pas égaux, et tu avances de " + rang + " : c'est bien " + ecrire(cible) + "." };
  }
  if (rang === 0) {
    return { juste: false, texte: "Ce trait, c'est 0 : tu n'as pas encore avancé." };
  }
  if (rang === pas) {
    return { juste: false, texte: "Ce trait, c'est 1 : la bande entière." };
  }
  return { juste: false, texte: "Ce trait est à " + rang + " pas sur " + pas + " : c'est " + rang + "/" + pas + "." };
}

// Les défis de la bande. « pas » : en combien la bande est pliée. « a_poser » : les
// étiquettes, dans l'ordre où on les demande.
export const POSES = [
  { pas: 4, a_poser: [fraction(1, 4), fraction(1, 2), fraction(3, 4)], consigne: "La bande est pliée en quatre. Pose trois étiquettes, l'une après l'autre." },
  { pas: 3, a_poser: [fraction(2, 3)], consigne: "Cette bande est pliée en trois. Pose 2/3." }
];

// Le piège : la place de 2/4 est déjà prise par 1/2.
export const PIEGE_4 = {
  pas: 4,
  deja_posees: [fraction(1, 4), fraction(1, 2), fraction(3, 4)],
  a_poser: fraction(2, 4),
  consigne: "Trois étiquettes sont déjà posées. Pose 2/4.",
  reussi: "Deux noms, une seule place. 2/4 et 1/2 sont le même nombre.",
  plus_de_place: "Il y en a une ! Compte deux pas sur quatre, et regarde où tu arrives."
};

// La loupe : on plie encore, dix fois au plus (1/1024).
export const PLIS_DE_LA_LOUPE = 10;

// =====================================================================================
// ÉTAPE 5 — « TROIS QUARTS DE LA CLASSE »
// =====================================================================================
export const CLASSE = 24;
export const LES_JOUEURS = fraction(3, 4);

export const PARI_5 = {
  question: "Combien de dossards faut-il ?",
  reponses: [
    { id: "6", texte: "6" },
    { id: "18", texte: "18" },
    { id: "21", texte: "21" }
  ],
  bonne: "18",
  relectures: {
    "18": "Oui. 4 équipes de 6, et 3 équipes prennent un dossard : 18 dossards.",
    "6": "6, c'est une seule équipe : un quart de la classe. Les trois quarts, ce sont 3 équipes de 6 : 18 dossards.",
    "21": "21, c'est 24 moins 3. Mais « les trois quarts » ne veut pas dire « enlever trois » : ce sont 3 équipes de 6, donc 18 dossards."
  }
};

// Les deux défis où l'on prend une fraction d'un tas d'objets.
export const PRISES = [
  { cible: fraction(2, 3), total: 12, objet: "oeuf", objets: "œufs", consigne: "Prends les 2/3 de ces 12 œufs. Choisis le nombre de groupes, puis touche les groupes que tu prends." },
  { cible: fraction(3, 5), total: 20, objet: "bille", objets: "billes", consigne: "Prends les 3/5 de ces 20 billes." }
];

/**
 * Juge ce que le joueur a pris.
 * Reçoit : le nombre de groupes pris, le nombre de groupes, le défi (voir PRISES).
 * Renvoie : { juste, texte }. 4 groupes sur 6 font bien les 2/3 : c'est juste, et le texte
 *           le dit.
 */
export function jugerLaPrise(pris, groupes, defi) {
  const { cible, total, objets } = defi;
  const partage = partager(total, groupes);
  if (partage.reste > 0) {
    return { juste: false, texte: total + " " + objets + " en " + groupes + " groupes égaux : il en reste " + partage.reste + ". Il faut un partage sans reste." };
  }
  if (pris === 0) {
    return { juste: false, texte: "Touche d'abord les groupes que tu prends." };
  }
  const compte = pris + (pris > 1 ? " groupes" : " groupe") + " sur " + groupes;
  if (!sontEgales(fraction(pris, groupes), cible)) {
    return { juste: false, texte: "Tu as pris " + compte + ". Pour les " + ecrire(cible) + " : partage en " + cible.bas + " groupes égaux, puis prends-en " + cible.haut + "." };
  }
  const nombre = pris * partage.parGroupe;
  if (groupes === cible.bas) {
    return { juste: true, texte: "Les " + ecrire(cible) + " de " + total + " " + objets + " : " + groupes + " groupes de " + partage.parGroupe + ", et tu en prends " + pris + ". Cela fait " + nombre + " " + objets + "." };
  }
  return { juste: true, texte: compte + ", c'est autant que " + cible.haut + " sur " + cible.bas + " : " + nombre + " " + objets + "." };
}

// Le piège : dix élèves ne se rangent pas en quatre équipes égales. Dix pizzas, si.
export const PIEGE_5 = {
  cible: fraction(3, 4),
  total: 10,
  consigne: "Les 3/4 de 10 élèves, cela fait combien d'élèves ?",
  reponses: [
    { id: "7", texte: "7 élèves" },
    { id: "8", texte: "8 élèves" },
    { id: "impossible", texte: "On ne peut pas" }
  ],
  bonne: "impossible",
  relectures: {
    impossible: "Exact. 10 élèves ne se rangent pas en 4 équipes égales : il en reste 2. Et on ne coupe pas un élève en deux !",
    "7": "Range les 10 élèves en 4 équipes égales : 2 par équipe, et il en reste 2. Trois équipes, cela ferait 6 élèves, pas 7.",
    "8": "Range les 10 élèves en 4 équipes égales : 2 par équipe, et il en reste 2. Trois équipes, cela ferait 6 élèves, pas 8."
  },
  pizzas: "Avec 10 pizzas, on peut : les 2 pizzas qui restent se coupent en deux. Chaque groupe reçoit 2 pizzas et demie. Trois groupes : 7 pizzas et demie."
};
