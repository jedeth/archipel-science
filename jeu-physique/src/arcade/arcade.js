/*
  LA SALLE D'ARCADE : LES RÈGLES DE LA PARTIE BONUS DES ASTÉROÏDES
  ================================================================
  V2-E·b·1 (23 décembre 2026, PROCHAINE-TRANCHE.md ; journal/2026-12-23-salle-d-arcade.md). La partie
  bonus de l'ancienne appli (olympiade/client/js/asteroides.js, décidée par Jérôme le 16 novembre 2026)
  revient dans le jeu, en salle d'arcade. Ce fichier en porte les RÈGLES, pures et testées en Node
  (arcade.test.js) ; la seule couche qui touche l'écran est Asteroides.svelte.

  LA PARTIE. Un exercice s'affiche avec sa réponse à trous, « A = □ □ ». Des astéroïdes descendent ;
  chacun porte un MORCEAU de réponse, un terme (« 6x », « −15 »). On touche le bon pour chaque trou,
  dans l'ordre. Les autres sont des PIÈGES tirés des erreurs connues du gabarit (le signe mangé, la
  distributivité partielle…) : toucher un piège coûte une vie et NOMME L'ERREUR. Trois pièges finissent
  la partie. Les astéroïdes vont plus vite toutes les deux questions réussies. Après deux exercices, le
  vaisseau arrive : on le glisse en bas du ciel et on tire (le second palier, tranche 14 de l'appli).

  LES DÉCISIONS DU 16/11, gardées telles quelles :
    · des morceaux, pas des réponses entières : on construit la réponse, on ne la reconnaît pas (le
      QCM reste interdit hors de la chasse à l'erreur) ;
    · c'est un BONUS : rien ne se perd, seul un record monte. La partie ne lit ni n'écrit la progression
      de l'appli : elle ne touche à AUCUNE fenêtre de maîtrise (la vitesse n'y entre jamais). Le record
      est un fait du journal du jeu (« partie-arcade », ../lib/journal.js), rien d'autre ;
    · proposée, jamais imposée, à 15 bonnes réponses d'affilée, puis à 30, 45… (bonusPropose).

  CE QUI NOURRIT L'ARCADE (le crochet « morceaux », décrit dans ../olympiade/gabarits.js). Plus aucune
  dépendance à l'ancienne appli : un exercice vient d'un gabarit du jeu, au moule de gabarits.js. Les
  BONS MORCEAUX viennent de morceaux(c) ; les PIÈGES, du champ « erreurs » du gabarit, chaque erreur
  découpée par le même crochet (morceaux(c, e.valeur)). Seuls les gabarits qui ont ce crochet entrent
  dans la salle : le calcul littéral de 4e (développer, réduire) et, depuis le 23/12 (partie B.1), les
  vecteurs de seconde dont la réponse est un couple d'entiers (../olympiade/vecteurs.js).

  UN MORCEAU est un terme : { coef, lettre }, un coefficient entier et sa lettre (« x », « x^2 », ou
  « » pour un nombre seul). Le trou d'un terme en x n'attrape que des termes en x.
  UNE COORDONNÉE est un morceau qui porte en plus « coordonnee: "x" » (ou « "y" ») : un nombre à sa
  place dans « (□ ; □) », écrit sans « + » (« 3 », « −2 », « 0 »). Le trou de l'abscisse n'attrape que
  des abscisses (les pièges sont les abscisses des erreurs connues), celui de l'ordonnée que des
  ordonnées. La manche le dit dans « forme » : « couple » pour des coordonnées, « somme » pour des termes.
*/
import { fabriquerItem } from "../olympiade/gabarits.js";
import { TOUTES_LES_COMPETENCES, GABARIT_DE_LA_SEANCE, programmeDuGabarit } from "../seance/programmes.js";
import { PARTIE_ARCADE } from "../lib/journal.js";

