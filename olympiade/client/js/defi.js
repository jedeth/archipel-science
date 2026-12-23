// client/js/defi.js — le mode défi : un monstre, un dragon, un record.
//
// Rôle : un jeu bonus, réservé à un niveau entièrement maîtrisé (brief §8).
// Un monstre avance d'un pas vers le dragon toutes les N secondes sans
// réponse ; une bonne réponse le fait reculer ; une erreur gèle le temps et
// affiche la correction ; quand il arrive, la partie est finie et le nombre
// de bonnes réponses devient un record personnel. Jamais de perte : arrêter
// compte comme une partie, le record ne baisse jamais, le dragon ne subit rien.
//
// Trois parties : les RÈGLES (pures, testées en Node : le temps réel n'y
// entre jamais), la SCÈNE (le SVG du monstre et du dragon), le CYCLE
// (l'écran : minuteur, items, saisie, juge). À lire après creature.js et saisie.js.

import { CONFIG, choisirItem } from './adaptatif.js';
import { diagnostiquer } from './erreurs.js';
import { corpsDragon } from './creature.js';
import { consignePour, messageVidePour, enonceHtml, rendreSaisie, rendreRetour, figerSaisie, retourCaseVide, avecRemarqueDesUns } from './saisie.js';
import { estUneCaseVide } from './trous.js';

// ── Règles ───────────────────────────────────────────────────────────────────

/**
 * Un défi neuf sur un niveau : le monstre au départ, rien de compté.
 * Reçoit : le numéro du niveau. Renvoie : l'état du défi, que les fonctions
 * ci-dessous modifient en place (`joues` : les items déjà vus, pour l'espacement).
 */
export function creerDefi(niveau) {
  return { niveau, position: 0, justes: 0, items: 0, gele: false, fini: false, joues: [] };
}

/** Un pas du monstre, sauf gelé ou fini ; arrivé à la distance, le défi est fini. */
export function avancer(defi) {
  if (defi.gele || defi.fini) return defi;
  defi.position += 1;
  if (defi.position >= CONFIG.DEFI_DISTANCE) defi.fini = true;
  return defi;
}

/** Une bonne réponse : le monstre recule d'un pas (jamais sous zéro), on compte. */
export function reussir(defi) {
  defi.justes += 1;
  defi.items += 1;
  defi.position = Math.max(0, defi.position - 1);
  return defi;
}

/** Une erreur : le temps se gèle (le monstre s'endort), l'item compte, pas la bonne réponse. */
export function rater(defi) {
  defi.items += 1;
  defi.gele = true;
  return defi;
}

/** Fin du gel : le temps repart. */
export function reprendre(defi) {
  defi.gele = false;
  return defi;
}

/** L'élève arrête (ou le monstre arrive) : la partie est finie, le score reste. */
export function arreter(defi) {
  defi.fini = true;
  return defi;
}

/**
 * Le délai avant le prochain pas, en secondes : il se resserre à chaque
 * bonne réponse (facteur DEFI_ACCELERATION, élevé à la puissance du nombre
 * de bonnes réponses), sans descendre sous le plancher. Ainsi le monstre
 * finit toujours par arriver, et le record a un sens.
 */
export function secondesParPas(defi) {
  return Math.max(CONFIG.DEFI_PLANCHER_SECONDES, CONFIG.DEFI_SECONDES_PAR_PAS * CONFIG.DEFI_ACCELERATION ** defi.justes);
}

// ── Progression ──────────────────────────────────────────────────────────────

/** Vrai si c'est une partie lisible : niveau et justes entiers. */
function estPartie(x) {
  return !!x && typeof x === 'object' && Number.isInteger(x.niveau) && Number.isInteger(x.justes) && x.justes >= 0;
}

/**
 * Le champ `defis` de la progression, remis d'aplomb et posé sur elle :
 * absent → vide ; parties non lisibles écartées ; records non entiers
 * ignorés ; un record manquant est recalculé depuis les parties. Une
 * progression des tranches 1 à 4 (sans ce champ) passe donc telle quelle.
 * Reçoit : la progression (modifiée). Renvoie : `progression.defis`.
 */
