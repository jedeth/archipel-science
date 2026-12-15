/*
  UN FAUX CANEVAS, POUR LES ESSAIS SEULEMENT (14 décembre 2026)
  =============================================================
  Les essais tournent sans écran : il n'y a pas de vrai canevas pour dessiner. Ce faux canevas
  accepte tout ce qu'un dessin lui demande (tracer, remplir, écrire), sans rien dessiner, et note
  deux choses qu'on peut vérifier ensuite :
    - un nombre qui n'en est pas (NaN, l'infini) passé à une commande : signe d'un calcul raté ;
    - chaque texte écrit, avec sa place et sa taille : un texte qui sort de la vue est coupé.
  La largeur d'un texte est estimée (un peu plus de la moitié de la taille de la police par
  lettre) : l'essai repère un texte franchement trop long, pas un pixel de trop.
  Utilisé par les essais des modes ajoutés le 14 décembre 2026 (circuit-lois.test.js…). Le jeu,
  lui, n'importe jamais ce fichier.
*/

// La taille de la police, lue dans « bold 12px system-ui, sans-serif ».
const tailleDe = (police) => Number(/(\d+(?:\.\d+)?)px/.exec(police ?? "")?.[1] ?? 12);
// La largeur estimée d'un texte, en pixels.
export const largeurEstimee = (texte, police) => String(texte).length * tailleDe(police) * (/bold/.test(police ?? "") ? 0.6 : 0.56);

export function fauxCanevas() {
  const textes = [], fautes = [];
  const etat = { font: "12px system-ui, sans-serif", textAlign: "start", lineWidth: 1, globalAlpha: 1, fillStyle: "#000", strokeStyle: "#000", lineDashOffset: 0, lineCap: "butt", lineJoin: "miter" };
  const pile = [];
  const verifier = (nom, args) => {
    for (const a of args) if (typeof a === "number" && !Number.isFinite(a)) fautes.push(nom + " : un nombre qui n'en est pas (" + a + ")");
  };
  return new Proxy({}, {
    get(_, cle) {
      if (cle === "textes") return textes;
      // Les fautes, et les textes qui sortent de la vue (largeur L, hauteur H).
      if (cle === "erreurs") return (L, H) => [...fautes, ...textes.filter((t) => {
        const w = largeurEstimee(t.texte, t.police), taille = tailleDe(t.police);
        const gauche = t.alignement === "center" ? t.x - w / 2 : t.alignement === "right" || t.alignement === "end" ? t.x - w : t.x;
        return gauche < 0 || gauche + w > L || t.y - 0.8 * taille < 0 || t.y > H - 1;
      }).map((t) => "texte hors de la vue : « " + t.texte + " » en " + Math.round(t.x) + ", " + Math.round(t.y))];
      if (cle === "measureText") return (t) => ({ width: largeurEstimee(t, etat.font) });
      if (cle === "createRadialGradient" || cle === "createLinearGradient") return (...args) => { verifier(cle, args); return { addColorStop() {} }; };
      if (cle === "fillText" || cle === "strokeText") return (t, x, y) => { verifier(cle, [x, y]); if (cle === "fillText") textes.push({ texte: String(t), x, y, alignement: etat.textAlign, police: etat.font }); };
      if (cle === "save") return () => pile.push({ ...etat });
      if (cle === "restore") return () => Object.assign(etat, pile.pop() ?? {});
      if (cle === "setLineDash") return () => {};
      if (cle in etat) return etat[cle];
      return (...args) => verifier(String(cle), args);
    },
    set(_, cle, valeur) { etat[cle] = valeur; return true; },
  });
}

// Les outils qu'Atelier.svelte prête au dessin d'un monde, refaits à l'identique pour les textes.
export function outilsFactices(LARGEUR, HAUTEUR) {
  return {
    ecrireLesLignes(ctx, lignes) {
      ctx.save(); ctx.textAlign = "right"; ctx.font = "bold 12px system-ui, sans-serif";
      lignes.forEach((ligne, rang) => ctx.fillText(ligne, LARGEUR - 10, 18 + 17 * rang));
      ctx.restore();
    },
    ecrireLeNom(ctx, nom, x, y, rayon, bas = HAUTEUR - 2) {
      ctx.font = "12px system-ui, sans-serif";
      const demi = ctx.measureText(nom).width / 2 + 4;
      let yNom = y + rayon + 15;
      if (yNom > bas) yNom = y - rayon - 7;
      ctx.textAlign = "center";
      ctx.fillText(nom, Math.min(LARGEUR - demi, Math.max(demi, x)), yNom);
    },
    fleche(ctx, x1, y1, x2, y2) { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); },
    jauge(ctx, j) { if (j) ctx.fillText(String(j.unite), 38, 61); },
  };
}
