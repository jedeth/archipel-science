// client/js/asteroides.js — la partie bonus des astéroïdes.
//
// Rôle : une récompense. Quand l'élève enchaîne 15 réponses justes, on lui
// PROPOSE une partie bonus (il peut dire « Plus tard »). Un développement
// s'affiche avec sa réponse à trous, « 3(2x − 5) = □ □ » ; des astéroïdes
// descendent, chacun porte un MORCEAU de réponse (un terme : « 6x », « −15 »).
// On touche le bon pour chaque trou, dans l'ordre. Les autres sont des pièges
// tirés des erreurs connues du gabarit (le signe mangé, la distributivité
// partielle…) : toucher un piège coûte une vie et nomme l'erreur.
//
// Les décisions de Jérôme (16/11) :
//   · des morceaux, pas des réponses entières : on construit la réponse, comme
//     avec les tuiles ; le brief interdit le QCM où l'on reconnaît sans produire ;
//   · arcade : les astéroïdes vont plus vite à chaque question réussie, trois
//     pièges touchés finissent la partie. C'est un jeu bonus, comme le défi :
//     rien ne se perd, seul un record monte, et la partie ne touche pas aux
//     fenêtres de maîtrise des compétences (la vitesse n'y entre pas) ;
//   · proposée à 15 justes d'affilée (CONFIG.BONUS_SERIE), et à 30, 45…
//
// Première version : les exercices de développement (niveaux 1, 2 et 4), ceux
// que Saul travaille en 4e. Les factorisations viendront si le jeu plaît.
//
// Depuis la tranche 14, un SECOND PALIER dans la même partie : après deux
// exercices résolus, un vaisseau arrive en bas du ciel. On le fait glisser du
// doigt (ou avec les flèches) et on tire (bouton « Feu », toucher le ciel, ou la
// barre d'espace) : un tir qui touche un astéroïde le « prend », avec les mêmes
// règles qu'un toucher (bon morceau, ou piège nommé et une vie de moins).
//
// Ce module a deux parties, comme defi.js : les RÈGLES, pures et testées en Node
// (préparer une manche, attraper, la vitesse, le record), puis la SCÈNE
// (lancerAsteroides) qui anime des boutons dans le DOM.
//
// À lire après defi.js ; interface.js s'en sert.

import { CONFIG, choisirItem } from './adaptatif.js';
import { gabaritParId } from './graphe.js';
import { GABARITS, construireItem } from './gabarits.js';
import { versHtml } from './moteur.js';

// ── Les règles ───────────────────────────────────────────────────────────────

/**
 * Faut-il proposer la partie bonus ? Oui quand la série vient d'atteindre 15,
 * 30, 45… réponses justes d'affilée.
 * Reçoit : la série avant et après la réponse. Renvoie : un booléen.
 */
export function bonusPropose(serieAvant, serieApres) {
  return serieApres > serieAvant && serieApres > 0 && serieApres % CONFIG.BONUS_SERIE === 0;
}

/**
 * Tire l'exercice d'une manche : un développement, dans les niveaux ouverts de
 * l'élève (l'engin choisit, comme d'habitude, ce qui est fragile). Si l'engin
 * propose une factorisation, on retire ; après 40 essais, un développement du
 * niveau 1, toujours ouvert.
 * Reçoit : la progression et le générateur. Renvoie : un item de développement.
 */
export function tirerItemBonus(progression, hasard) {
  for (let essai = 0; essai < 40; essai++) {
    const item = choisirItem(progression, hasard, { modeForce: 'trous' });
    if (item.sens === 'developper') return item;
  }
  const g = GABARITS.find((x) => x.niveau === 1 && x.sens === 'developper');
  return construireItem(g.id, g.tirer(hasard));
}

/** Le HTML d'un morceau : un terme avec son signe, « +6x », « −15 », « −x² ». */
function morceauHtml(coefficient, monome) {
  const html = versHtml({ [monome]: coefficient });
  return coefficient < 0 ? html : `+${html}`;
}

