# SDD ledger — plan: docs/superpowers/plans/2026-10-09-tranche-1-socle-et-jeu-a-trous.md
Spec: docs/superpowers/specs/2026-10-09-exerciseur-algebre-design.md (lue)
Setup: Ruling: branche `tranche-1` créée en place dans /opt/algebre, sans worktree — le dépôt ne contient que des docs et rien d'autre n'y tourne — coût si faux : aucun (rien à isoler).
Pre-flight (interfaces partagées) :
- T4 → T5 : `construireItem`, `FORMES[id].assembler(coefs, second)`, `item.{sens, enonce, attendu, forme, second}`, erreurs `{reponse, code, message}` — cohérent.
- T4/T8 → T9 : `tirerItem(gabarit, hasard, options.palier)`, `NIVEAUX`, `GABARITS`, `LIBELLES_COMPETENCES` — cohérent.
- T9 → T10 : `creerProgression()` (version 1, historique, competences) et `estProgression` de T10 — cohérent.
- T5/T9/T10/T12 → T13 : `diagnostiquer`, `choisirItem`, `enregistrerTentative`, `bilanSession`, `etatCompetence`, `niveauxDebloques`, `creerStockage().{charger, enregistrer, renvoyerSiAttente, exporter, importer}`, `rendreDeveloppement/rendreFactorisation(conteneur, …, surValider)` — cohérent.
- T11 → T11 (compte.js) : `lireComptes`, `ecrireAtomique`, `IDENTIFIANT_VALIDE` exportés par serveur.js — cohérent.
Task 1: complete (commits 2e8d9c0..f950576, tests: npm test → # duration_ms 319.450952)
Task 2: complete (commits f950576..e16f266, tests: npm test → # duration_ms 500.022185)
Task 3: complete (commits e16f266..35a70ed, tests: npm test → # duration_ms 287.328266)
Task 4: complete (commits 35a70ed..a658bd7, tests: npm test → # duration_ms 412.822716)
Task 5: complete (commits a658bd7..db96de5, tests: npm test → # duration_ms 859.169765)
Task 6: complete (commits db96de5..2bee826, tests: npm test → # duration_ms 814.171192)
Task 7: complete (commits 2bee826..68a6faa, tests: npm test → # duration_ms 641.223727)
Task 8: complete (commits 68a6faa..35b2a34, tests: npm test → # duration_ms 1145.085267)
Task 9: Ruling: le test « reste dans les niveaux débloqués » exigeait niveau 1 alors que 100 réponses justes ouvrent le niveau 2 — assertion remplacée par « niveau ∈ niveauxDebloques » — coût si faux : aucun, le comportement testé est celui de la spec §7.
Task 9: complete (commits 35b2a34..d394048, tests: npm test → # duration_ms 974.466405)
Task 10: complete (commits d394048..0bbb14c, tests: npm test → # duration_ms 1244.398302)
Task 11: complete (commits 0bbb14c..8d92bdc, tests: npm test → # duration_ms 2294.400091)
Task 12: complete (commits 8d92bdc..269e12c, tests: npm test → # duration_ms 2564.169231)
Task 13: Ruling: trois retouches vues à l'écran, hors du texte du plan — « 1x » dans les corrections (helper termeX, test ajouté), « + » collé entre les trous (span.operateur), parenthèse coupée en deux lignes (span.groupe insécable, trous resserrés) — coût si faux : purement visuel.
Task 13: complete (commits 269e12c..3745ed2, tests: npm test → # duration_ms 2021.655033)
Task 14: complete (commits 3745ed2..5afc338, tests: npm test → # duration_ms 2502.842856)
Final review: relecteur neuf (agent général, modèle le plus capable), paquet review-2e8d9c0..5afc338.diff. Verdict : « avec corrections », 0 critique, 3 importants, 9 mineurs.
Final: fixed #1 clé locale partagée entre comptes — « chaque compte a sa propre copie locale, et la déconnexion l'oublie » RED→GREEN, suite 107/107
Final: fixed #2 serveur injoignable au chargement puis écrasement — « serveur injoignable au chargement, sans local : la première sauvegarde ne l'écrase pas » + « PUT refuse une base périmée » RED→GREEN, suite 107/107
Final: fixed #3 onglet ancien qui écrase — « un onglet ancien ne peut pas écraser ce qui a été fait ailleurs » RED→GREEN, suite 107/107 ; vérifié dans Chromium avec deux onglets (message de reprise affiché, jeu possible ensuite)
Final: fixed #7 (regradé Important : avec la base, deux PUT en vol auraient produit un faux conflit) — « deux enregistrements rapprochés partent dans l'ordre » RED→GREEN, suite 107/107
Final: fixed #4 (regradé Important : c'est l'erreur centrale du brief, elle serait comptée sous un autre code) — « avec k = −1, le signe mangé est nommé SIGNE_MANGE » RED→GREEN, suite 107/107
Final: Ruling: #3 corrigé par le 409 seul, sans rechargement sur visibilitychange — au pire la réponse donnée sur l'onglet ancien est perdue, jamais ce qui est sur le serveur — coût si faux : une réponse de l'élève à refaire.
Final: minor (deferred): #5 identifiant refusé écrit brut dans le journal (injection de ligne si fail2ban est branché un jour) — à nettoyer avant de brancher fail2ban
Final: minor (deferred): #6 un 401 sur PUT (session expirée) est traité comme une coupure réseau, en silence
Final: minor (deferred): #8 la page de connexion reste muette si le serveur ne répond pas ou renvoie du non-JSON
Final: minor (deferred): #9 revokeObjectURL dans le même tick que click() peut interrompre l'export sur certains Safari/Firefox
Final: minor (deferred): #10 en-têtes de fonction manquants sur creerTrou, libelleHtml, rendreMotif, principal (compte.js), la garde
Final: minor (deferred): #11 mot de passe collé avec retour à la ligne final dans compte.js ; pas de confirmation pour mot-de-passe
Final: minor (deferred): #12 deux commits portent le même message ; Dockerfile sans npm ci ni utilisateur non root
Final: Ruling: les lignes « mis de côté » du relecteur (progression suivie par git, pas de limite d'essais, timing bcrypt, SameSite=Strict, session interrompue non comptée, pas d'Entrée sur clavier iPhone, bouton x(…), signature de bilanSession, choix de forme qui vide les trous) — toutes conformes à la spec ou à la décision de cadrage, aucune ne devient un constat — coût si faux : nul pour l'élève, ce sont des choix documentés.
