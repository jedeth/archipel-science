# Registre d'exécution — tranche 2 (plan : docs/superpowers/plans/2026-10-11-tranche-2-tuiles-chasse-engin.md)

> Copie du registre tenu pendant l'exécution en direct, le 11/10/2026. Les « Ruling » sont les décisions prises sans Jérôme ; les « minor (deferred) » les points de relecture laissés tels quels.
Branche tranche-2 créée en place depuis main (75f9c2f), sans worktree : dépôt sans travail en cours, même choix qu'en tranche 1.
Pre-flight (interfaces partagées) :
- T1 → T3/T4 : diagnostiquer(item, tableau de facteurs) consommé par les tuiles (lire) et par la chasse (jugement des candidats) : cohérent.
- T2 → T3/T4 : candidatsFaux(item) rend des polynômes (dév.) ou {forme, coefficients} (fact.) ; T3 les découpe en termes/facteurs via assembler, T4 les juge : cohérent.
- T3 → T6, T8 : preparerTuiles(item, hasard, {maxDistracteurs}) → {tuiles} ; rendreTuiles(conteneur, tuiles, item, surValider) ; T8 passe CONFIG.TUILES_DISTRACTEURS_MAX : cohérent.
- T4 → T5, T7, T8 : preparerChasse(item, hasard) → {propositions, nbNommees} ; T5 lit nbNommees ; T7/T8 passent propositions à rendreChasse(conteneur, propositions) (sans surValider, écart à la spec corrigé en T9) : cohérent.
- T5 → T8 : choisirItem(p, h, {modeForce}), MODES, CONFIG : cohérent. Couches : adaptatif importe chasse qui importe erreurs : conforme à l'ordre du plan.
- T6/T7 → T8 : etat.saisie.apresVerdict optionnel : cohérent.
Aucun conflit.
Task 1: complete (commits 75f9c2f..056a12e, tests: npm test → # duration_ms 2452.191101)
Task 2: complete (commits 056a12e..3e44938, tests: npm test → # duration_ms 2907.999661)
Task 3: Ruling: la ligne d'assertion vide du plan (assert.ok(… || true)) est retirée du test — elle ne testait rien — coût si faux : aucun
Task 3: complete (commits 3e44938..ffd7f75, tests: npm test → # duration_ms 3231.280831)
Task 4: complete (commits ffd7f75..8ac82e0, tests: npm test → # duration_ms 3973.288676)
Task 5: complete (commits 8ac82e0..eea9b56, tests: npm test → # duration_ms 4116.183035)
Task 6: complete (commits eea9b56..d76d398, tests: npm test → # duration_ms 3846.327134)
Task 7: complete (commits d76d398..3bf07bd, tests: npm test → # duration_ms 3559.967032)
Task 8: complete (commits 3bf07bd..4de4ba4, tests: npm test → # duration_ms 3424.73397)
Task 9: Ruling: le script de vérification du plan ne distinguait pas le mode retombé (chasse → tuiles sur un gabarit non éligible) ; il vérifie aussi la consigne du mode — sinon il attendait une proposition sur un écran de tuiles — coût si faux : aucun (script hors dépôt).
Task 9: Ruling: retouche vue à l'écran : la proposition fausse choisie restait cerclée en bleu (couleur de sélection) après le verdict ; elle prend la couleur du verdict avec un liseré intérieur, et son annotation commence par « Ton choix : » — l'élève doit lire son choix comme faux — coût si faux : visuel.
Task 9: complete (commits 4de4ba4..1bd874b, tests: npm test → # duration_ms 4010.095873)
Final review: relecteur neuf (opus), verdict « prêt à fusionner, avec deux mineurs recommandés » ; 0 critique, 0 important, 7 mineurs. Regradé : #3 (bouche-trou « 7(7x) ») → Important par l'effet (visible sur la moitié des factorisations k(…) en chasse).
Final: fixed bouche-trou dégénéré (b décalé jusqu'à 0, « 7(7x) », et « 9 » pour −x + 9) — test « un bouche-trou ne fait jamais disparaître un coefficient » RED→GREEN, suite 164/164.
Final: fixed (doc) N4_DIFF_DEV n'est inéligible à la chasse que pour a = 1 — conception et table du plan corrigées, pas de code.
Final: Ruling: #1 la chasse reste indisponible pour N1_SIGNE_DEV quand k = −1 (une seule erreur nommée, seuil 2 gardé) — le brief veut des distracteurs tirés de la table d'erreurs, un seul nommé plus deux bouche-trous serait un QCM déguisé ; l'élève reçoit des tuiles, consigne à l'appui — coût si faux : le cas « −( » n'est jamais joué en chasse.
Final: minor (deferred): #4 choisirMode prend la compétence au taux le plus bas même si elle est maîtrisée ; devrait d'abord écarter les maîtrisées.
Final: minor (deferred): #5 pas de test dédié à la dédup CROISE_SIGNE/CROISE_SOMME quand ad = 2bc (couvert par hasard dans le générique, vérifié à la main par le relecteur).
Final: minor (deferred): #6 preparerChasse appelé deux fois par item (garde puis interface) ; propositions de la garde jetées.
Final: minor (deferred): #7 en-têtes « Reçoit / Renvoie » absents sur tuile, termes, degreFacteur, rangAffichage, htmlReponse, peutPoser, cleReponse ; « eslint-disable-line » sans ESLint dans le projet ; melanger dupliqué entre tuiles.js et chasse.js.
Final: Ruling: message de la proposition choisie affiché deux fois (annotation + bandeau) — voulu par la conception, le bandeau porte la correction complète — coût si faux : une redite.
Final: Ruling: une erreur choisie en chasse compte comme erreur nommée pour la maîtrise — voulu (« comme si l'élève l'avait produite ») — coût si faux : maîtrise retardée de cinq tentatives.
Final: Ruling: compétence maîtrisée, la chasse tirée un tiers du temps retombe parfois sur les tuiles, répartition inégale entre modes — le brief ne fixe aucun équilibre, et la retombée ne concerne que les gabarits non éligibles — coût si faux : moins de chasse qu'attendu.
Final: Ruling: pas de touche Entrée sur les tuiles — rien à brancher, Valider reste à portée — coût si faux : aucun.
Final: Ruling: mode forcé par appareil, pas par compte — commodité d'appareil, comme le thème — coût si faux : un frère partageant le téléphone hérite du réglage.
Final: Ruling: vérification visuelle et accessibilité non refaites par le relecteur — faites à l'écran en tâche 9 (dix captures, aucune erreur console) ; l'annonce des annotations repose sur aria-live du bandeau, pas vérifiée au lecteur d'écran — coût si faux : annotations muettes au lecteur d'écran.
