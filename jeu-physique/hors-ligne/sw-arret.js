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
  chargement, et celui-ci les rechargerait sans fin.
*/

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (evenement) => {
  evenement.waitUntil((async () => {
    for (const nom of await caches.keys()) {
      if (nom.startsWith("archipel-copie-")) await caches.delete(nom);
    }
    await self.registration.unregister();
  })());
});