// Les réglages, ceux de l'appli (olympiade/client/js/adaptatif.js, CONFIG), recopiés : l'arcade ne
// dépend plus d'elle.
export const REGLAGES = Object.freeze({
  BONUS_SERIE: 15,        // bonnes réponses d'affilée pour qu'on propose la partie (et 30, 45…)
  VIES: 3,                // pièges touchés avant la fin de la partie
  PAR_TROU: 4,            // astéroïdes par trou : le bon morceau et trois pièges au plus
  VITESSE: 45,            // vitesse de chute au départ, en pixels par seconde
  ACCELERATION: 0.15,     // +15 % de vitesse par niveau (un niveau toutes les deux questions)
  VAISSEAU_APRES: 2,      // exercices résolus dans la partie avant que le vaisseau arrive
  TIRS_MAX: 3,            // tirs à l'écran en même temps, au plus
  CADENCE_MS: 250,        // temps minimal entre deux tirs
  VITESSE_TIR: 420,       // vitesse d'un tir, en pixels par seconde
});

// ---- Les gabarits de la salle ----------------------------------------------------------------

// Tous les gabarits du jeu qui savent nourrir l'arcade (ils ont le crochet « morceaux »), dans l'ordre
// des programmes. On en ajoute en donnant le crochet à un gabarit ; aucun n'est forcé.
export const GABARITS_DE_L_ARCADE = Object.freeze(
  TOUTES_LES_COMPETENCES.map((id) => GABARIT_DE_LA_SEANCE[id]).filter((g) => typeof g.morceaux === "function"),
);

// Les classes dans l'ordre de l'école, comme l'appli les écrit.
const ORDRE_DES_CLASSES = ["CP", "CE1", "CE2", "CM1", "CM2", "6e", "5e", "4e", "3e", "2nde", "1re", "Tle"];

/*
  Les gabarits de la salle pour une classe.
  Reçoit : la classe de l'élève (« 2nde », « CE2 »), ou null.
  Renvoie : ceux dont le programme sert cette classe OU UNE CLASSE D'AVANT (le calcul littéral de 4e se
            joue aussi en 2nde : c'est ce que Côme a appris avant) ; tous pour une classe inconnue ou
            absente (on ne devine pas) ; [] pour une classe d'avant (le CE2 n'a pas encore de partie).
*/
export function gabaritsDeLArcade(classe) {
  const rang = ORDRE_DES_CLASSES.indexOf(classe);
  if (rang < 0) return [...GABARITS_DE_L_ARCADE];
  return GABARITS_DE_L_ARCADE.filter((g) => {
    const p = programmeDuGabarit(g.id);
    return p !== null && p.classes.some((c) => { const r = ORDRE_DES_CLASSES.indexOf(c); return r >= 0 && r <= rang; });
  });
}

// ---- L'invitation ----------------------------------------------------------------------------

/*
  Faut-il proposer une partie ? Oui quand la série vient d'atteindre 15, 30, 45… bonnes réponses
  d'affilée (la série de la progression : celle que l'appli et la séance tiennent ensemble).
  Reçoit : la série avant et après une réponse. Renvoie : un booléen.
*/
export function bonusPropose(serieAvant, serieApres) {
  return Number.isInteger(serieAvant) && Number.isInteger(serieApres)
    && serieApres > serieAvant && serieApres > 0 && serieApres % REGLAGES.BONUS_SERIE === 0;
}

// ---- Écrire un morceau -----------------------------------------------------------------------

const EXPOSANTS = { "^2": "²", "^3": "³" };

/*
  Le texte d'un morceau sur un astéroïde : « +6x », « −15 », « −x », « +x² », et sans « + » devant le
  premier terme d'une réponse (« 6x − 15 »).
  Reçoit : le terme { coef, lettre }, et vrai pour le premier terme d'une réponse déjà remplie.
  Le signe moins est le vrai « − » (U+2212), comme dans un cahier.
*/
export function texteDUnTerme({ coef, lettre, coordonnee }, premier = false) {
  // Une coordonnée est un nombre à sa place, « (3 ; −2) » : jamais de « + » devant.
  if (coordonnee !== undefined) return (coef < 0 ? "−" : "") + String(Math.abs(coef));
  const signe = coef < 0 ? "−" : premier ? "" : "+";
  const valeur = Math.abs(coef);
  const lettreEcrite = lettre.replace(/\^\d/, (e) => EXPOSANTS[e] ?? e);
  const nombre = lettre !== "" && valeur === 1 ? "" : String(valeur);
  return signe + nombre + lettreEcrite;
}

