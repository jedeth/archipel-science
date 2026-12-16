# Route A, tranche H3 — rien ne se perd sans réseau : registre d'exécution

Conception : `../specs/2026-12-15-route-a-jeu-hors-ligne-design.md` ; plan : `2026-12-15-route-a-h3-plan.md`.
Branche `hors-ligne-h3`, dossier de travail `/home/molina/archipel-suite`, au-dessus de `hors-ligne-h1`
(H1 et sa relecture), elle-même au-dessus d'`apres-le-15-12`. Exécutée le 15/12/2026, en TDD : chaque
essai vu en échec avant le code, des mutants faits à la main, un relecteur neuf.

## Les décisions de Jérôme (15/12)

1. « je prends l'icône B, et H3 avant H2 » : l'icône B entre avec H2 ; H3 se fait d'abord, pour que
   ce qui se joue sans réseau depuis H1 ne se perde plus (les deux limites écrites au registre de H1).

## Les chiffres

| | Au départ (`5dd8fc1`) | Après le code (`951de54`) | Après la relecture |
|---|---|---|---|
| Essais de `commun/` | 42 | 52 (`sortie.test.js` 6, `appareil.test.js` 4) | 53 |
| Essais de l'appli | 780 | 786 | 798 |
| Essais du jeu | 3 973 | 4 001 | 4 008 |
| Mutants | — | 23 faits, 23 tués | 22 de plus, 22 tués |
| Banc (`essais/jouer_hors_ligne.py`) | 36 sur 36 | 53 sur 53 (17 étapes neuves, zoe en 2nde) | 57 sur 57 (lou, une élève de plus) |
| La copie | 254 fichiers | 256 (`commun/sortie.js`, `commun/appareil.js`) | inchangée |

## Ce qui a été fait

- **« Ma séance » sans réseau** (§ 5.7) : sur un appareil rattaché, la séance joue au nom du
  propriétaire ; ses réponses vont dans son carnet (`jeu-physique:seance:v1:<compte>`), et l'écran le
  dit : « Pas de réseau : tes réponses sont gardées sur cet appareil, au nom de zoe. Elles partiront au
  retour du réseau. » Les questions sont tirées de la copie locale des exercices. Le jeu envoie ces
  réponses de lui-même au retour du réseau, après un dépôt réussi (`envoyerLesReponsesGardees`), sans
  qu'on rouvre la séance.
