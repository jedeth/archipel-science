// Les cartes du primaire rejoignent leur île, rangées dans l'ordre des étapes du parcours.
for (const [id, cartes] of Object.entries(PRIMAIRE)) {
  const ile = [MATHS, PHYSIQUE, CHIMIE, MACHINES].map((s) => s[id]).find(Boolean);
  const rang = (c) => ile.etapes.findIndex((e) => e[0] === c.t);
  for (const c of cartes) c.neuf = true;
  ile.cartes = [...ile.cartes, ...cartes].sort((a, b) => rang(a) - rang(b));
}

// Les anciennes cartes du primaire prennent leur dessin du cran 2. Le dessin à plat reste dans « plat », pour l'atelier de dessin.
for (const [id, figures] of Object.entries(REMONTE)) {
  const ile = [MATHS, PHYSIQUE, CHIMIE, MACHINES].map((s) => s[id]).find(Boolean);
  for (const [titre, f] of Object.entries(figures)) {
    const c = ile.cartes.find((x) => x.t === titre);
    if (!c) throw new Error("carte à redessiner introuvable : " + id + " · " + titre);
    c.plat = c.f; c.f = f; c.remonte = true;
  }
}