/** Mélange une liste en place (Fisher-Yates) avec le générateur à graine. */
function melanger(liste, hasard) {
  for (let i = liste.length - 1; i > 0; i--) {
    const j = hasard.entier(0, i);
    [liste[i], liste[j]] = [liste[j], liste[i]];
  }
  return liste;
}

/**
 * Prépare une manche : l'énoncé, et pour chaque trou (chaque terme de la
 * réponse, dans l'ordre de la structure) le bon morceau et des pièges.
 * Les pièges viennent d'abord des erreurs connues du gabarit (le coefficient
 * que donne l'erreur pour ce terme), puis, s'il en manque, de fautes de calcul
 * plausibles : le signe changé, un de plus, un de moins.
 * Reçoit : l'item (un développement) et le générateur.
 * Renvoie : { enonceHtml, trous: [{ monome, juste, html, choix: [{ valeur, html, code, message }] }] }.
 */
export function preparerManche(item, hasard) {
  const table = gabaritParId(item.gabarit).erreursConnues(item);
  // Pas de trou pour un terme nul (la différence de deux carrés n'a pas de terme en
  // x : relecture du 16/11, on attrapait un « +0 »), sauf si tout est nul.
  const termes = item.structure.filter((m) => (item.attendu[m] ?? 0) !== 0);
  const trous = (termes.length > 0 ? termes : item.structure).map((monome) => {
    const juste = item.attendu[monome] ?? 0;
    const choix = [{ valeur: juste, code: null, message: null }];
    const ajouter = (valeur, code, message) => {
      if (choix.length >= CONFIG.ASTEROIDES_PAR_TROU || choix.some((c) => c.valeur === valeur)) return;
      if (valeur === 0 && monome !== '1') return; // « +0x » n'est pas un morceau qu'on écrirait
      choix.push({ valeur, code, message });
    };
    for (const e of table) ajouter(e.reponse[monome] ?? 0, e.code, e.message);
    // Le bon terme avec le signe inversé : on le dit (vu aux captures : « refais le
    // calcul » ne disait pas que seul le signe était faux).
    ajouter(-juste, 'CALCUL', 'Attention au signe : c’est le bon nombre, mais pas le bon signe.');
    for (const v of [juste + 1, juste - 1, juste + 2]) ajouter(v, 'CALCUL', 'Ce n’est pas ce terme-là : refais le calcul de ce morceau.');
    return {
      monome, juste, html: morceauHtml(juste, monome),
      choix: melanger(choix.map((c) => ({ ...c, html: morceauHtml(c.valeur, monome) })), hasard),
    };
  });
  return { enonceHtml: `${versHtml(item.enonce)} =`, trous };
}

/**
 * Le palier de la partie : on touche les bulles du doigt (« bulles »), puis, après
 * ASTEROIDES_VAISSEAU_APRES exercices résolus, le vaisseau arrive et on tire
 * (« vaisseau ») — décision du 16/11 : un second palier dans la même partie.
 * Reçoit : la partie. Renvoie : 'bulles' | 'vaisseau'.
 */
export function modeDeJeu(partie) {
  return partie.questions >= CONFIG.ASTEROIDES_VAISSEAU_APRES ? 'vaisseau' : 'bulles';
}

/** Le rayon de prise d'un astéroïde, en pixels : un tir qui passe à cette distance de son centre le touche. */
export const RAYON_ASTEROIDE = 34;
/** Un astéroïde est un bouton dont le haut est à y : son centre est à peu près 26 px plus bas. */
const DEMI_HAUTEUR = 26;

/**
 * Un tir touche-t-il un astéroïde ?
 * Reçoit : le tir { x, y } (sa pointe) et l'astéroïde { x, y } (x : son milieu, y : son haut).
 * Renvoie : vrai si la pointe du tir est dans le disque de l'astéroïde.
 */
export function tirTouche(tir, asteroide) {
  return Math.hypot(tir.x - asteroide.x, tir.y - (asteroide.y + DEMI_HAUTEUR)) <= RAYON_ASTEROIDE;
}