// ---- Préparer une manche ---------------------------------------------------------------------

// Deux morceaux vont-ils dans le même trou ? Même lettre, et même coordonnée s'ils en sont une.
const memePlace = (a, b) => a.lettre === b.lettre && (a.coordonnee ?? null) === (b.coordonnee ?? null);

// Les deux messages des pièges qui ne viennent pas d'une erreur connue (ceux de l'appli, 16/11).
export const MESSAGE_DU_SIGNE = "Attention au signe : c’est le bon nombre, mais pas le bon signe.";
export const MESSAGE_DU_CALCUL = "Ce n’est pas ce terme-là : refais le calcul de ce morceau.";
// Le code d'un piège sans erreur connue : celui de l'appli et de la séance.
export const CODE_DU_CALCUL = "CALCUL";

/*
  Prépare une manche à partir d'un exercice du gabarit : pour chaque trou (chaque bon morceau, dans
  l'ordre), le bon terme et des pièges.
  Reçoit : le gabarit (avec son crochet « morceaux »), l'item fabriqué (fabriquerItem : il porte les
           coefficients et les erreurs connues), et le hasard à graine.
  Renvoie : { gabarit, nom, enonce, forme, trous: [{ juste, choix: [{ coef, lettre, code, message }] }] } ;
            les choix d'un trou sont mélangés, le bon parmi eux ; « forme » vaut « couple » quand les
            trous sont des coordonnées (les choix portent alors leur « coordonnee »), « somme » sinon.
  LES PIÈGES, dans cet ordre, jusqu'à REGLAGES.PAR_TROU choix (le bon compris) :
    1. les erreurs connues du gabarit : chacune découpée en morceaux, son terme de la même lettre (ou sa
       coordonnée de même place), s'il diffère du bon (une erreur qui ne touche pas ce terme n'est pas un piège pour ce trou) ;
    2. le bon terme au signe inversé, nommé comme tel ;
    3. des fautes de calcul plausibles : un de plus, un de moins, deux de plus.
  Jamais deux choix au même coefficient, jamais un « 0x » (une coordonnée nulle, elle, est un nombre).
*/
export function preparerManche(gabarit, item, hasard) {
  const bons = gabarit.morceaux(item.coefficients);
  if (bons.length === 0) throw new TypeError(`preparerManche : « ${gabarit.id} » n'a pas de morceaux pour cet exercice`);
  // Les erreurs connues, découpées une fois.
  const erreurs = (item.erreurs ?? []).map((e) => ({ code: e.code, message: e.message ?? null, termes: gabarit.morceaux(item.coefficients, e.valeur) }));
  const trous = bons.map((juste) => {
    const choix = [{ ...juste, code: null, message: null }];
    const ajouter = (coef, code, message) => {
      if (choix.length >= REGLAGES.PAR_TROU || choix.some((c) => c.coef === coef)) return;
      if (coef === 0 && juste.lettre !== "") return; // « +0x » n'est pas un morceau qu'on écrirait
      const place = juste.coordonnee === undefined ? {} : { coordonnee: juste.coordonnee };
      choix.push({ coef: coef + 0, lettre: juste.lettre, ...place, code, message }); // « + 0 » : pas de −0
    };
    for (const e of erreurs) {
      const terme = e.termes.find((t) => memePlace(t, juste));
      if (terme) ajouter(terme.coef, e.code, e.message);
    }
    ajouter(-juste.coef, CODE_DU_CALCUL, MESSAGE_DU_SIGNE);
    for (const v of [juste.coef + 1, juste.coef - 1, juste.coef + 2]) ajouter(v, CODE_DU_CALCUL, MESSAGE_DU_CALCUL);
    return { juste, choix: hasard.melanger(choix) };
  });
  const forme = bons.every((b) => b.coordonnee !== undefined) ? "couple" : "somme";
  return { gabarit: gabarit.id, nom: gabarit.nom, enonce: item.enonce, forme, trous };
}

