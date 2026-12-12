# Registre d'exécution — tranche 3 (plan : docs/superpowers/plans/2026-10-11-tranche-3-creature.md)

> Copie du registre tenu pendant l'exécution en direct, le 11/10/2026. Les « Ruling » sont les décisions prises sans Jérôme ; les « minor (deferred) » les points de relecture laissés tels quels.
Branche tranche-3 créée en place depuis main (e3b2fa4), sans worktree : dépôt sans travail en cours, même choix qu'aux tranches 1 et 2.
Pre-flight (interfaces partagées) :
- T1 → T2 : CONFIG.STADES_CREATURE (6 parts) et creerProgression().creature ; T2 lit CONFIG.STADES_CREATURE.length et creatureDe() ajoute le champ s'il manque : cohérent.
- T2 → T3 : NOMS_STADES, NOM_PAR_DEFAUT consommés par dessinerDragon : cohérent.
- T2/T3 → T4 : mettreAJourStade → {stade, evolue}, prochainSeuil → entier|null, nomPropre, rendreCreature(conteneur, stade, options) → élément SVG : cohérent avec l'interface.
- T4 → T5 : ids de la page (creature-entete, carte-creature-*, dialogue-nom-creature*, dialogue-evolution) utilisés par le script : cohérent.
Aucun conflit.
Task 1: complete (commits e3b2fa4..116509e, tests: npm test → # duration_ms 3465.014302)
Task 2: complete (commits 116509e..e9c2a77, tests: npm test → # duration_ms 3539.24994)
Task 3: complete (commits e9c2a77..108f191, tests: npm test → # duration_ms 4201.579748)
Task 4: complete (commits 108f191..2f3966e, tests: npm test → # duration_ms 3425.675105)
Task 5: Ruling: le script du plan attendait un dialogue fermé avec waitForSelector(':not([open])'), qui exige un élément visible ; un dialogue fermé est invisible, l'attente passe en { state: 'hidden' } — l'évolution elle-même fonctionnait dès le premier passage — coût si faux : aucun (script hors dépôt ; le plan est corrigé).
Task 5: Ruling: retouche vue à l'écran : « Zogzog devient éclosion ! » se lisait mal ; le stade 1 dit « sort de l'œuf », les suivants « devient un … » — un nom de stade n'est pas une phrase — coût si faux : une formulation.
Task 5: complete (commits 2f3966e..4a230d1, tests: npm test → # duration_ms 3801.807581)
Final review: relecteur neuf (opus), verdict « prêt à fusionner après deux corrections » ; 0 critique, 2 importants, 9 mineurs. La branche avait déjà été fusionnée et mise en ligne à la demande de Jérôme avant le rapport ; la passe de correction se fait sur main.
Final: fixed champ creature partiel ou retouché (stade undefined → dragon figé, « Encore NaN ») — test « un champ creature partiel ou retouché est remis d'aplomb » RED→GREEN, suite 179/179.
Final: fixed (commentaires) dragon() et le bloc CSS de la créature expliqués pour un débutant (échelle autour d'un point, hauteur de tête, lecture d'un chemin SVG, overflow et transform-origin) — pas de code.
Final: minor (deferred): #3 après l'import d'un ancien export, le nom du dragon n'est demandé qu'au prochain chargement.
Final: minor (deferred): #4 après les dialogues du premier lancement, le focus retombe sur body (défaut antérieur au dialogue du nom de l'application).
Final: minor (deferred): #5 les dialogues du nom n'ont pas d'aria-labelledby, les champs pas de libellé accessible.
Final: minor (deferred): #6 un 409 juste après une évolution peut la faire revenir en arrière à l'écran (le serveur gagne) ; piste : max des deux stades à la reprise.
Final: minor (deferred): #7 sansNomCreature calculé avant l'await d'enregistrerNom ; un 409 avec un nom connu du serveur serait écrasé.
Final: minor (deferred): #8 thème sombre : lueur terne, taches de l'œuf peu visibles, --creature trop proche de --juste.
Final: minor (deferred): #9 dessin : stade 1 « tête sous un casque », stade 2 sans museau, bouche peu visible.
Final: minor (deferred): #10 l'en-tête montre le nouveau stade derrière le dialogue avant la révélation.
Final: minor (deferred): #11 pas de test de SVG bien formé ; et le script de vérification ne couvre pas l'évolution au dixième item (le relecteur l'a vérifié lui-même : focus sur « Encore une série »).
Final: Ruling: Échap sur le dialogue du nom enregistre « ton dragon » sans redemander — conforme à la conception — coût si faux : un nom à changer dans les réglages.
Final: Ruling: un import d'ancien export fait redescendre le stade — l'import remplace tout après confirmation explicite — coût si faux : une évolution à regagner.
Final: Ruling: « Encore N » peut remonter après une compétence perdue — comportement prévu (Review Focus 2) — coût si faux : une phrase surprenante.
Final: Ruling: Entrée maintenue qui valide puis ferme le dialogue — comportement identique à Suivant avant la tranche — coût si faux : un moment d'évolution sauté.
Final: Ruling: nom coupé au milieu d'un emoji par slice(0, 24) — même règle que maxlength — coût si faux : un caractère cassé en fin de nom.
Final: Ruling: pas de bascule manuelle de thème — hors périmètre depuis la tranche 1 — coût si faux : aucun.