export function defisDe(progression) {
  const brut = progression.defis && typeof progression.defis === 'object' ? progression.defis : {};
  const parties = (Array.isArray(brut.parties) ? brut.parties : []).filter(estPartie)
    .map((x) => ({
      niveau: x.niveau,
      justes: x.justes,
      items: Number.isInteger(x.items) ? x.items : x.justes,
      duree: Number.isFinite(x.duree) ? x.duree : 0,
      date: typeof x.date === 'string' ? x.date : '',
    }));
  const records = {};
  const bruts = brut.records && typeof brut.records === 'object' ? brut.records : {};
  for (const [niveau, r] of Object.entries(bruts)) {
    if (r && Number.isInteger(r.justes) && r.justes >= 0) records[niveau] = { justes: r.justes, date: typeof r.date === 'string' ? r.date : '' };
  }
  // Un niveau sans record dans le champ brut le retrouve dans ses parties
  // (la meilleure ; la première en cas d'égalité).
  for (const partie of parties) {
    if (partie.niveau in bruts) continue; // le champ brut avait son mot à dire, même invalide : on ne devine pas
    if (!records[partie.niveau] || records[partie.niveau].justes < partie.justes) {
      records[partie.niveau] = { justes: partie.justes, date: partie.date };
    }
  }
  progression.defis = { records, parties };
  return progression.defis;
}

/** Vrai si ce défi bat strictement le record du niveau (ou s'il n'y en a pas). */
export function estRecord(progression, defi) {
  const record = defisDe(progression).records[defi.niveau];
  return !record || defi.justes > record.justes;
}

/**
 * Enregistre une partie finie : l'ajoute aux parties (bornées, les plus
 * récentes en fin) et monte le record du niveau si elle le bat. Jamais à la
 * baisse. Reçoit : la progression, le défi, la durée en ms (hors gel), la date ISO.
 * Renvoie : `progression.defis`.
 */
export function enregistrerDefi(progression, defi, duree, date = new Date().toISOString()) {
  const nouveau = estRecord(progression, defi); // passe par defisDe, qui pose progression.defis
  const defis = progression.defis;
  if (nouveau) defis.records[defi.niveau] = { justes: defi.justes, date };
  defis.parties.push({ niveau: defi.niveau, justes: defi.justes, items: defi.items, duree, date });
  if (defis.parties.length > CONFIG.DEFI_PARTIES_MAX) defis.parties.splice(0, defis.parties.length - CONFIG.DEFI_PARTIES_MAX);
  return defis;
}

// ── Scène ────────────────────────────────────────────────────────────────────
// Une bande de 360 × 100 : le monstre à gauche, les jalons au sol, le dragon
// à droite. Le monstre est dessiné UNE fois avec toutes ses variantes (œil
// ouvert, œil fermé, « z ») ; son état est une classe (marche, endormi,
// arrive) et c'est la feuille de style qui montre ou cache. Sa position est
// une transformation CSS, pour que le pas glisse.

/** Abscisse du départ et de l'arrivée du monstre (son coin gauche), en unités SVG.
 *  À l'arrivée, il s'assoit devant la flamme du dragon (x 250 à 268), sans la couvrir. */
const X_DEPART = 24;
const X_ARRIVEE = 186;

/** L'abscisse du monstre au jalon i (0 = départ, DEFI_DISTANCE = arrivée). */
function xJalon(i) {
  return X_DEPART + ((X_ARRIVEE - X_DEPART) * i) / CONFIG.DEFI_DISTANCE;
}

/** Vrai si le monstre est arrivé (et pas seulement si la partie est finie : l'élève peut avoir arrêté). */
function estArrive(defi) {
  return defi.position >= CONFIG.DEFI_DISTANCE;
}

/**
 * L'état du monstre : arrivé ; endormi (temps gelé, ou partie arrêtée par
 * l'élève : il n'a plus rien à faire) ; en marche sinon.
 */
function etatMonstre(defi) {
  if (estArrive(defi)) return 'arrive';
  if (defi.gele || defi.fini) return 'endormi';
  return 'marche';
}

