# V2-A : la révision. La boîte à cartes, dans l'application

*Archipel science — 16 décembre 2026, 11 h 30. Rédigé par Claude (claude.ai) après la tranche U0 de l'usine. Premier chantier de construction de la V2 (`V2-PLAN-DE-REFONTE.md` § 3.2 et § 4) : la quatrième boussole, « des révisions régulières qui vérifient qu'on se souvient », conçue le 18/11 (`CONNAISSANCES-ET-MEMOIRE.md` § 5.5) et jamais construite. Brief pour Claude Code, sur le PC, dans l'usine.*

> **Ce qui ne change pas** : rien en ligne sans l'accord de Jérôme ; une tranche par branche, `npm test` vert, capture, PR ; clés jamais renommées ; commentaires en français ; jamais les comptes des enfants ; pas de score, pas de verrou, pas de chrono visible ; une révision n'est **jamais imposée**.

## 1. Ce qu'on construit, en une phrase

**Chaque carte gagnée revient poser sa question, à intervalles croissants, depuis la porte « Réviser » ; l'enfant retourne la carte et dit lui-même s'il savait.** Le jeu retient le fait, calcule la prochaine date, et c'est tout.

## 2. Les décisions de conception, et pourquoi

1. **La question, c'est le recto.** Les 353 cartes n'ont pas de question écrite ; en écrire une par carte avant de commencer repousserait la révision d'un mois. Or chaque carte a déjà sa question implicite : le recto (titre, dessin, compétence) demande « qu'est-ce que ça dit ? », et le verso répond (la règle). **On révise donc avec ce qu'on a** : recto montré, règle cachée, l'enfant répond dans sa tête, retourne, et se juge. Le jour où le moule de la brique arrive (M2), un champ `question` facultatif viendra par-dessus pour les cartes du lycée ; la mécanique ne change pas.
2. **L'enfant se juge lui-même, en trois boutons** : « je savais », « à moitié », « je ne savais plus ». C'est la règle de toutes les boîtes à cartes (Leitner, Anki) et c'est la seule qui marche sans question écrite. Pas de vérification par Giac ici : ce n'est pas un exercice, c'est une mémoire. La pression vient du geste de retourner, pas d'un juge.
3. **Quatre cases, en jours** : la règle décidée le 18/11 (`CONNAISSANCES-ET-MEMOIRE.md` § 5.5) : **demain, trois jours, une semaine, trois semaines**. « Je savais » avance d'une case ; « à moitié » reste dans sa case ; « je ne savais plus » revient à la première. Après la quatrième case réussie, la carte est **acquise** : elle ne revient plus que si une révision de sa rangée la rappelle (§ 7, plus tard). Les intervalles de `CARTES-POKEMON.md` § 4 (lendemain, 3 j, 10 j, 1 mois) sont une variante du même texte : on prend ceux du 18/11, qui sont la décision.
4. **Des faits, jamais un état** (`REGISTRE-ET-JOURNAL.md` § 2). Un fait nouveau : `carte-revisee`, avec `sur` = l'identifiant de la carte et `resultat` ∈ {`su`, `a-moitie`, `oublie`}. La case et la prochaine date se **calculent** depuis les faits (`carte-gagnee` puis la suite des `carte-revisee`). Deux appareils, le hors-ligne (route A), la reprise : tout marche sans rien ajouter, parce que c'est le journal qui porte.
5. **Une carte par écran, jamais une liste.** La séance de révision, c'est une carte, puis la suivante, puis « c'est tout pour aujourd'hui », même s'il n'y en avait qu'une. Pas de compteur de cartes en retard : une carte due hier et non revue est due aujourd'hui, sans reproche.
6. **Dix cartes au plus par jour**, les plus anciennes d'abord. Au-delà, le reste attend demain. Un enfant qui gagne vingt cartes dans la journée ne doit pas en recevoir vingt le lendemain.
7. **Où ça vit** : derrière la porte **Réviser** (`src/portes/`), en tête : « Tes cartes du jour : 4 ». Rien ne change aux deux autres portes. Quand « Aujourd'hui » (V2-C) existera, la séance composée piochera ici ses trois révisions ; la mécanique reste la même.
8. **Le jour** se compte dans l'heure locale de l'appareil, à minuit ; un fait est toujours daté après le dernier connu (règle du journal). L'horloge sert aux essais : Playwright sait avancer le temps.
9. **Ce que la révision ne fait pas** : pas de score, pas de série, pas de flamme, pas de rappel par notification. L'étoile de la carte reste l'étoile. La seule chose qu'une révision réussie change, à décider par Jérôme (§ 7) : allumer la route de la carte.

