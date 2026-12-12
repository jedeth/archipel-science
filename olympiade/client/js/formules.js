// client/js/formules.js — dessiner racines et fractions, écrire et lire les nombres.
//
// Rôle : la physique écrit des formules que l'algèbre n'écrivait pas :
// t = √(2z/g), v = √(2·g·z), z = ½·g·t². Pas de MathJax (zéro dépendance) :
// une racine est un <span> avec une barre en haut (CSS), une fraction est un
// numérateur empilé sur un dénominateur. Ce module fabrique ce HTML à partir
// d'un MOTIF, la même liste de jetons que les formes de factorisation
// (trous.js) : des textes, des trous ('$a'), un exposant ('²'), et deux
// jetons nouveaux, des objets : { racine: [jetons] } et
// { frac: { num: [jetons], den: [jetons] } }, qu'on peut emboîter.
//
// Deux usages :
//   · motifHtml : une chaîne HTML, pour un bouton de forme (les trous sont des
//     cases □), une proposition de la chasse l'erreur ou une correction (les
//     trous sont remplis par leurs valeurs) ;
//   · rendreJeton : le même dessin dans le DOM, mais l'intérieur est rendu par
//     l'appelant (trous.js y met de vrais champs de saisie).
// Et les nombres : la physique en calcule (44,1 m), avec une virgule, le
// moins typographique, et un nombre de chiffres significatifs.
// À lire après natures.js, avant gabarits-physique.js.

import { MOINS } from './moteur.js';