/** Le libellé accessible de la scène, par état. Reçoit : le défi. Renvoie : du texte. */
export function libelleScene(defi) {
  if (estArrive(defi)) return 'Le monstre est arrivé.';
  if (defi.fini) return 'Partie arrêtée.';
  if (defi.gele) return 'Le temps est arrêté.';
  const reste = CONFIG.DEFI_DISTANCE - defi.position;
  return `Le monstre est à ${reste} pas du dragon.`;
}

/**
 * Le monstre : un corps rond, deux cornes, un œil (deux variantes), quatre
 * pattes, un « z ». Dessiné dans une case de 60 × 60, pieds à y = 60 ; la
 * case est posée à y = 30 pour que les pieds touchent le sol (y = 92).
 * Reçoit : l'état ('marche', 'endormi', 'arrive'). Renvoie : une chaîne `<g class="monstre …">`.
 */
export function dessinerMonstre(etat = 'marche') {
  return `<g class="monstre ${etat}" style="transform: translate(${X_DEPART}px, 30px)">`
    + `<path class="corne" d="M18 16 L12 2 L26 12 Z M42 16 L48 2 L34 12 Z"/>`
    + `<circle class="corps" cx="30" cy="34" r="20"/>`
    + `<circle class="oeil-ouvert oeil" cx="30" cy="30" r="7"/><circle class="oeil-ouvert pupille" cx="31" cy="31" r="3"/>`
    + `<path class="oeil-ferme" d="M22 31 Q30 37 38 31"/>`
    + `<rect class="patte" x="12" y="50" width="8" height="10" rx="3"/><rect class="patte" x="22" y="52" width="8" height="8" rx="3"/>`
    + `<rect class="patte" x="32" y="52" width="8" height="8" rx="3"/><rect class="patte" x="42" y="50" width="8" height="10" rx="3"/>`
    + `<text class="zzz" x="48" y="10">z</text>`
    + `</g>`;
}

/**
 * La scène complète. Reçoit : le défi, le stade du dragon. Renvoie : une
 * chaîne `<svg class="scene" role="img" aria-label="…">`. Le dragon est un
 * <svg> imbriqué (son propre viewBox), la flamme de l'arrivée est dessinée
 * d'avance et montrée par la feuille de style quand le monstre est arrivé.
 */
export function dessinerScene(defi, stade) {
  // Les jalons, un par pas, au centre de la case du monstre (x + 30).
  const jalons = Array.from({ length: CONFIG.DEFI_DISTANCE }, (_, i) => `<circle class="jalon" cx="${xJalon(i + 1) + 30}" cy="92" r="3"/>`).join('');
  return `<svg class="scene" viewBox="0 0 360 100" role="img" aria-label="${libelleScene(defi)}">`
    + `<line class="sol" x1="8" y1="92" x2="352" y2="92"/>`
    + jalons
    + `<svg class="creature dragon-scene" x="270" y="2" width="90" height="96" viewBox="0 0 120 120">${corpsDragon(stade)}</svg>`
    + `<path class="feu flamme-defi" d="M270 46 Q258 40 250 50 Q258 50 262 55 Q254 59 252 66 Q262 61 270 56 Z"/>`
    + dessinerMonstre(etatMonstre(defi))
    + `</svg>`;
}

/**
 * Pose la scène dans un conteneur (DOM).
 * Reçoit : l'élément, le défi, le stade du dragon. Renvoie : l'élément SVG.
 */
export function rendreScene(conteneur, defi, stade) {
  conteneur.innerHTML = dessinerScene(defi, stade);
  const svg = conteneur.firstElementChild;
  mettreAJourScene(svg, defi);
  return svg;
}

/**
 * Met la scène à jour sans la redessiner : position du monstre (le pas
 * glisse grâce à la transition CSS), état (classe), libellé accessible.
 * Reçoit : l'élément SVG de rendreScene et le défi.
 */
