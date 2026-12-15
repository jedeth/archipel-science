/*
  LE SERVICE WORKER D'ARRÊT
  =========================
  Route A, tranche H1 (15/12/2026). Conception :
  olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md, § 5.11.

  Si le service worker de la copie se révélait défaillant (une version cassée qui reste sur les
  appareils), on met celui-ci en ligne à sa place : « npm run hors-ligne:arret » dans jeu-physique/,
  après le build. Chaque appareil le reçoit à sa prochaine visite en ligne. Il prend la main tout
  de suite, efface les copies, se désinscrit, et n'intervient sur aucune requête : la page suivante
  vient du réseau, comme avant la route A.

  Il ne recharge PAS les pages ouvertes : elles réinscriraient le service worker du site à chaque
  chargement, et celui-ci les rechargerait sans fin. Une page rattachée le réinscrit quand même à
  chaque chargement (le navigateur reprend l'inscription) : il lui répond « arret », sans fetch
  (tout va au réseau), et nettoie de nouveau.
*/

self.addEventListener("install", () => {
  self.skipWaiting();
});

// Efface les copies et désinscrit le service worker du site.
async function nettoyer() {
  for (const nom of await caches.keys()) {
    if (nom.startsWith("archipel-copie-")) await caches.delete(nom);
  }
  await self.registration.unregister();
}

self.addEventListener("activate", (evenement) => {
  evenement.waitUntil(nettoyer());
});

// Une page rattachée réinscrit « ./sw.js » à chaque chargement, et le navigateur reprend alors
// l'inscription qui se défaisait (relecture de H1, point 4). Quand elle demande « état ? », on lui
// répond « arret » (elle ne dit pas « Prêt ») et on nettoie de nouveau.
self.addEventListener("message", (evenement) => {
  if (evenement.data?.sorte !== "etat?") return;
  evenement.ports?.[0]?.postMessage({ sorte: "arret" });
  evenement.waitUntil(nettoyer());
});
