# SDD ledger — plan: docs/superpowers/plans/2026-10-12-tranche-4-niveaux-5-6-bonus.md

Pre-flight:
- T2→T3 : T2 produit `assembler` dans natures.js, erreurs.js le réexporte ; chasse.js importe `assembler` depuis erreurs.js aujourd'hui → T4 bascule chasse.js sur natures.js. Cohérent.
- T2 consomme `nombreHtml`, `FORMES` (gabarits.js, exportés) ; natures.factoriser teste `forme === 'aucune'` sans lire `FORMES.aucune` (posée en T3). Cohérent.
- T3→T4 : `item.modes` posé par construireItem (T3), lu par choisirMode (T4). Cohérent.
- T1→T8 : `NIVEAUX[i].bonus` (T1) lu par la Carte (T8). Cohérent.
- T5 consomme `pgcd` : fonction interne de gabarits.js, même fichier. Cohérent.
- Aucun conflit ; aucune décision à prendre avant la tâche 1.
Task 1: Ruling: le plan attendait « fail 0 » après l'implémentation, mais le test des paliers du niveau 4 ouvre le niveau 5 (encore sans gabarit avant la tâche 5) et choisirItem tirait dans un tableau vide — ajout d'une garde : seules les compétences ayant un gabarit dans les niveaux ouverts sont tirées — coût si faux : une compétence déclarée sans gabarit n'est jamais proposée (c'est le comportement souhaité).
Task 1: complete (commits 6f8bfb5..c485ff3, tests: npm test → # duration_ms 4718.782546)
Task 2: complete (commits c485ff3..dd69203, tests: npm test → # duration_ms 4617.836848)
Task 3: complete (commits dd69203..8e5f218, tests: npm test → # duration_ms 6313.476768)
Task 4: Ruling: preparerTuiles sur une identité du niveau 5 aurait reçu la voisine « aucune » (assembler → null, puis ...null) — les tuiles ignorent un candidat « aucune », test ajouté — coût si faux : aucun (l'engin n'y mène pas, c'est une ceinture).
Task 4: complete (commits 8e5f218..17575e6, tests: npm test → # duration_ms 5434.83412)
Task 5: Ruling: la boucle « cent chasses saines » exigeait quatre propositions, mais un piège « aucune » n'a pas de bouche-trou (decaler → null) : faux carré = 2 propositions, somme = 3 — (1) la somme de carrés tente aussi (x − b)² (lecture littérale du « (x ± b)² » de la conception) : 4 propositions, 3 nommées ; (2) la boucle admet moins de quatre propositions pour un piège à condition qu'il ne soit pas éligible à la chasse (nbNommees < 2) ; le test du plan passe de nbNommees 2 à 3 pour la somme — coût si faux : un faux carré ne se joue qu'aux trous (déjà la décision de cadrage), une somme de carrés propose un choix de plus.
Task 5: complete (commits 17575e6..313e98f, tests: npm test → # duration_ms 6679.482045)
Task 6: Ruling: le message PRODUIT_NUL_SIGNE du plan citait toujours le premier facteur, même quand c'est la seconde solution dont le signe est inversé — il désigne désormais le facteur fautif, assertion ajoutée — coût si faux : aucun (texte seulement).
Task 6: complete (commits 313e98f..b54ff85, tests: npm test → # duration_ms 6274.25825)
Task 7: complete (commits b54ff85..a100618, tests: npm test → # duration_ms 7850.800977)
Task 8: note : le chargement de la page (étape 5) est fait dans la tâche 9 avec le script de vérification ; node --check et la suite sont verts.
Task 8: complete (commits a100618..6c1d8ab, tests: npm test → # duration_ms 7474.686222)
Task 9: Ruling: à l'écran, l'exposant de « (x + [ ])² » (et celui du motif « (…)² » existant) tombait à la ligne de base, car `.saisie` et `.groupe` sont des conteneurs flex centrés — règle CSS `.saisie sup, .groupe sup { align-self: flex-start; font-size: .7em }`, et l'exposant canonique posé hors du groupe — coût si faux : purement visuel.
Task 9: Ruling: l'énoncé composé se coupait au milieu d'une parenthèse à 390 px — chaque parenthèse d'enonceHtml est enveloppée dans `<span class="insecable">` (nowrap) — coût si faux : un énoncé très long pourrait déborder ; vérifié sans défilement horizontal sur 20 captures.
Task 9: note : le script verif-t4.mjs (scratchpad) laisse RECO non maîtrisée pour que le niveau 5 soit tiré, et peut rater un item en 120 tirages (aléa non semé) ; relancé, 20 captures, aucune erreur console.
Task 9: complete (commits 6c1d8ab..4951717, tests: npm test → # duration_ms 8466.007797)
Final review: relecteur neuf (opus) — prête à fusionner avec corrections ; 0 critique, 2 importants, 8 mineurs.
Final: fixed balises <sup> en clair dans erreurManquee et le message du piège (affichage en textContent) — test « aucun message de table ni d’attendu ne contient de HTML » RED→GREEN, suite 247/247
Final: fixed PRODUIT_NUL_COEF citait le premier facteur a > 1 quel que soit le facteur non divisé — test « PRODUIT_NUL_COEF : le message désigne le facteur non divisé, ou les deux » RED→GREEN, suite 247/247
Final: minor (deferred): « Regarde le double produit et son signe » hors sujet pour N5_RECO_DIFF (erreurManquee, MESSAGE_RECO_MANQUEE).
Final: minor (deferred): correction du produit nul « (2x − 6) = 0 donc x = 3 » sans l'étape « 2x = 6 », et « x = 0 donc x = 0 » pour une racine nulle.
Final: minor (deferred): correction du bonus « … − 9 + 0 » quand c = 0.
Final: minor (deferred): ré-export `assembler` dans erreurs.js devenu mort, commentaire périmé.
Final: minor (deferred): en-tête de chasse.js dit « quatre réponses » ; un piège peut en avoir moins.
Final: minor (deferred): « ? » laissé dans un commentaire de test/erreurs.test.js (COMPOSE_COMMUN).
Final: minor (deferred): secours « item sans formes » dans rendreFactorisation inutile (construireItem pose toujours formes).
Final: minor (deferred): canoniqueHtml (gabarits) et NATURES.canonique.html font deux rendus de (x + p)² + q.
Final: Ruling: biais du niveau 5 (identités a de 1 à 3, pièges toujours en x²) — conforme à la conception, laissé — coût si faux : l'élève pourrait inférer « coefficient ≠ 1 ⇒ identité » ; à surveiller à l'usage.
Final: Ruling: une factorisation juste non identitaire sur un piège est jugée RECO_FAUX_CARRE — règle 3 de la conception (« quelle identité ? »), laissé — coût si faux : un élève qui factorise bien (x − 2)(x − 4) est corrigé sur la consigne, la correction le dit explicitement.
Final: Ruling: message COMPOSE_SIGNE pour signe = +1 peu naturel — conforme à la conception §4, laissé — coût si faux : texte seulement.
Final: Ruling: facteurs à contenu dans l'énoncé du produit nul, ex. (3x − 27) — conforme à la conception (a1·x − a1·r1), laissé — coût si faux : aucun sur le juge.