## 3. Les données

### Le fait

```json
{ "id": "…", "quand": "2026-12-17T18:02:11.000Z", "qui": null, "appareil": "…",
  "fait": "carte-revisee", "sur": "boite1", "resultat": "su" }
```

`resultat` est obligatoire et vaut `su`, `a-moitie` ou `oublie`. Un fait de révision au plus par carte et par jour et par joueur (comme la traversée) ; si l'enfant révise deux fois le même jour, le second résultat remplace le premier dans la vue, pas dans le journal.

### La vue : la boîte

`src/revision/boite.js`, logique pure, testée :

- `etatDeLaCarte(faits, carte, maintenant)` → `{ case: 0..4, prochaine: Date | null, acquise: bool, derniere: fait | null }`. Case 0 = gagnée, jamais révisée (due le lendemain du gain).
- `cartesDuJour(faits, cartesGagnees, maintenant, limite = 10)` → la liste des identifiants dus aujourd'hui ou avant, les plus anciennes d'abord, coupée à la limite.
- Les intervalles dans une constante nommée, en jours : `INTERVALLES = [1, 3, 7, 21]`.
- `prochaine` se calcule depuis la date du dernier fait, à minuit local + intervalle de la case.

La vue ne lit que le journal et la liste des cartes gagnées (`src/journal/` existant). Elle n'écrit rien.

## 4. L'écran

Un seul composant nouveau, `src/revision/Revision.svelte`, et une ligne de plus dans la porte Réviser.

