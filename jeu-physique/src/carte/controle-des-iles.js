/*
  CONTRÔLER CE QU'UNE ÎLE APPORTE À LA CARTE
  ==========================================
  Chaque île posée sur la carte le 4 décembre 2026 a deux fichiers dans src/carte/iles/ :
    <île>.js        : RESUMES et PICTOS de ses étapes du primaire ;
    <île>.suite.js  : RESUMES de ses autres étapes (collège, lycée), encore en construction.
  Ce fichier dit si un résumé et un pictogramme sont bien écrits. Les essais (carte.test.js)
  et l'outil des rédacteurs (outils/moule/verifier.mjs) s'en servent.

  Logique pure : rien ici ne touche à l'écran.
*/

// Ce qu'un pictogramme a le droit de contenir (voir pictos.js).
const BALISES = ["g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon"];
const ATTRIBUTS = ["class", "d", "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry", "width", "height", "points", "transform", "opacity"];
const CLASSES = ["t", "p", "e", "c"];

/**
 * Contrôle le résumé d'une étape (le texte de sa fiche, sur la carte).
 * Reçoit : texte, le résumé.
 * Renvoie : la liste des erreurs (vide si tout va bien).
 */
export function controlerLeResume(texte) {
  if (typeof texte !== "string") return ["le résumé manque"];
  const erreurs = [];
  if (texte.length <= 80) erreurs.push("résumé trop court (" + texte.length + " caractères, il en faut plus de 80)");
  if (texte.length >= 260) erreurs.push("résumé trop long (" + texte.length + " caractères, il en faut moins de 260)");
  if (!texte.includes("?")) erreurs.push("le résumé doit poser une question");
  if (/[—–→←⇒]/.test(texte)) erreurs.push("signe interdit (tiret long ou flèche)");
  if (/ {2}/.test(texte) || texte !== texte.trim()) erreurs.push("espaces en trop");
  return erreurs;
}

/**
 * Contrôle un pictogramme : un petit dessin de 24 sur 24, fait de formes simples.
 * Reçoit : svg, le texte du dessin.
 * Renvoie : la liste des erreurs (vide si tout va bien).
 */
export function controlerLePicto(svg) {
  if (typeof svg !== "string" || svg.trim() === "") return ["le pictogramme manque"];
  const erreurs = [];
  const pile = [];
  const motif = /<(\/?)([a-zA-Z]+)((?:\s+[a-zA-Z][a-zA-Z0-9:-]*="[^"<>]*")*)\s*(\/?)>/g;
  let trouve;
  let fin = 0;
  let formes = 0;
  while ((trouve = motif.exec(svg)) !== null) {
    if (svg.slice(fin, trouve.index).trim() !== "") erreurs.push("texte ou balise mal écrite");
    fin = motif.lastIndex;
    const [, ferme, balise, attributs, seule] = trouve;
    if (!BALISES.includes(balise)) erreurs.push("balise <" + balise + "> non permise");
    if (ferme) {
      if (pile.pop() !== balise) erreurs.push("balise </" + balise + "> qui ne ferme rien");
      continue;
    }
    let classe = null;
    for (const [, nom, valeur] of attributs.matchAll(/\s+([a-zA-Z][a-zA-Z0-9:-]*)="([^"]*)"/g)) {
      if (!ATTRIBUTS.includes(nom)) erreurs.push("attribut « " + nom + " » non permis");
      if (nom === "class") classe = valeur;
    }
    if (balise !== "g") {
      formes += 1;
      // Chaque forme porte une classe, une seule : c'est elle qui lui donne sa couleur.
      if (!CLASSES.includes(classe)) erreurs.push("chaque forme porte une seule classe : t, p, e ou c");
    }
    if (!seule) pile.push(balise);
  }
  if (svg.slice(fin).trim() !== "") erreurs.push("texte ou balise mal écrite à la fin");
  if (pile.length > 0) erreurs.push("balise <" + pile.at(-1) + "> jamais fermée");
  if (formes === 0) erreurs.push("aucune forme");
  if (formes > 9) erreurs.push("trop de formes (" + formes + ", 9 au plus) : un pictogramme se lit en tout petit");
  if (svg.length > 700) erreurs.push("dessin trop long (" + svg.length + " caractères, 700 au plus)");
  return erreurs;
}