/*
  Tire une manche : un gabarit de la salle au hasard, un exercice de ce gabarit, ses trous.
  Reçoit : les gabarits de la salle (gabaritsDeLArcade), le hasard à graine, et la manche d'avant (ou
           null) : on ne redonne pas tout de suite les mêmes nombres.
  Renvoie : la manche (preparerManche).
*/
export function tirerUneManche(gabarits, hasard, avant = null) {
  if (gabarits.length === 0) throw new TypeError("tirerUneManche : aucun gabarit dans la salle");
  let manche = null;
  for (let essai = 0; essai < 10; essai++) {
    const gabarit = hasard.choisir(gabarits);
    const item = fabriquerItem(gabarit, hasard.entier(1, 4294967295), "saisie");
    manche = preparerManche(gabarit, item, hasard);
    if (avant === null || manche.enonce !== avant.enonce) return manche;
  }
  return manche;
}

/*
  L'énoncé d'une manche, raccourci pour le ciel : la consigne de forme (« Écris-la sous la forme ax + b
  (b peut être négatif). ») ne sert qu'aux cases de la séance ; ici, les trous la disent.
  Reçoit : l'énoncé du gabarit. Renvoie : { texte, nom } : l'énoncé sans cette phrase, et le nom de
           l'expression (« A ») quand l'énoncé en donne un, pour écrire « A = □ □ » ; sinon null.
*/
export function enonceDuCiel(enonce) {
  const texte = String(enonce).replace(/\s*Écris-la sous la forme[^]*$/, "").trim();
  const nom = texte.match(/\$([A-Z])\s*=/)?.[1] ?? null;
  return { texte, nom };
}

/*
  Ce dont on demande les coordonnées, pour écrire la réponse à trous « AB(□ ; □) » (une manche de forme
  « couple »).
  Reçoit : l'énoncé du gabarit (« … Quelles sont les coordonnées du vecteur $\overrightarrow{AB}$ ? »).
  Renvoie : le LaTeX de l'objet (« \overrightarrow{AB} », « \vec u + \vec v », « D »), ou null si
            l'énoncé ne le dit pas sous cette forme (on écrit alors « (□ ; □) » seul).
*/
export function objetDesCoordonnees(enonce) {
  return String(enonce).match(/coordonnées\s+(?:du vecteur |du point |de |du )?\$([^$]+)\$/)?.[1].trim() ?? null;
}

// ---- La partie -------------------------------------------------------------------------------

/** Une partie neuve : trois vies, aucun point, niveau de vitesse 1. */
export function creerPartie() {
  return { vies: REGLAGES.VIES, score: 0, niveau: 1, questions: 0, pieces: 0, erreurs: {}, fini: false };
}

/** La vitesse de chute des astéroïdes, en pixels par seconde : elle monte avec le niveau. */
export function vitesse(partie) {
  return REGLAGES.VITESSE * (1 + REGLAGES.ACCELERATION * (partie.niveau - 1));
}

/*
  Le palier de la partie : on touche les astéroïdes du doigt (« bulles »), puis, après
  REGLAGES.VAISSEAU_APRES exercices résolus, le vaisseau arrive et on tire (« vaisseau »).
*/
export function modeDeJeu(partie) {
  return partie.questions >= REGLAGES.VAISSEAU_APRES ? "vaisseau" : "bulles";
}

/*
  L'élève prend un astéroïde (du doigt ou d'un tir).
  Reçoit : la partie (modifiée), la manche, le numéro du trou à remplir, le coefficient porté par
           l'astéroïde.
  Renvoie : { juste, questionFinie, code?, message? }.
    · juste : 10 points × niveau ; si c'était le dernier trou, la question est finie : 20 points ×
      niveau de plus, et le niveau monte toutes les deux questions ;
    · faux : une vie de moins, l'erreur nommée et comptée ; plus de vie : la partie est finie.
  Rien d'autre n'est touché : ni la progression, ni le journal (le record s'écrit à la fin).
*/
export function attraper(partie, manche, indexTrou, coef) {
  if (partie.fini) throw new Error("La partie est finie.");
  const trou = manche.trous[indexTrou];
  if (coef === trou.juste.coef) {
    partie.score += 10 * partie.niveau;
    partie.pieces++;
    const questionFinie = indexTrou === manche.trous.length - 1;
    if (questionFinie) {
      partie.score += 20 * partie.niveau;
      partie.questions++;
      partie.niveau = 1 + Math.floor(partie.questions / 2);
    }
    return { juste: true, questionFinie };
  }
  const piege = trou.choix.find((c) => c.coef === coef);
  const code = piege?.code ?? CODE_DU_CALCUL;
  partie.vies--;
  partie.erreurs[code] = (partie.erreurs[code] ?? 0) + 1;
  if (partie.vies <= 0) partie.fini = true;
  return { juste: false, questionFinie: false, code, message: piege?.message ?? null };
}

