# SDD ledger — plan: docs/superpowers/plans/2026-10-13-tranche-5-mode-defi.md

Pre-flight:
- T1→T4 : `choisirItem(progression, hasard, { niveaux, historique })` produit en T1, consommé par lancerDefi (T4) avec `niveaux: [niveau], historique: defi.joues`. Cohérent.
- T2→T3/T4 : `creerDefi` → `{ niveau, position, justes, items, gele, fini, joues }` ; `avancer/reussir/rater/reprendre/arreter` mutations en place ; T3 lit `position`, `gele`, `fini` ; T4 lit `joues`, `justes`, `items`. Cohérent.
- T3→T4 : `rendreScene(conteneur, defi, stade)` → svg ; `mettreAJourScene(svg, defi)` ; T4 les appelle avec ces signatures. Cohérent.
- T3 : `corpsDragon(stade)` (creature.js) consommé par `dessinerScene` ; `dessinerDragon` le réutilise sans changer sa sortie. Cohérent.
- T4 : `saisie.js` consomme CONFIG (adaptatif), trous/tuiles/chasse, moteur ; interface.js et defi.js le consomment. Couche `saisie ← defi ← interface`. Cohérent.
- T4→T5 : ids `defi-*`, bouton `.niveau .defi`, textes « Reprendre le défi », « Nouveau record ! », « Tu as arrêté après … », « Le monstre est arrivé après … » : identiques entre le cycle et le script. Cohérent.
- Aucun conflit.
Task 1: complete (commits a8a19ee..76d8760, tests: npm test → # duration_ms 8339.224116)
Task 2: Ruling: la simulation « élève parfait à 2 s » ne finissait jamais avec DEFI_PLANCHER_SECONDES = 3 (un recul par réponse compense un pas toutes les 3 s) — plancher abaissé à 1,5 s, sous tout temps de réponse humain plausible (la chasse se joue en 2 à 3 s) ; la conception disait 3 s — coût si faux : la fin de partie est plus serrée pour un très bon élève ; réglable dans CONFIG.
Task 2: complete (commits 76d8760..c899f77, tests: npm test → # duration_ms 6555.426854)
Task 3: complete (commits c899f77..09e6f0c, tests: npm test → # duration_ms 6668.195368)
Task 4: complete (commits 09e6f0c..208fc4e, tests: npm test → # duration_ms 7807.573151)
Task 5: Ruling: à l'écran, une partie arrêtée par l'élève affichait le monstre « arrivé » (flamme, libellé « Le monstre est arrivé. ») alors qu'il était au départ — `etatMonstre`/`libelleScene` distinguent l'arrivée (position ≥ distance) de l'arrêt (monstre endormi, « Partie arrêtée. ») ; tests ajustés — coût si faux : aucun (texte et dessin).
Task 5: Ruling: à l'arrivée, le monstre (X_ARRIVEE 236) recouvrait la flamme du dragon — X_ARRIVEE 186 et flamme redessinée entre les deux — coût si faux : purement visuel, vérifié sur les captures.
Task 5: note : le script verif-t5.mjs (scratchpad) joue le niveau 3 (les niveaux 1 à 3 sont maîtrisés dans la progression de test, donc trois boutons « Défi ») et calcule la réponse juste depuis l'énoncé ; 16 captures, aucune erreur console, pas de défilement horizontal, aucun minuteur après la fin.
Task 5: complete (commits 208fc4e..625a2f4, tests: npm test → # duration_ms 6647.54607)
Final review: relecteur neuf (opus) — à fusionner après corrections ; 0 critique, 3 importants, 8 mineurs.
Final: fixed le minuteur réarmé à chaque bonne réponse (élève < délai → monstre jamais arrivé) — vérifié par verif-t5b.mjs (scratchpad, Playwright : le monstre avance 1,8 s après le lancement malgré une bonne réponse) RED→GREEN, suite 267/267 ; conception §2 corrigée.
Final: fixed lancer un défi sur un autre niveau perdait la partie en cours ; le bouton disparaissait si la maîtrise baissait — verif-t5b.mjs (partie du niveau 3 enregistrée au lancement du niveau 2 ; « Reprendre le défi ») RED→GREEN, suite 267/267.
Final: fixed un 409 à la fin d'une partie effaçait la partie et écrivait sur l'écran calme — verif-t5b.mjs (version du serveur gagnante ET partie rejouée dessus, écran calme intact) RED→GREEN, suite 267/267.
Final: minor (deferred): la durée enregistrée compte le temps suspendu (autre écran, onglet caché), la conception dit « hors gel ».
Final: minor (deferred): à la fin, le focus va sur « Rejouer » : un Entrée répété relance sans voir le panneau ; mettre le focus sur le texte de fin.
Final: minor (deferred): accessibilité : l'aria-label de la scène n'est pas annoncé ; focus perdu après une bonne réponse ; compteur réécrit dans une zone aria-live.
Final: minor (deferred): la chaîne « N bonne(s) réponse(s) » écrite deux fois dans defi.js.
Final: minor (deferred): titres de tests : « le monstre est à la distance » (il est au départ) ; « (Review Focus 1) » sur un test qui ne porte pas sur le minuteur.
Final: minor (deferred): « Nouveau record ! » avec 0 bonne réponse à la première partie.
Final: minor (deferred): la conception nomme --monstre-corps/--monstre-corne, `elements`, `respiration` ; le code dit --monstre/--monstre-sombre, `section`, `trottine`.
Final: Ruling: importer une progression pendant qu'un défi est suspendu laisse le défi sur l'ancienne progression — cas marginal, non traité — coût si faux : une partie enregistrée sur la progression importée, par enregistrerPartie, qui lit etat.progression au moment de la fin (donc la nouvelle) ; acceptable.
Final: Ruling: Entrée tenue appuyée qui saute la correction — comportement du mode calme, antérieur à la tranche — coût si faux : aucun nouveau.
Final: Ruling: revenir à l'écran repartait sur un délai complet — désormais le temps restant est gardé (corrigé avec le point 1) — coût si faux : aucun.
Final: Ruling: rendu visuel vérifié par 16 captures Playwright (clair, sombre), pas par le relecteur — coût si faux : un défaut visuel non vu ; les captures ont été lues.
Final: Ruling: pas de bascule de thème data-theme, seulement prefers-color-scheme — hors tranche, comme depuis la tranche 1.