- **Le jeu** : « Me connecter » à côté de « Personne n'est connecté » ; le dépôt relancé à l'événement
  `online` (tout, sur la carte ; déposer sans rien recevoir, au milieu d'une étape) ; la classe de
  l'élève retenue sur l'appareil (`commun/appareil.js`, `algebre.classe.<compte>`).
- **La page des exercices** (§ 5.8) : hors ligne, le propriétaire de l'appareil, sinon le dernier
  compte vu ; sa classe retenue ; au retour du réseau sans session, le bandeau « Ta session est
  terminée : tes réponses restent sur cet appareil. » et « Me connecter », qui ramène aux exercices
  après la connexion (`/connexion?suite=/exercices`, seule valeur acceptée).
- **Les sorties** (§ 5.9) : « Me connecter » (jeu, exercices) et « Se déconnecter » vérifient d'abord
  que le serveur répond (2 secondes, `commun/sortie.js`) ; sinon « Pas de réseau pour l'instant. », et
  rien n'est effacé.
- **La nouvelle version annoncée** (§ 5.6) : « Une nouvelle version du jeu est prête : elle s'ouvrira
  au prochain lancement. »

## Ce qui a été appris, et ce qui précise la conception

- **Personne de connecté, en ligne** (§ 5.7, précisé) : la séance suit la même règle que sans réseau
  (état « au propriétaire ») : « Personne n'est connecté. Cet appareil est celui de zoe : tes réponses
  sont gardées ici, et partiront à sa prochaine connexion. »
- **Le propriétaire avant le dernier compte** (§ 5.8, précisé) : la conception ne prenait le
  propriétaire que si la page n'avait vu aucun compte ; le dernier compte vu peut être un frère, une
  sœur ou le parent (le point laissé à la relecture de H1). La page suit donc la règle du journal du
  jeu : le propriétaire d'abord.
- **Les exercices partent d'abord** (trouvé au banc) : si la séance écrit au serveur avant que la
  page des exercices ait envoyé sa copie faite sans réseau, la version du serveur devient la plus
  récente ; la page des exercices la reprend, réunit les réponses, mais perd le reste (le nom donné à
  l'application, celui de la créature, les défis). Au banc, l'enfant retrouvait le dialogue « Comment
  s’appelle ton application ? ». La séance attend donc (état « exercices d'abord ») et le dit : « Des
  exercices faits sans réseau attendent d'être envoyés : ouvre d'abord la page des exercices. Tes
  réponses de la séance sont gardées sur cet appareil, et partiront ensuite. »
- **Un serveur qui n'a encore rien** (trouvé au banc) : la page des exercices gardait sa copie locale
  sans l'envoyer tant qu'aucun exercice neuf n'était fait (le serveur répondait `{}`). Elle l'envoie
  maintenant au chargement ; jamais par-dessus une progression illisible ou d'une version inconnue.
- **« Ma séance » ne s'ouvre pas en 4e** (`seanceConvient`) : l'élève d'essai du banc passe en 2nde.

## La relecture

Un relecteur neuf (un agent qui n'avait pas suivi l'écriture) a lu le code, la conception et le plan,
et a prouvé chacun de ses constats par un script, contre le vrai serveur de l'appli sur des données
jetables (et dans Chromium pour le premier). Il a trouvé quatre défauts réels, que ni les essais ni le
banc ne voyaient : tous touchent des réponses d'enfant, perdues ou rangées chez un autre. Tous sont
corrigés le 15/12, chacun avec un essai vu en échec d'abord ; ses preuves 2 à 5, rejouées après coup,
ne reproduisent plus rien, et le banc vérifie les points 1 et 3 dans le navigateur.

| # | Le constat | La correction |
|---|---|---|
| 1 | « Se déconnecter », la session éteinte (le bandeau affiché) : le serveur répond 401, donc « il répond », et la page effaçait la copie locale ; les réponses faites depuis l'extinction, ou dans le train, étaient perdues (prouvé dans Chromium, trois réponses perdues dans chacun des deux cas). L'état n'existait pas avant H3 : le premier 401 renvoyait aussitôt à la connexion | `statutDuServeur` (`commun/sortie.js`) : sur un 401, rien n'est effacé, la page mène à `/connexion?suite=/exercices` ; la session ouverte, ce qui attend part d'abord, et `oublierLocal` refuse d'effacer une copie qui attend encore, et la page le dit |
| 2 | la marque d'attente valait pour tout l'appareil : un 401 ne la posait pas, et l'envoi réussi d'un frère l'effaçait. « Ma séance » écrivait alors au serveur avant la copie des exercices, et un défi fait sans réseau (ou session éteinte) se perdait, sur l'appareil comme au serveur | une marque par compte (`cleDeLAttente`, `algebre.envoiEnAttente.<compte>`), posée par tout envoi qui n'a pas abouti, effacée par un succès de ce compte seulement ; la séance lit celle de son compte |
| 3 | sur l'appareil de Côme, Saül (ou le parent) connecté, le réseau tombe un instant : le journal du jeu garde Saül, mais « Ma séance » passait au nom du propriétaire, et la réponse de Saül allait dans la progression de Côme (une réponse fausse pesait sur son tirage) | la séance reçoit le compte que le jeu a appris de l'hôte pendant la visite (`connu`, depuis `depot.vue`) : un élève connu garde ses réponses à son nom, un parent connu n'enregistre rien ; le propriétaire seulement si rien n'est connu, ou si l'hôte dit « personne ». Étape R3 du banc, avec lou |
| 4 | la marque d'un autre compte bloquait « Ma séance » (« ouvre d'abord la page des exercices »), et ouvrir cette page n'y changeait rien : elle n'avait rien à envoyer | avec le point 2, et le chargement efface la marque de ce compte quand le serveur a déjà tout (ou qu'il n'y a pas de copie) |

Et quatre points mineurs corrigés : le bandeau « Ta session est terminée » s'en va dès qu'un envoi
est de nouveau accepté (une connexion dans un autre onglet) ; le lien « Page parent » vérifie le
réseau (§ 5.9 le promettait) ; le dernier compte vu n'est pris que s'il a la forme d'un identifiant ;
la nouvelle version est annoncée même si sa mise à jour avait commencé avant l'inscription (un
soupçon du relecteur, non prouvé ; la logique, sortie dans `regles.js`, est essayée).

**Pas fait, et Jérôme décide le 16/12 de s'en passer :** le bouton « Ouvrir la nouvelle version » de D4 (validée le 15/12).
La ligne est là ; le bouton, non : ouvrir la nouvelle version quand une autre page est ouverte mêlerait
deux versions, ou rechargerait un exercice en cours. Proposé : s'en passer, ou le faire en H2 (§ D4
de la conception). Choisi par Jérôme : s'en passer.

**Non essayé par un essai à lui :** le branchement du bandeau qui s'en va (`surEnvoiReussi` dans
`interface.js`) ; la fonction est essayée dans `stockage.test.js`.

**Ce que la relecture apprend.** Les quatre défauts avaient une même racine : une règle juste
(« les exercices partent d'abord », « le propriétaire quand on ne sait pas ») posée sur un repère
trop large (une marque pour tout l'appareil, « on ne sait pas » au lieu de « l'hôte ne répond pas »).
Le banc ne jouait qu'une enfant sur l'appareil ; le relecteur en a mis deux.