// ---- Le vaisseau (le second palier) ----------------------------------------------------------

/** La hauteur du ciel, en pixels : un écran de téléphone, moins l'en-tête et l'énoncé. */
export const HAUTEUR_CIEL = 380;
/** La hauteur de la bande du bas où l'on fait glisser le vaisseau. */
export const BANDE_VAISSEAU = 90;
/** Le rayon de prise d'un astéroïde, en pixels : un tir qui passe à cette distance de son centre le touche. */
export const RAYON_ASTEROIDE = 34;
/** Un astéroïde est un bouton dont le haut est à y : son centre est à peu près 26 px plus bas. */
export const DEMI_HAUTEUR = 26;

/*
  Un tir touche-t-il un astéroïde ?
  Reçoit : le tir { x, y } (sa pointe) et l'astéroïde { x, y } (x : son milieu, y : son haut).
  Renvoie : vrai si la pointe du tir est dans le disque de l'astéroïde.
*/
export function tirTouche(tir, asteroide) {
  return Math.hypot(tir.x - asteroide.x, tir.y - (asteroide.y + DEMI_HAUTEUR)) <= RAYON_ASTEROIDE;
}

/*
  Un astéroïde peut-il être touché par un tir ? Seulement s'il est visible : pas entièrement au-dessus
  du ciel (il vient de repartir d'en haut), et pas derrière le nez du vaisseau (relecture du 16/11 :
  des tirs prenaient des pièges invisibles).
*/
export function atteignable(asteroide) {
  return asteroide.y + 2 * DEMI_HAUTEUR >= 0 && asteroide.y + DEMI_HAUTEUR <= HAUTEUR_CIEL - 56;
}

/** Garde le vaisseau dans le ciel : son milieu reste à 24 px au moins des bords. */
export function bornerVaisseau(x, largeur) {
  return Math.min(largeur - 24, Math.max(24, x));
}

// ---- Le record -------------------------------------------------------------------------------

/*
  Ce que le journal retient d'une partie finie : le « sur » du fait « partie-arcade », « 120:4 » (le
  score, puis le nombre d'exercices résolus). Ni les erreurs, ni le temps : c'est un jeu.
*/
export function surDUnePartie(partie) {
  return `${Math.max(0, Math.round(partie.score))}:${Math.max(0, Math.round(partie.questions))}`;
}

/*
  Relit le « sur » d'un fait « partie-arcade ».
  Reçoit : n'importe quoi. Renvoie : { score, questions }, ou null pour un texte illisible.
*/
export function lireUnePartie(sur) {
  const m = typeof sur === "string" ? sur.match(/^(\d{1,9}):(\d{1,9})$/) : null;
  return m ? { score: Number(m[1]), questions: Number(m[2]) } : null;
}

/*
  Le record de la salle, relu dans le journal : le meilleur score des parties de ce joueur.
  Reçoit : les faits du journal, et le joueur (son identifiant, ou null quand l'appareil ne sait pas
           qui joue : ce sont alors les parties notées sans nom).
  Renvoie : le record (0 s'il n'y a pas encore de partie).
  Un record ne fait que monter : il compte toutes les parties, même d'avant un « Tout effacer » (qui
  remet la carte à zéro, pas les jeux). Un fait illisible ne compte pas.
*/
export function recordDansLeJournal(faits, joueur) {
  let record = 0;
  for (const f of faits ?? []) {
    if (f?.fait !== PARTIE_ARCADE || (f.qui ?? null) !== (joueur ?? null)) continue;
    const partie = lireUnePartie(f.sur);
    if (partie !== null && partie.score > record) record = partie.score;
  }
  return record;
}