/**
 * Un astéroïde peut-il être touché par un tir ? Seulement s'il est visible : pas
 * entièrement au-dessus du ciel (il vient de repartir d'en haut), et pas derrière
 * le nez du vaisseau. Relecture du 16/11 : des tirs prenaient des pièges invisibles.
 * Reçoit : l'astéroïde { y } (y : son haut). Renvoie : un booléen.
 */
export function atteignable(asteroide) {
  return asteroide.y + 2 * DEMI_HAUTEUR >= 0 && asteroide.y + DEMI_HAUTEUR <= HAUTEUR_CIEL - 56;
}

/** Garde le vaisseau dans le ciel : son milieu reste à 24 px au moins des bords. */
export function bornerVaisseau(x, largeur) {
  return Math.min(largeur - 24, Math.max(24, x));
}

/** Une partie neuve : trois vies, aucun point, niveau de vitesse 1. */
export function creerPartie() {
  return { vies: CONFIG.ASTEROIDES_VIES, score: 0, niveau: 1, questions: 0, pieces: 0, erreurs: {}, fini: false };
}

/** La vitesse de chute des astéroïdes, en pixels par seconde : elle monte avec le niveau. */
export function vitesse(partie) {
  return CONFIG.ASTEROIDES_VITESSE * (1 + CONFIG.ASTEROIDES_ACCELERATION * (partie.niveau - 1));
}

/**
 * L'élève touche un astéroïde.
 * Reçoit : la partie (modifiée), la manche, le numéro du trou à remplir, la
 *          valeur portée par l'astéroïde.
 * Renvoie : { juste, questionFinie, code?, message? }.
 *   · juste : 10 points × niveau ; si c'était le dernier trou, la question est
 *     finie : 20 points × niveau de plus, et le niveau monte toutes les deux questions ;
 *   · faux : une vie de moins, l'erreur nommée et comptée ; plus de vie : fini.
 */