1. **L'entrée** : dans la porte Réviser, en tête, un bloc « Tes cartes du jour » avec le nombre, et le bouton « Revoir ». Zéro carte : le bloc dit « Rien à revoir aujourd'hui. Reviens demain. » et le reste de la porte est tel quel.
2. **La carte** : le recto, plein écran, comme dans l'album (même composant de carte, `src/ocean/Carte.svelte` ou son équivalent, en mode recto seul). Une consigne, une fois pour toutes, au-dessus : « Qu'est-ce que cette carte dit ? Dis-le dans ta tête, puis retourne-la. » (retouché le 16/12 après le testeur ; et, sous les trois boutons du verso : « Ton choix décide quand la carte revient. ») Un bouton : **Retourner**.
3. **Le verso** : la règle (et la pastille, comme à l'album). En dessous, trois boutons de même taille, dans cet ordre : **Je savais** · **À moitié** · **Je ne savais plus**. Pas de couleur de jugement (pas de vert et rouge) : trois boutons sobres.
4. **Après le choix** : le fait est écrit ; une ligne dit la suite sans juger : « On la revoit dans trois jours. » / « On la revoit demain. » / « Acquise : elle ne reviendra que si tu la rappelles. » Puis la carte suivante, ou « C'est tout pour aujourd'hui. »
5. **Retour** : le bouton Accueil habituel. Quitter au milieu ne perd rien : les cartes non revues restent dues.

Pas d'animation ajoutée dans cette tranche (le geste « retourner » du moule de la brique viendra avec M1 ; ici, le retournement est celui de l'album, s'il existe, sinon un simple remplacement).

## 5. Les tranches

| Tranche | Contenu | Essai |
|---|---|---|
| **A1** ✓ (16/12, `revision-a1-a2`) | le fait `carte-revisee` dans les règles du journal (`commun/`, et le serveur qui le réunit comme les autres) ; `src/revision/boite.js` et `boite.test.js` : les quatre cases, la remise à zéro, l'acquis, la limite de dix, le jour local, la reprise | essais unitaires ; `npm test` à la racine (le serveur accepte le fait, la réunion le garde) |
| **A2** ✓ (16/12, 4 033 essais verts, 49 vérifications navigateur) | `Revision.svelte`, le bloc dans la porte Réviser, l'écriture du fait ; une capture de chaque écran (entrée, recto, verso, suite) | essai navigateur `essais/revision.py` : gagner une carte, avancer l'horloge d'un jour (Playwright `clock`), la voir proposée, répondre « je savais », avancer de trois jours, la revoir, répondre « je ne savais plus », la voir le lendemain |
| **A3** ✓ (16/12, `revision-a3`, hors ligne 20 sur 20) | le hors-ligne : réviser sans réseau, le fait part au retour (route A, H3 : même mécanique, à vérifier avec un essai qui coupe le réseau) ; la page du parent : une ligne par enfant « révisions faites cette semaine / dues aujourd'hui » (rien de plus : le tableau de bord est V2-F) | essai navigateur hors ligne ; essai du serveur pour la ligne du parent |
| **A4** ✓ (16/12, `revision-a3`, quatre cartes revues par l'appliqué) | le testeur-élève joue une séance de révision avec son sac (une carte qu'il a dans le sac : « je savais » ; une qu'il n'a pas : « je ne savais plus ») et rend son rapport | le banc du testeur en local (U4 si pas encore fait, sinon directement) |
| **A5**, plus tard | la récompense : une révision réussie allume la route de la carte (décision § 7) ; la révision hiérarchique (une carte haute de la rangée réussie fait avancer d'une demi-case les cartes du dessous : l'idée de Math Academy, « le crédit descend comme un éclair ») | — |

Ordre : A1, A2 (faites le 16/12), puis A3, puis U4 (le banc du testeur sous Windows) et A4. A5 attend le moule et la décision.

### Le prompt de la reprise (A3, puis U4 et A4)

```
Lis CLAUDE.md, USINE-LOCALE.md, REVISION.md (ses § 5 et § 7 ont été mis à jour), journal/2026-12-16-revision-a1-a2.md, puis journal/2026-12-15-appli-hors-ligne.md (H3) et TESTEUR-ELEVE.md.

Avant tout : les libellés restent « Je savais », « À moitié », « Je ne savais plus », et « Carte suivante » est gardé. Reprends les captures 3 et 4 de la révision après la correction de la consigne. Puis pousse usine-locale et ouvre sa PR, puis revision-a1-a2 (basée sur usine-locale) et ouvre la sienne : Jérôme fusionne, rien en ligne.

A3, sur une branche revision-a3 partie de revision-a1-a2 : l'essai navigateur qui coupe le réseau (Playwright, context.set_offline) : réviser une carte sans réseau, revenir en ligne, vérifier sur le serveur local que le fait carte-revisee est arrivé, comme H3 le fait pour les autres faits. Puis la page du parent : une ligne par enfant « révisions faites cette semaine / dues aujourd'hui », calculée depuis les faits (la boîte), avec son essai côté serveur. Rien d'autre sur la page du parent : le tableau de bord est V2-F.

U4, sur une branche testeur-windows partie de main : le banc du testeur-élève tourne sous Windows contre l'adresse locale (les 11 essais Python qui échouent : prise Unix, chemins du serveur). Pas de changement de ce que le testeur fait, seulement de là où il tourne. Essais Python verts, et un passage réel du testeur « appliqué » sur La boîte noire en local, comparé au rapport du 13/12.

A4, après U4, sur revision-a3 : le testeur joue une séance de révision avec son sac : une carte qu'il a dans le sac, il répond « Je savais » ; une qu'il n'a pas, « Je ne savais plus » ; son rapport dit ce qu'il a vu et si la mécanique est jouable par un élève de fin de 3e sans explication.

Après chaque tranche : npm test vert, le journal, commit, les captures regardées. À la fin : le résumé, les PR ouvertes, et les questions s'il y en a.
```

## 6. Ce que Claude Code doit lire avant A1

`REGISTRE-ET-JOURNAL.md` § 2 et § 3 (les faits, la réunion, le dépôt), `CONNAISSANCES-ET-MEMOIRE.md` § 5.5, `CARTES-POKEMON.md` § 4, `src/portes/` (la porte Réviser), `src/journal/` (comment un fait s'écrit et se lit), `commun/` (les règles du journal partagées avec le serveur), `journal/2026-12-15-appli-hors-ligne.md` (H3 : ce qui part au retour), et `USINE-LOCALE.md` pour capturer.

## 7. Décisions à prendre (Jérôme), une seule avant A1

1. ~~Avant A1 : les trois réponses~~ **Décidé le 16/12 à midi** : « Je savais », « À moitié », « Je ne savais plus », et « Carte suivante » quand il en reste. Seules les cartes de l'océan se révisent pour l'instant (le Chimiodex et les parenthèses attendent V2-E) ; la limite de dix compte les cartes déjà revues dans la journée.
2. **Avant A5** : une révision réussie allume-t-elle la route de la carte, même si l'autre étape n'est pas traversée ? Je propose oui : savoir, c'est débloquer, c'est la mécanique du Chimiodex.
3. **Plus tard** : les cartes du primaire et du collège révisent avec le recto ; celles du lycée auront une question écrite avec le moule (M2). Faut-il une question écrite aussi pour le collège, carte par carte, au fil de l'eau ?

## 8. Le prompt pour Claude Code (A1 + A2)

```
Lis CLAUDE.md, USINE-LOCALE.md, puis REVISION.md en entier, et les documents que son § 6 nomme.

Objectif : la révision, tranches A1 et A2 de REVISION.md, sur une branche revision-a1-a2 partie de main. Rien en ligne.

A1. Le fait carte-revisee (sur, resultat ∈ su | a-moitie | oublie) entre dans les règles du journal, côté commun/ et côté serveur (la réunion le garde comme les autres faits ; un fait de révision au plus par carte, par jour et par joueur). Écris src/revision/boite.js (logique pure, sans Svelte) avec etatDeLaCarte et cartesDuJour tels que REVISION.md § 3 les décrit, INTERVALLES = [1, 3, 7, 21] en jours, le jour compté à minuit local, et boite.test.js : les quatre cases, « à moitié » qui reste, « oublié » qui revient à la première, l'acquis après la quatrième, la limite de dix cartes (les plus anciennes d'abord), une carte due hier qui est due aujourd'hui, la reprise d'un journal ancien sans fait de révision. npm test vert à la racine avant A2.

A2. Revision.svelte et le bloc « Tes cartes du jour » en tête de la porte Réviser, tels que REVISION.md § 4 les décrit, avec les libellés exacts du § 4 (si Jérôme a répondu à la décision 1 du § 7, prends ses mots). Réutilise le composant de carte de l'album en mode recto puis verso ; n'ajoute aucune animation. Écris essais/revision.py sur le modèle des essais existants, en avançant l'horloge de Playwright : gagner une carte, le lendemain la voir proposée, répondre « je savais », trois jours plus tard la revoir, répondre « je ne savais plus », le lendemain la revoir. Capture les quatre écrans (entrée, recto, verso, suite) avec regarder.py, regarde-les, corrige ce qui déborde ou se lit mal.

Puis : npm test vert, le journal du chantier (journal/2026-12-16-revision-a1-a2.md, au format habituel : besoin, décisions, écarté, à savoir), commit, et arrête-toi avec le résumé : ce qui marche, les captures, ce qui reste pour A3 et A4, et la question que tu me poses s'il y en a une.

Règles : commentaires en français ; clés jamais renommées ; pas de score, pas de série, pas de notification ; une révision n'est jamais imposée ; si un choix de conception n'est pas dans REVISION.md, prends le plus simple et dis-le dans le journal.
```
