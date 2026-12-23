// client/js/defis.js — les défis rangés dans une progression : leurs parties et leurs records.
//
// (23/12/2026, le retrait de l'ancienne appli : PROCHAINE-TRANCHE.md § 7.) Le défi chronométré est parti avec la
// page des exercices (defi.js) ; ses parties et ses records restent dans les progressions des enfants (rien
// n'est effacé), et la page du parent les montre encore (suivi.js). Cette lecture, sortie de defi.js, est tout
// ce qu'il en reste ; sans elle, la page du parent chargeait l'écran du défi et celui de la saisie.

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