export function attraper(partie, manche, indexTrou, valeur) {
  if (partie.fini) throw new Error('La partie est finie.');
  const trou = manche.trous[indexTrou];
  if (valeur === trou.juste) {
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
  const piege = trou.choix.find((c) => c.valeur === valeur);
  const code = piege?.code ?? 'CALCUL';
  partie.vies--;
  partie.erreurs[code] = (partie.erreurs[code] ?? 0) + 1;
  if (partie.vies <= 0) partie.fini = true;
  return { juste: false, questionFinie: false, code, message: piege?.message ?? null };
}

/**
 * Inscrit une partie finie dans progression.bonus (créé au besoin) : la partie
 * (date, score, questions), les ASTEROIDES_PARTIES_MAX dernières seulement, et
 * le record, qui ne fait que monter.
 * Reçoit : la progression, la partie, la date ISO. Renvoie : { record, nouveauRecord }.
 */
export function enregistrerPartieBonus(progression, partie, date) {
  progression.bonus ??= { record: 0, parties: [] };
  const b = progression.bonus;
  b.parties.push({ date, score: partie.score, questions: partie.questions });
  if (b.parties.length > CONFIG.ASTEROIDES_PARTIES_MAX) b.parties.splice(0, b.parties.length - CONFIG.ASTEROIDES_PARTIES_MAX);
  const nouveauRecord = partie.score > b.record;
  if (nouveauRecord) b.record = partie.score;
  return { record: b.record, nouveauRecord };
}

// ── La scène ─────────────────────────────────────────────────────────────────

/** La hauteur du ciel, en pixels : un écran de téléphone, moins l'en-tête et l'énoncé. */
const HAUTEUR_CIEL = 380;
/** La hauteur de la bande du bas où l'on fait glisser le vaisseau. */
const BANDE_VAISSEAU = 90;
/** Le dessin du vaisseau : une flèche vers le haut, deux ailes, un hublot (couleurs par le CSS). */
const VAISSEAU_SVG = '<svg viewBox="0 0 48 44" aria-hidden="true"><path class="coque" d="M24 2 L36 30 L46 40 L30 36 L24 42 L18 36 L2 40 L12 30 Z"/><circle class="hublot" cx="24" cy="22" r="5"/></svg>';

/**
 * Lance une partie à l'écran.
 * Reçoit : { section (l'écran des astéroïdes), progression (la fonction qui la
 *   donne), hasard, surFin(partie) : appelée une fois, à la fin }.
 * Renvoie : { suspendre(), reprendre(), arreter() } : l'interface suspend quand
 *   on change d'onglet (comme le défi), et arrête si on quitte.
 */
export function lancerAsteroides({ section, progression, hasard, surFin }) {
  const $ = (id) => section.querySelector(`#${id}`);
  const partie = creerPartie();
  const record = progression().bonus?.record ?? 0;
  const reduit = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let manche = null;
  let trou = 0;           // le trou à remplir
  let asteroides = [];    // { element, valeur, x, y }
  let precedent = 0;      // l'instant de la dernière image (requestAnimationFrame)
  let anime = null;       // l'identifiant de l'animation en cours
  let suspendu = false;
  let termine = false;
  let vaisseau = null;    // { element, x } quand le vaisseau est arrivé (second palier), sinon null
  let tirs = [];          // { element, x, y } : les tirs en vol
  let dernierTir = 0;     // l'instant du dernier tir (cadence)
  let glisse = false;     // le doigt fait glisser le vaisseau

  const ciel = $('ast-ciel');
  const largeur = () => ciel.clientWidth || 340;

  /** Le score, les vies (des cœurs), le record. */
  const tableau = () => {
    $('ast-score').textContent = `Score : ${partie.score}`;
    $('ast-vies').textContent = '♥'.repeat(partie.vies) + '♡'.repeat(Math.max(0, CONFIG.ASTEROIDES_VIES - partie.vies));
    $('ast-vies').setAttribute('aria-label', `${partie.vies} vie${partie.vies > 1 ? 's' : ''}`);
    $('ast-record').textContent = record ? `Record : ${record}` : '';
  };

  /** L'énoncé et la réponse en construction : les trous remplis, le trou en cours souligné. */
  const question = () => {
    $('ast-enonce').innerHTML = manche.enonceHtml;
    $('ast-reponse').innerHTML = manche.trous.map((t, i) => {
      if (i < trou) return `<span class="ast-rempli">${i === 0 && t.juste >= 0 ? t.html.slice(1) : t.html}</span>`;
      return `<span class="ast-trou${i === trou ? ' ast-trou-actif' : ''}">□</span>`;
    }).join(' ');
  };

  /** Lâche les astéroïdes du trou en cours, en haut du ciel, à des hauteurs décalées. */
  const lacher = () => {
    for (const a of asteroides) a.element.remove();
    // Les tirs encore en vol visaient l'ancienne vague : ils disparaissent avec elle
    // (relecture du 16/11 : un second tir prenait un astéroïde de la vague suivante).
    for (const t of tirs) t.element.remove();
    tirs = [];
    const choix = manche.trous[trou].choix;
    const couloir = largeur() / choix.length;
    asteroides = choix.map((c, i) => {
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'asteroide';
      bouton.innerHTML = c.html;
      // Au second palier, on ne touche plus du doigt : on tire (le clic est ignoré).
      bouton.addEventListener('click', () => { if (!vaisseau) toucher(a); });
      ciel.append(bouton);
      // Un couloir par astéroïde, pour qu'ils ne se chevauchent pas ; une hauteur
      // de départ tirée, pour qu'ils n'arrivent pas en rang. Tous visibles dès le
      // départ, dans le haut du ciel (vu aux captures : partis trop haut, ils
      // laissaient le ciel vide plusieurs secondes).
      const a = { element: bouton, valeur: c.valeur, x: couloir * i + couloir / 2, y: hasard.entier(0, 110) };
      return a;
    });
    placer();
  };

  /** Place chaque astéroïde à sa position (transform : fluide, sans recalcul de mise en page). */
  const placer = () => {
    for (const a of asteroides) a.element.style.transform = `translate(${Math.round(a.x)}px, ${Math.round(a.y)}px) translate(-50%, 0)`;
    for (const t of tirs) t.element.style.transform = `translate(${Math.round(t.x)}px, ${Math.round(t.y)}px) translate(-50%, 0)`;
    if (vaisseau) vaisseau.element.style.transform = `translate(${Math.round(vaisseau.x)}px, ${HAUTEUR_CIEL - 50}px) translate(-50%, 0)`;
  };

  /** Le second palier : le vaisseau arrive, au milieu du bas du ciel, avec le bouton Feu. */
  const arriverVaisseau = () => {
    const element = document.createElement('div');
    element.className = 'vaisseau';
    element.innerHTML = VAISSEAU_SVG;
    ciel.append(element);
    vaisseau = { element, x: largeur() / 2 };
    ciel.classList.add('mode-vaisseau');
    $('ast-feu').hidden = false;
    dire('Le vaisseau arrive ! Glisse-le en bas du ciel et tire sur le bon morceau.', true);
    placer();
  };

  /** Un tir part du nez du vaisseau, si la cadence le permet et s'il n'y en a pas trop en vol. */
  const tirer = () => {
    if (!vaisseau || termine || suspendu) return;
    const maintenant = performance.now();
    if (maintenant - dernierTir < CONFIG.VAISSEAU_CADENCE_MS || tirs.length >= CONFIG.VAISSEAU_TIRS_MAX) return;
    dernierTir = maintenant;
    const element = document.createElement('div');
    element.className = 'tir';
    ciel.append(element);
    tirs.push({ element, x: vaisseau.x, y: HAUTEUR_CIEL - 56 });
    placer();
  };

  /** Amène le vaisseau sous l'abscisse x (en pixels dans le ciel), sans le laisser sortir. */
  const deplacer = (x) => {
    if (!vaisseau) return;
    vaisseau.x = bornerVaisseau(x, largeur());
    placer();
  };

  /** Une nouvelle question : un exercice, ses trous, ses astéroïdes. */
  const nouvelleQuestion = () => {
    manche = preparerManche(tirerItemBonus(progression(), hasard), hasard);
    trou = 0;
    question();
    lacher();
  };

  /** Un message bref sous le ciel : l'erreur nommée, ou un encouragement. */
  const dire = (texte, juste) => {
    $('ast-message').textContent = texte;
    $('ast-message').className = `ast-message ${juste ? 'juste' : 'faux'}`;
  };

  /** L'élève touche un astéroïde. */
  function toucher(a) {
    if (termine || suspendu) return;
    const r = attraper(partie, manche, trou, a.valeur);
    if (r.juste) {
      a.element.classList.add('attrape');
      if (r.questionFinie) {
        dire(`Bravo ! Niveau ${partie.niveau}.`, true);
        tableau();
        nouvelleQuestion();
        if (!vaisseau && modeDeJeu(partie) === 'vaisseau') arriverVaisseau();
        return;
      }
      trou++;
      dire('Oui !', true);
      question();
      lacher();
    } else {
      a.element.classList.add('piege');
      a.element.disabled = true;
      dire(r.message ?? 'Ce n’est pas ce morceau-là.', false);
    }
    tableau();
    if (partie.fini) finir();
  }

  /** Une image de l'animation : chaque astéroïde descend ; arrivé en bas, il repart d'en haut. */
  function image(maintenant) {
    if (termine || suspendu) return;
    const dt = precedent ? Math.min(0.1, (maintenant - precedent) / 1000) : 0; // pas de saut après une pause
    precedent = maintenant;
    const v = vitesse(partie) * (reduit ? 0.6 : 1);
    for (const a of asteroides) {
      a.y += v * dt;
      if (a.y > HAUTEUR_CIEL) a.y = -50 - hasard.entier(0, 80); // manqué : il repasse, sans pénalité
    }
    // Les tirs montent ; le premier astéroïde encore en jeu qu'un tir rencontre est
    // pris, comme s'il avait été touché du doigt. Un tir sorti du ciel disparaît.
    for (const t of [...tirs]) {
      // Un tir retiré pendant cette image (une nouvelle vague l'a effacé) ne compte plus.
      if (!tirs.includes(t)) continue;
      t.y -= CONFIG.VAISSEAU_VITESSE_TIR * dt;
      const cible = asteroides.find((a) => !a.element.disabled && !a.element.classList.contains('attrape') && atteignable(a) && tirTouche(t, a));
      if (cible || t.y < -20) {
        t.element.remove();
        tirs = tirs.filter((x) => x !== t);
      }
      if (cible) {
        toucher(cible);
        if (termine) return;
      }
    }
    placer();
    anime = requestAnimationFrame(image);
  }

  /** La fin : on arrête l'animation et on rend la main (une seule fois). */
  function finir() {
    if (termine) return;
    termine = true;
    if (anime !== null) cancelAnimationFrame(anime);
    for (const a of asteroides) a.element.disabled = true;
    document.removeEventListener('keydown', clavier);
    $('ast-feu').hidden = true;
    surFin(partie);
  }

  // ── Les commandes du vaisseau ──
  // Le doigt (ou la souris) dans la bande du bas fait glisser le vaisseau ; ailleurs
  // dans le ciel, il tire. Le bouton Feu tire aussi.
  const xDans = (e) => e.clientX - ciel.getBoundingClientRect().left;
  const yDans = (e) => e.clientY - ciel.getBoundingClientRect().top;
  ciel.onpointerdown = (e) => {
    if (!vaisseau) return;
    if (yDans(e) > HAUTEUR_CIEL - BANDE_VAISSEAU) {
      glisse = true;
      ciel.setPointerCapture?.(e.pointerId);
      deplacer(xDans(e));
    } else {
      tirer();
    }
  };
  ciel.onpointermove = (e) => { if (glisse) deplacer(xDans(e)); };
  ciel.onpointerup = () => { glisse = false; };
  ciel.onpointercancel = () => { glisse = false; };
  $('ast-feu').onclick = tirer;
  // Sur ordinateur : les flèches déplacent, la barre d'espace (ou la flèche du haut) tire.
  function clavier(e) {
    if (!vaisseau || section.hidden) return;
    if (e.key === 'ArrowLeft') deplacer(vaisseau.x - 24);
    else if (e.key === 'ArrowRight') deplacer(vaisseau.x + 24);
    else if (e.key === ' ' || e.key === 'ArrowUp') tirer();
    else return;
    e.preventDefault(); // la page ne défile pas
  }
  document.addEventListener('keydown', clavier);

  // Le départ.
  ciel.innerHTML = '';
  ciel.classList.remove('mode-vaisseau');
  $('ast-feu').hidden = true;
  $('ast-message').textContent = 'Touche le bon morceau pour chaque trou, dans l’ordre.';
  $('ast-message').className = 'ast-message';
  tableau();
  nouvelleQuestion();
  anime = requestAnimationFrame(image);

  return {
    get partie() { return partie; },
    get manche() { return manche; },  // la question en cours (lecture seule : les tests de l'écran s'en servent)
    get trou() { return trou; },
    get positions() { return asteroides.map((a) => ({ valeur: a.valeur, x: a.x, y: a.y })); }, // pour les tests de l'écran
    get vaisseau() { return vaisseau ? { x: vaisseau.x } : null; },
    suspendre() {
      if (termine || suspendu) return;
      suspendu = true;
      if (anime !== null) cancelAnimationFrame(anime);
    },
    reprendre() {
      if (termine || !suspendu) return;
      suspendu = false;
      precedent = 0;
      anime = requestAnimationFrame(image);
    },
    arreter: finir,
  };
}
