/*
  LE HASARD À GRAINE DE L'OLYMPIADE
  =================================
  Le même générateur que l'exerciseur de l'appli de la famille (olympiade/client/js/hasard.js,
  mulberry32, domaine public) : donnez-lui la même graine, il donne la même suite. Un exercice
  se rejoue donc à partir de son gabarit et de sa graine, et les essais rejouent toujours les
  mêmes tirages.
*/
export function creerHasard(graine = Math.floor(Math.random() * 4294967296)) {
  let etat = graine >>> 0;
  function suivant() {
    etat = (etat + 0x6d2b79f5) >>> 0;
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const h = {
    graine,
    // Un entier entre min et max compris.
    entier(min, max) { return min + Math.floor(suivant() * (max - min + 1)); },
    // Un entier entre min et max, jamais parmi ceux qu'on exclut.
    entierSauf(min, max, exclus) {
      const liste = Array.isArray(exclus) ? exclus : [exclus];
      let v;
      do v = h.entier(min, max); while (liste.includes(v));
      return v;
    },
    // Un élément de la liste.
    choisir(liste) { return liste[h.entier(0, liste.length - 1)]; },
    // Une copie mélangée de la liste.
    melanger(liste) {
      const copie = [...liste];
      for (let i = copie.length - 1; i > 0; i--) { const j = h.entier(0, i); [copie[i], copie[j]] = [copie[j], copie[i]]; }
      return copie;
    },
    // Un point à coordonnées entières, entre −6 et 6, différent de ceux qu'on exclut.
    point(exclus = []) {
      let p;
      do p = { x: h.entier(-6, 6), y: h.entier(-6, 6) }; while (exclus.some((q) => q.x === p.x && q.y === p.y));
      return p;
    },
  };
  return h;
}