export function mettreAJourScene(svg, defi) {
  const monstre = svg.querySelector('.monstre');
  monstre.setAttribute('class', `monstre ${etatMonstre(defi)}`);
  monstre.style.transform = `translate(${xJalon(defi.position)}px, 30px)`;
  svg.setAttribute('aria-label', libelleScene(defi));
}

// ── Cycle ────────────────────────────────────────────────────────────────────
// L'écran du défi : un minuteur fait avancer le monstre à une ÉCHÉANCE
// absolue, que les réponses ne repoussent pas (sinon un élève plus rapide que
// le délai le tiendrait à distance pour toujours) ; chaque pas fixe la
// suivante ; une erreur l'arrête (gel) jusqu'à « Suivant », qui repart sur un
// délai entier ; quitter l'écran ou cacher l'onglet le suspend, avec le temps
// restant gardé. Tout le temps réel est ici, et nulle part ailleurs.

/**
 * Lance un défi dans la section de l'écran.
 * Reçoit : { niveau, progression, hasard, section (l'élément #ecran-defi),
 *   stade (du dragon), modeForce, surFin(defi, duree) appelée une fois à la fin }.
 * Renvoie : { niveau, fini, suspendre(), reprendre(), arreter() } pour l'interface.
 */
export function lancerDefi({ niveau, progression, hasard, section, stade, modeForce = null, surFin }) {
  const $ = (id) => section.querySelector(`#${id}`);
  const defi = creerDefi(niveau);
  const record = defisDe(progression).records[niveau]?.justes ?? null;
  let item = null;
  let saisie = null;
  let minuteur = null;       // l'identifiant du setTimeout en cours, ou null
  let echeance = 0;          // l'instant (ms) du prochain pas, quand le minuteur tourne
  let restant = null;        // le temps qu'il restait avant le pas, gardé pendant une suspension
  let suspendu = false;      // écran caché ou onglet caché
  let valide = false;        // la réponse de l'item courant a été jugée
  let termine = false;       // finir() a déjà eu lieu
  const debut = Date.now();
  let gele = 0;              // temps total passé gelé, en ms, retiré de la durée
  let geleDepuis = 0;
  const svg = rendreScene($('defi-scene'), defi, stade);

  /** « 7 bonnes réponses · record 12 ». */
  const compteur = () => {
    const bonnes = `${defi.justes} bonne${defi.justes > 1 ? 's' : ''} réponse${defi.justes > 1 ? 's' : ''}`;
    $('defi-compteur').textContent = record === null ? bonnes : `${bonnes} · record ${record}`;
  };

  /** Arrête le minuteur s'il tourne. */
  const desarmer = () => { if (minuteur !== null) { clearTimeout(minuteur); minuteur = null; } };

  /**
   * Arme le minuteur pour le prochain pas dans `delai` ms (par défaut le délai
   * courant), sauf gelé, fini ou suspendu. Un seul à la fois.
   */
  const armer = (delai = secondesParPas(defi) * 1000) => {
    desarmer();
    if (defi.gele || defi.fini || suspendu) return;
    echeance = Date.now() + delai;
    minuteur = setTimeout(pas, delai);
  };

  /** Un pas du monstre ; s'il arrive, la fin ; sinon le pas suivant. */
  function pas() {
    minuteur = null;
    avancer(defi);
    mettreAJourScene(svg, defi);
    if (defi.fini) finir(false);
    else armer();
  }

  /** Affiche un nouvel item du niveau ; lance le temps s'il ne court pas déjà. */
  function nouvelItem() {
    item = choisirItem(progression, hasard, { modeForce, niveaux: [niveau], historique: defi.joues });
    defi.joues.push({ gabarit: item.gabarit, coefficients: item.coefficients });
    valide = false;
    $('defi-consigne').textContent = consignePour(item);
    $('defi-enonce').innerHTML = enonceHtml(item);
    saisie = rendreSaisie($('defi-saisie'), item, hasard, valider);
    $('defi-retour').hidden = true;
    $('defi-valider').hidden = false;
    $('defi-suivant').hidden = true;
    compteur();
    saisie.focus();
    // Le minuteur ne court pas (premier item, ou retour de gel) : on le lance.
    // S'il court déjà (après une bonne réponse), l'échéance reste : une
    // réponse ne repousse jamais le monstre dans le temps.
    if (minuteur === null) armer();
  }

  const elementsRetour = () => ({ retour: $('defi-retour'), message: $('defi-retour-message'), correction: $('defi-retour-correction') });

  /** Juge la réponse : juste → recul et item suivant ; faux → gel et correction. */
  function valider() {
    if (valide || defi.fini) return; // double toucher : une seule réponse comptée
    const reponse = saisie.lire();
    if (reponse === null) {
      rendreRetour(elementsRetour(), { juste: false, message: messageVidePour(item) });
      return;
    }
    // Une case vide (23/12/2026) : pas jugée, le défi continue sur le même calcul.
    if (estUneCaseVide(reponse)) {
      rendreRetour(elementsRetour(), retourCaseVide(reponse));
      return;
    }
    valide = true;
    const diagnostic = avecRemarqueDesUns(diagnostiquer(item, reponse), saisie);
    saisie.apresVerdict?.(diagnostic); // la chasse annote ses propositions
    rendreRetour(elementsRetour(), diagnostic);
    figerSaisie($('defi-saisie'));
    $('defi-valider').hidden = true;
    if (diagnostic.juste) {
      reussir(defi);
      mettreAJourScene(svg, defi);
      compteur();
      setTimeout(() => { if (!defi.fini && valide) nouvelItem(); }, 500); // « Juste. » le temps de le voir
    } else {
      rater(defi);
      desarmer();
      geleDepuis = Date.now();
      mettreAJourScene(svg, defi);
      $('defi-suivant').hidden = false;
      $('defi-suivant').focus();
    }
  }

  /** Après une erreur : le temps repart. */
  function suivant() {
    if (!defi.gele) return;
    gele += Date.now() - geleDepuis;
    reprendre(defi);
    nouvelItem();
  }

  /**
   * La fin, par l'arrivée du monstre ou par « Arrêter » : la scène, le
   * panneau, surFin une fois. Reçoit : `arrete`, vrai si c'est l'élève qui arrête.
   */
  function finir(arrete = false) {
    if (termine) return; // une seule fin
    termine = true;
    desarmer();
    if (defi.gele) { gele += Date.now() - geleDepuis; reprendre(defi); }
    arreter(defi);
    mettreAJourScene(svg, defi);
    figerSaisie($('defi-saisie'));
    $('defi-item').hidden = true;
    const duree = Date.now() - debut - gele;
    const nouveau = estRecord(progression, defi);
    const bonnes = `${defi.justes} bonne${defi.justes > 1 ? 's' : ''} réponse${defi.justes > 1 ? 's' : ''}`;
    $('defi-fin-texte').textContent = arrete === true ? `Tu as arrêté après ${bonnes}.` : `Le monstre est arrivé après ${bonnes}.`;
    $('defi-fin-record').textContent = nouveau ? 'Nouveau record !' : `Ton record reste ${record}.`;
    $('defi-fin').hidden = false;
    $('defi-rejouer').focus();
    surFin(defi, duree);
  }

  $('defi-item').hidden = false;
  $('defi-fin').hidden = true;
  // On remplace les gestionnaires à chaque partie (Rejouer), au lieu d'en empiler.
  $('defi-valider').onclick = valider;
  $('defi-suivant').onclick = suivant;
  $('defi-arreter').onclick = () => finir(true);
  nouvelItem();

  return {
    niveau,
    /** Vrai quand la partie est finie (la Carte s'en sert pour « Reprendre le défi »). */
    get fini() { return defi.fini; },
    /** L'écran ou l'onglet se cache : le monstre attend, le temps restant est gardé. */
    suspendre() {
      if (suspendu) return;
      suspendu = true;
      restant = minuteur === null ? null : Math.max(0, echeance - Date.now());
      desarmer();
    },
    /** On revient : le temps repart là où il en était, pour le même item. */
    reprendre() {
      if (!suspendu) return;
      suspendu = false;
      if (restant !== null) armer(restant);
      restant = null;
    },
    arreter: () => finir(true),
  };
}