/** Échappe ce qu'il faut pour qu'un texte soit du HTML inoffensif. */
function echapper(texte) {
  return String(texte).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Le nombre tel qu'on l'écrit : « −3 », « 44,1 ». */
function nombreHtml(n) {
  return formaterNombre(n);
}

/**
 * Le HTML d'un motif.
 * Reçoit : la liste de jetons, et des options :
 *   valeurs : { nom: nombre } pour remplir les trous (sinon chaque trou est une case) ;
 *   trou    : le glyphe de la case, '□' par défaut.
 * Renvoie : une chaîne HTML.
 * Avec des valeurs, deux simplifications d'écriture : un coefficient 1 suivi
 * d'un point disparaît (« 1·y » devient « y »), et une fraction dont le
 * dénominateur n'est qu'un trou valant 1 n'affiche que son numérateur
 * (« 2·y / 1 » devient « 2·y »). Sans valeurs, rien ne s'efface : l'élève
 * doit voir chaque case à remplir.
 */
export function motifHtml(motif, { valeurs = null, trou = '□' } = {}) {
  let html = '';
  for (let i = 0; i < motif.length; i++) {
    const jeton = motif[i];
    if (typeof jeton === 'string') {
      if (jeton.startsWith('$')) {
        const nom = jeton.slice(1);
        if (valeurs && valeurs[nom] !== undefined) {
          // « 1· » s'efface : on saute aussi le point qui suit.
          if (valeurs[nom] === 1 && motif[i + 1] === '·') { i++; continue; }
          html += nombreHtml(valeurs[nom]);
        } else {
          html += `<span class="case">${echapper(trou)}</span>`;
        }
      } else if (jeton === '²') {
        html += '<sup>2</sup>';
      } else {
        html += echapper(jeton.replace(/-/g, MOINS));
      }
    } else if (jeton && Array.isArray(jeton.racine)) {
      html += `<span class="racine"><span class="radicande">${motifHtml(jeton.racine, { valeurs, trou })}</span></span>`;
    } else if (jeton && jeton.frac) {
      const { num, den } = jeton.frac;
      // Un dénominateur réduit à un trou valant 1 : la fraction n'en est plus une.
      const denUn = den.length === 1 && typeof den[0] === 'string' && den[0].startsWith('$') && valeurs && valeurs[den[0].slice(1)] === 1;
      if (denUn) html += motifHtml(num, { valeurs, trou });
      else html += `<span class="frac"><span class="num">${motifHtml(num, { valeurs, trou })}</span><span class="den">${motifHtml(den, { valeurs, trou })}</span></span>`;
    } else {
      throw new Error(`Jeton inconnu : ${JSON.stringify(jeton)}`);
    }
  }
  return html;
}

/**
 * Dessine un jeton objet (racine ou fraction) dans le DOM.
 * Reçoit : l'élément cible, le jeton, et rendreInterieur(element, jetons),
 *          la fonction de l'appelant qui remplit l'intérieur (c'est elle qui
 *          sait faire un vrai trou de saisie).
 * Renvoie : rien ; lève sur un jeton inconnu.
 * Les classes sont les mêmes que dans motifHtml : une seule feuille de style.
 */
export function rendreJeton(cible, jeton, rendreInterieur) {
  if (jeton && Array.isArray(jeton.racine)) {
    const racine = document.createElement('span');
    racine.className = 'racine';
    const radicande = document.createElement('span');
    radicande.className = 'radicande';
    racine.append(radicande);
    cible.append(racine);
    rendreInterieur(radicande, jeton.racine);
  } else if (jeton && jeton.frac) {
    const frac = document.createElement('span');
    frac.className = 'frac';
    const num = document.createElement('span');
    num.className = 'num';
    const den = document.createElement('span');
    den.className = 'den';
    frac.append(num, den);
    cible.append(frac);
    rendreInterieur(num, jeton.frac.num);
    rendreInterieur(den, jeton.frac.den);
  } else {
    throw new Error(`Jeton inconnu : ${JSON.stringify(jeton)}`);
  }
}

/**
 * Arrondit à n chiffres significatifs.
 * Reçoit : un nombre et n (entier ≥ 1). Renvoie : un nombre (0 reste 0).
 * toPrecision donne une chaîne (parfois en notation « e ») ; Number la relit.
 */
export function arrondirSignificatif(x, n) {
  if (x === 0) return 0;
  return Number(x.toPrecision(n));
}

/**
 * Écrit un nombre à la française.
 * Reçoit : un nombre et, facultatif, un nombre de chiffres significatifs.
 * Renvoie : du texte : virgule décimale, moins typographique, pas de zéro
 *           inutile (« 3 », pas « 3,0 »).
 */
export function formaterNombre(x, chiffres = null) {
  const valeur = chiffres === null ? x : arrondirSignificatif(x, chiffres);
  return String(valeur).replace('.', ',').replace('-', MOINS);
}

/**
 * Lit un nombre tapé par l'élève.
 * Reçoit : le texte brut du champ.
 * Renvoie : le nombre, ou null si ce n'est pas un nombre (vide, lettres, deux
 *           virgules…). Virgule ou point acceptés, moins typographique aussi,
 *           espaces des milliers ignorées.
 */
export function lireNombre(texte) {
  // Les espaces (dont les insécables des milliers, « 2 500 ») s'ignorent ; la virgule vaut point.
  const propre = String(texte).replace(/[\s\u00a0\u202f]/g, '').replace(MOINS, '-').replace(',', '.');
  if (!/^-?(\d+(\.\d*)?|\.\d+)$/.test(propre)) return null;
  return Number(propre);
}

/** Le plus grand diviseur commun de deux entiers (valeurs absolues). pgcd(n, 0) = n. */
export function pgcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) [x, y] = [y, x % y];
  return x;
}

/**
 * Réduit une fraction num/den.
 * Reçoit : deux entiers. Renvoie : { num, den } réduits, le signe porté par le
 * numérateur, 0 écrit 0/1. Un dénominateur nul est rendu tel quel : on ne
 * divise jamais par zéro, et une telle « fraction » ne sera égale à aucune
 * réponse attendue.
 */
export function fractionReduite(num, den) {
  if (den === 0) return { num, den };
  if (num === 0) return { num: 0, den: 1 };
  const d = pgcd(num, den);
  const signe = den < 0 ? -1 : 1;
  return { num: (signe * num) / d, den: (signe * den) / d };
}
