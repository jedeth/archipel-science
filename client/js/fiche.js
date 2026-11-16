// client/js/fiche.js — la fiche du modèle, en HTML.
//
// Rôle : la fiche est ce qu'on relit en trente secondes quand on a oublié une
// loi (brief §6.1). Pas un cours : les hypothèses, les trois lois (la
// troisième avec « voir le calcul », une lucarne : une loi nouvelle obtenue par
// deux gestes connus), le tableau des grandeurs et de leurs unités, les ordres
// de grandeur, la lucarne de Galilée, et les gestes que le modèle réclame,
// chacun cliquable vers son atelier.
//
// Ce module FABRIQUE le HTML (une chaîne, testable en Node) ; interface.js
// l'insère, branche les boutons des gestes, et fait défiler jusqu'à une ancre
// quand un échec de lecture ouvre la fiche « à l'endroit utile ». Le contenu
// vient de client/donnees/chute_libre.js : rien n'est écrit ici en dur, sauf
// le schéma.
//
// À lire après physique.js ; interface.js s'en sert.

import { CHUTE_LIBRE } from '../donnees/chute_libre.js';

/** L'id HTML d'une ancre de la fiche : « loi-z » → « fiche-loi-z ». */
export const idAncre = (ancre) => `fiche-${ancre}`;

/**
 * Le petit schéma : un objet en haut, sa trajectoire pointillée vers le bas,
 * l'axe z orienté vers le bas avec son origine au départ, et g. Couleurs par
 * variables CSS (classes, voir style.css) : il suit le thème clair ou sombre.
 */
export function schemaSvg() {
  return `<svg class="schema-chute" viewBox="0 0 200 150" role="img" aria-label="Un objet lâché tombe le long de l’axe z, orienté vers le bas ; g est dirigé vers le bas.">
  <line class="axe" x1="60" y1="16" x2="60" y2="138" />
  <polygon class="axe-fleche" points="55,130 65,130 60,140" />
  <text class="etiquette" x="44" y="22">0</text>
  <text class="etiquette" x="44" y="138">z</text>
  <line class="trajet" x1="110" y1="26" x2="110" y2="120" />
  <circle class="objet" cx="110" cy="22" r="8" />
  <line class="vecteur" x1="150" y1="50" x2="150" y2="92" />
  <polygon class="vecteur-fleche" points="144,88 156,88 150,100" />
  <text class="etiquette" x="160" y="80">g</text>
</svg>`;
}

/** Échappe les caractères qui ont un sens en HTML (les textes viennent d'un fichier qu'un professeur modifie). */
function texte(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Une liste à puces de textes. */
const liste = (lignes) => `<ul>${lignes.map((l) => `<li>${texte(l)}</li>`).join('')}</ul>`;

/**
 * La fiche entière.
 * Reçoit : le modèle (chute_libre.js par défaut) et { nomDuGeste(code) }, pour
 *          écrire le nom d'un geste comme l'onglet Gestes l'écrit.
 * Renvoie : une chaîne HTML. Chaque partie a un id (idAncre) : « hypotheses »,
 *           « loi-v », « loi-z », « loi-v2 », « unites », « ordres », « galilee », « gestes ».
 *           Les gestes sont des boutons data-geste="CODE".
 */
export function ficheHtml(modele = CHUTE_LIBRE, { nomDuGeste = (code) => code } = {}) {
  const { fiche } = modele;
  // Une fiche « à sections » (Pythagore, tranche 15) : des titres et des lignes, rien d'autre.
  if (fiche.sections) return ficheASections(modele, nomDuGeste);
  const lois = fiche.lois.map((loi) => {
    // La troisième loi a son « d'où vient-elle ? » : un <details> natif, qui
    // s'ouvre au toucher sans une ligne de JavaScript.
    const origine = loi.calcul
      ? `<p class="fiche-origine">${texte(loi.origine)}</p><details><summary>Voir le calcul</summary><ol>${loi.calcul.map((l) => `<li>${texte(l)}</li>`).join('')}</ol></details>`
      : '';
    return `<div class="fiche-loi" id="${idAncre(loi.ancre)}"><p class="expression">${texte(loi.ecriture)}</p><p>${texte(loi.lecture)}</p>${origine}</div>`;
  }).join('');
  const lignesGrandeurs = fiche.grandeurs
    .map((g) => `<tr><th scope="row">${texte(g.lettre)}</th><td>${texte(g.nom)}</td><td>${texte(g.unite)}</td></tr>`)
    .join('');
  const gestes = modele.gestes
    .map((code) => `<li><button type="button" class="fiche-geste" data-geste="${code}">${texte(nomDuGeste(code))}</button></li>`)
    .join('');
  return `<div class="fiche">
  <h2>${texte(modele.nom)}</h2>
  ${schemaSvg()}
  <section id="${idAncre('hypotheses')}"><h3>Hypothèses</h3>${liste(fiche.hypotheses)}</section>
  <section><h3>Lois</h3>${lois}</section>
  <section id="${idAncre('unites')}"><h3>Grandeurs et unités</h3>
    <table class="valeurs fiche-grandeurs"><thead><tr><th scope="col">Lettre</th><th scope="col">Grandeur</th><th scope="col">Unité</th></tr></thead><tbody>${lignesGrandeurs}</tbody></table>
  </section>
  <section id="${idAncre('ordres')}"><h3>Ordres de grandeur</h3>${liste(fiche.ordres_de_grandeur)}<p class="fiche-conseil">${texte(fiche.conseil)}</p></section>
  <section id="${idAncre('galilee')}"><h3>La lucarne de Galilée</h3>${liste(fiche.galilee)}</section>
  <section id="${idAncre('gestes')}"><h3>Les gestes de ce modèle</h3><p>Touche un geste pour t’y entraîner.</p><ul class="fiche-liste-gestes">${gestes}</ul></section>
</div>`;
}

/**
 * Une fiche faite de sections génériques (client/donnees/pythagore.js) : chacune
 * { ancre, titre, lignes }, puis les gestes du modèle en boutons, comme la chute libre.
 * Reçoit : le modèle et nomDuGeste. Renvoie : une chaîne HTML.
 */
function ficheASections(modele, nomDuGeste) {
  const sections = modele.fiche.sections
    .map((s) => `<section id="${idAncre(s.ancre)}"><h3>${texte(s.titre)}</h3>${liste(s.lignes)}</section>`)
    .join('');
  const gestes = modele.gestes
    .map((code) => `<li><button type="button" class="fiche-geste" data-geste="${code}">${texte(nomDuGeste(code))}</button></li>`)
    .join('');
  return `<div class="fiche">
  <h2>${texte(modele.nom)}</h2>
  ${sections}
  <section id="${idAncre('gestes')}"><h3>Les gestes de ce modèle</h3><p>Touche un geste pour t’y entraîner.</p><ul class="fiche-liste-gestes">${gestes}</ul></section>
</div>`;
}
