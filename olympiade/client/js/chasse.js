// client/js/chasse.js — le mode de saisie « chasse l'erreur ».
//
// Rôle : quatre réponses, une seule juste, les trois autres fabriquées depuis
// la table d'erreurs du gabarit (et les formes voisines). L'élève touche la
// bonne ; après la réponse, chaque mauvaise proposition est nommée. Ce module
// ne juge pas : il DEMANDE au juge le nom de chaque proposition fausse, pour
// que l'annotation dise exactement ce que le diagnostic dirait. Il ne connaît
// pas non plus les natures de réponse par leur nom : l'affichage, la clé de
// dédoublonnage et les bouche-trous passent par le registre (natures.js),
// donc la chasse vaut pour un développement, une factorisation, une équation
// ou une forme canonique sans rien savoir d'elles.
//
// La partie pure est testée en Node ; le rendu DOM, en bas, à l'écran.
// À lire après tuiles.js.

import { diagnostiquer } from './erreurs.js';
import { natureDe, cleReponse, reponseJuste } from './natures.js';
import { candidatsFaux } from './distracteurs.js';

/** Le message d'une proposition fausse sans erreur nommée (bouche-trou ou CALCUL). */
export const MESSAGE_CHASSE_CALCUL = 'une erreur de calcul, sans nom : vérifie chaque coefficient.';

/** Nombre de propositions fausses. */
const NB_FAUSSES = 3;

/**
 * Des bouche-trous : la juste avec UN coefficient décalé de ±1 puis ±2, par
 * la nature de l'item (qui sait quel coefficient, et refuse un décalage sans
 * sens en rendant null : un terme annulé, « aucune », deux solutions égales).
 * Reçoit : l'item, la réponse juste, et le signe du premier décalage (±1).
 * Renvoie : une liste de réponses, dans l'ordre d'essai.
 */
function boucheTrous(item, juste, signe) {
  const nature = natureDe(item);
  return [signe, -signe, 2 * signe, -2 * signe].map((d) => nature.decaler(item, juste, d)).filter((r) => r !== null);
}

/** Mélange en place (Fisher-Yates) avec le générateur à graine. */
function melanger(liste, hasard) {
  for (let i = liste.length - 1; i > 0; i--) {
    const j = hasard.entier(0, i);
    [liste[i], liste[j]] = [liste[j], liste[i]];
  }
  return liste;
}

/**
 * Prépare les quatre propositions d'un item.
 * Reçoit : l'item et le générateur.
 * Renvoie : { propositions, nbNommees }. Les fausses sont prises dans les
 * candidats faux (table d'abord), dédoublonnées par développement, jugées
 * pour porter leur code et leur message ; puis complétées par des
 * bouche-trous de calcul si la table ne suffit pas.
 */
export function preparerChasse(item, hasard) {
  const nature = natureDe(item);
  const juste = reponseJuste(item);
  const cles = new Set([cleReponse(item, juste)]);
  const propositions = [{ id: 'juste', html: nature.html(item, juste), juste: true, reponse: juste, code: null, message: null }];

  // Une proposition fausse, si elle est bien fausse et nouvelle.
  const ajouter = (reponse) => {
    if (propositions.length > NB_FAUSSES) return;
    const cle = cleReponse(item, reponse);
    if (cles.has(cle)) return;
    const d = diagnostiquer(item, reponse);
    if (d.juste) return; // une « erreur » qui redonne la bonne réponse n'en est pas une
    cles.add(cle);
    propositions.push({
      id: `faux${propositions.length}`,
      html: nature.html(item, reponse),
      juste: false,
      reponse,
      code: d.code,
      message: d.code === 'CALCUL' ? MESSAGE_CHASSE_CALCUL : d.message,
    });
  };

  for (const r of candidatsFaux(item)) ajouter(r);
  const nbNommees = propositions.filter((p) => !p.juste && p.code !== 'CALCUL').length;
  // Le signe du premier décalage est tiré AVANT de savoir s'il servira, pour
  // que la suite du tirage ne dépende pas de la taille de la table.
  const signe = hasard.entier(0, 1) === 0 ? 1 : -1;
  for (const r of boucheTrous(item, juste, signe)) ajouter(r);

  return { propositions: melanger(propositions, hasard), nbNommees };
}

// ── Rendu ────────────────────────────────────────────────────────────────────

/**
 * Affiche les quatre propositions en boutons pleine largeur. Toucher
 * sélectionne ; Valider (le bouton de la page) confirme : deux gestes, pour
 * qu'un tapotement raté sur téléphone ne compte pas comme une réponse.
 * Après le jugement, apresVerdict annote chaque proposition sur place.
 * Reçoit : le conteneur et les propositions (de preparerChasse).
 * Renvoie : { lire() → réponse | null, focus(), apresVerdict(diagnostic) }.
 */
export function rendreChasse(conteneur, propositions) {
  conteneur.innerHTML = '';
  const liste = document.createElement('div');
  liste.className = 'propositions';
  liste.setAttribute('role', 'group');
  liste.setAttribute('aria-label', 'Propositions');

  let choisie = null;
  const blocs = new Map(); // proposition → { bloc, bouton, note }
  for (const p of propositions) {
    const bloc = document.createElement('div');
    bloc.className = 'proposition';
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'expression';
    bouton.innerHTML = p.html;
    bouton.setAttribute('aria-pressed', 'false');
    bouton.addEventListener('click', () => {
      choisie = p;
      for (const [q, b] of blocs) b.bouton.setAttribute('aria-pressed', String(q === p));
    });
    const note = document.createElement('p');
    note.className = 'annotation';
    note.hidden = true;
    bloc.append(bouton, note);
    blocs.set(p, { bloc, bouton, note });
    liste.append(bloc);
  }
  conteneur.append(liste);
  return {
    lire: () => (choisie ? choisie.reponse : null),
    focus: () => liste.querySelector('button').focus(),
    /** Nomme chaque proposition : la juste en vert, chaque fausse avec son message. */
    apresVerdict() {
      for (const [p, { bloc, note }] of blocs) {
        bloc.classList.add(p.juste ? 'juste' : 'faux');
        if (p === choisie) bloc.classList.add('choisie'); // la trace du choix de l'élève
        note.hidden = false;
        const prefixe = p === choisie ? 'Ton choix : ' : 'Celle-ci : ';
        note.textContent = p.juste ? 'C’est celle-ci.' : prefixe + p.message;
      }
    },
  };
}
