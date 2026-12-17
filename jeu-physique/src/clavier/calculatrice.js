/*
  LA CALCULATRICE ADOSSÉE À GIAC : LE CALCUL (17 décembre 2026, PROCHAINE-TRANCHE.md de 16 h 30, correctif B)
  ===========================================================================================================
  Une calculatrice EXACTE par défaut : 1/3 + 1/6 rend 1/2, √2 × √2 rend 2, cos(π/6) rend √3/2.
  Un bouton donne la valeur décimale. C'est Giac qui calcule (simplify, puis evalf) : il est déjà
  embarqué dans le jeu et marche hors ligne.

  Ce fichier ne contient que la logique, sans écran :
    - latexVersCalcul : le LaTeX de la case (MathLive) traduit pour Giac, avec π, cos, sin, tan en
      plus de ce que connaît le clavier des exercices (latex-vers-giac.js, qui les refuse exprès) ;
    - calculer : demande à Giac la valeur exacte et la valeur décimale ;
    - pourLEcran : l'écriture de Giac rendue lisible (√, ×, π) ;
    - calculatriceProposee : le défi la propose-t-il ?
  L'écran est Calculatrice.svelte. Vérifié par calculatrice.test.js, avec le vrai Giac.
*/

/**
 * Traduit le LaTeX d'une case en écriture pour Giac.
 * Reçoit : le LaTeX (« \frac{1}{3}+\frac{1}{6} », « \cos\left(\frac{\pi}{6}\right) »).
 * Renvoie : { ecriture } (« ((1)/(3))+((1)/(6)) ») ; ou { manque: "case-vide" } si rien n'est écrit.
 * La traduction va des morceaux les plus intérieurs vers l'extérieur : une fraction dans une
 * racine dans une fraction se traduit couche par couche.
 */
export function latexVersCalcul(latex) {
  let t = String(latex ?? "").replace(/\\placeholder\{\}/g, "").trim();
  if (t === "") return { manque: "case-vide" };
  t = t.replace(/\{,\}/g, ".").replace(/,/g, ".")
    .replace(/\\left\(/g, "(").replace(/\\right\)/g, ")").replace(/\\left|\\right/g, "")
    .replace(/\\times|\\cdot/g, "*").replace(/\\div/g, "/")
    .replace(/\\pi/g, " pi ").replace(/\\(cos|sin|tan)/g, " $1 ").replace(/\\operatorname\{(cos|sin|tan)\}/g, " $1 ");
  // Couche par couche : les morceaux sans accolade à l'intérieur d'abord.
  for (let tour = 0; tour < 50; tour++) {
    const avant = t;
    t = t.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))")
      .replace(/\\sqrt\{([^{}]*)\}/g, "sqrt($1)")
      .replace(/\^\{([^{}]*)\}/g, "^($1)");
    if (t === avant) break;
  }
  t = t.replace(/[{}]/g, "").replace(/\s+/g, " ").trim();
  // Les produits sous-entendus : « 2pi », « 2 sqrt(2) », « 3(1+2) », « )( ».
  t = t.replace(/(\d|\))\s*(?=pi|sqrt|cos|sin|tan|\()/g, "$1*").replace(/(pi)\s*(?=\d|\(|pi|sqrt|cos|sin|tan)/g, "$1*").replace(/\s+/g, "");
  return { ecriture: t };
}

/** Le premier morceau de la réponse de Giac : il ajoute parfois « =0.866… » après la valeur exacte. */
const premierMorceau = (reponse) => String(reponse ?? "").split("=")[0].trim();

/**
 * Calcule une écriture avec Giac.
 * Reçoit : l'écriture (« 1/3+1/6 ») ; demander, une fonction (commande) → promesse de la réponse
 *          (demanderAGiac dans le jeu ; le vrai Giac sous Node dans les essais).
 * Renvoie : { exacte, decimale } (« 1/2 », « 0.5 ») ; ou { erreur } si Giac ne sait pas le lire.
 */
export async function calculer(ecriture, demander) {
  const exacte = premierMorceau(await demander("simplify(" + ecriture + ")"));
  if (exacte === "" || /error|erreur|undef/i.test(exacte)) return { erreur: "Ce calcul ne se lit pas." };
  const decimale = premierMorceau(await demander("evalf(" + ecriture + ")"));
  return { exacte, decimale };
}

/**
 * L'écriture de Giac, lisible à l'écran : √ pour sqrt, × pour *, π pour pi, la virgule décimale.
 * « sqrt(3)/2 » → « √(3)/2 » ; « 0.866025403784 » → « 0,866025403784 ».
 */
export function pourLEcran(ecriture) {
  return String(ecriture).replace(/sqrt\((\d+)\)/g, "√$1").replace(/sqrt/g, "√").replace(/\*/g, " × ").replace(/\bpi\b/g, "π").replace(/(\d)\.(\d)/g, "$1,$2");
}

/**
 * Le défi propose-t-il la calculatrice ? La clé « calculatrice » de la fiche décide (true ou
 * false) ; sans elle, un défi « nombre » (un calcul) la propose, les autres non. L'auteur la retire
 * là où le calcul mental est le but (calculatrice: false).
 */
export function calculatriceProposee(defi) {
  if (typeof defi?.calculatrice === "boolean") return defi.calculatrice;
  return defi?.type === "nombre";
}
