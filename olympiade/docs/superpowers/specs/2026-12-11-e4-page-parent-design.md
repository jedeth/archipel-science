# E4 — Ce que voit le parent : la page du pilote

Conception validée par Jérôme le 11/12/2026, section par section, après ses réponses aux sept
questions (« 1 à 7 ok ») et le choix de l'approche A. Recadrage : `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md`
(tranche E4). Arrêt de la tranche : Côme joue une semaine, puis Jérôme lit la page.

## 0. Les décisions

1. **Quatre états** par compétence : *jamais vue* (aucune réponse), *en cours*, *acquise* (maîtrisée
   au sens de l'engin), *à revoir* (acquise puis 3 jours sans pratique, ou maîtrise perdue ; la page dit
   laquelle des deux raisons).
2. **Un rappel réussi** : une réponse juste, sur une compétence acquise, donnée au moins 3 jours après
   la précédente. « Réussie le 18/12, après 5 jours sans la pratiquer. »
3. **Les données existantes** : la fenêtre de 10 et l'historique de 200. Aucun champ nouveau.
4. **Partout** : les vecteurs de « Ma séance » et l'algèbre.
5. **Les noms des vecteurs dans `commun/`**, écrits à un seul endroit.
6. **La page montre aussi** les erreurs nommées et la façon de répondre visée.
7. **M4 dans E4** : le verdict de la chasse ne dit plus « Tu as calculé » (registre d'E3, point M4).

Approche A : le calcul dans l'appli (`olympiade/client/js/suivi.js`). Écartées : B (le même calcul
dans `commun/`, pour un besoin futur du jeu) et C (la fenêtre seule : « maîtrise perdue » et le
rappel deviendraient approximatifs).

## 1. Ce que la page du parent montre

**Une section « Ma séance — les vecteurs »**, juste sous le résumé : un bilan (« 3 acquises · 4 en
cours · 1 à revoir · 1 jamais vue »), puis les neuf compétences, dans l'ordre du chapitre :

```
Les coordonnées d'un vecteur              acquise
9 / 10 · 14 s en médiane · en ce moment : au hasard
Acquise le 12/12. Dernier rappel : réussi le 18/12,
après 5 jours sans la pratiquer.
x et y échangés × 2
[courbe de maîtrise]
```

Chaque ligne : l'état ; la raison d'un « à revoir » (« Pas pratiquée depuis 6 jours », ou « 6 justes
sur les 10 dernières : la maîtrise s'est perdue », ou « une erreur nommée parmi les 5 dernières : … ») ;
la date d'acquisition ; le dernier rappel, réussi ou raté ; les erreurs nommées, les plus fréquentes
d'abord, avec leur libellé court ; la façon visée (les cases, les tuiles, la chasse, au hasard) ; le
temps médian et la courbe. Un élève qui n'a encore aucune réponse de vecteurs voit une phrase seule
(« Pas encore de séance de vecteurs. ») au lieu de neuf « jamais vue » : Saul et Lélio ne jouent pas
« Ma séance ».

**Dans « Suivi » (l'algèbre)**, chaque compétence garde ce qu'elle montre ; « maîtrisée » laisse la
place à l'un des quatre états, avec la même ligne de raison, d'acquisition et de rappel. La façon
visée n'y est pas montrée.

**Deux limites, dites sous les titres** : tout se lit sur les 200 derniers exercices (environ cinq
semaines au rythme prévu), une acquisition plus ancienne n'est plus datée (« acquise », sans date) ;
une compétence réinitialisée repart de zéro, comme pour l'engin.

Rien d'autre ne change : résumé, sessions, devoirs, jeu de sciences, appareils.

## 2. Le calcul

`suiviDUneCompetence(progression, code, competencesDe, maintenant)`, fonction pure de `suivi.js`.
`competencesDe(gabarit)` dit quelles compétences un exercice de l'historique fait travailler
(l'algèbre : `competencesDuGabarit` du graphe ; les vecteurs : l'exercice est sa compétence).
`maintenant` est un nombre de millisecondes donné par la page : la fonction ne lit pas l'horloge.

Deux sources :
1. **La fenêtre des 10 dernières réponses** décide si la compétence est acquise *aujourd'hui* :
   `etatCompetence` de l'engin, appelée, pas recopiée (8 justes sur 10 au moins, aucune erreur nommée
   dans les 5 dernières).
2. **L'historique**, rejoué dans son ordre (chronologique : l'engin ajoute à la fin, la réunion de
   deux copies le retrie par date), avec une fenêtre de 10 qui glisse et la même règle à chaque pas :
   la compétence a-t-elle été acquise, quand, où sont les rappels.

États, dans cet ordre :
1. fenêtre vide → **jamais vue** ;
2. acquise aujourd'hui : dernière réponse il y a 3 jours ou plus (`CONFIG.RAPPEL_JOURS`) → **à revoir**,
   raison « sans pratique » (jours entiers, arrondis vers le bas) ; sinon → **acquise** ;
3. pas acquise aujourd'hui, mais acquise à un moment du rejeu → **à revoir**, raison « maîtrise
   perdue » : le nombre de justes s'il est sous le seuil, sinon l'erreur nommée la plus récente des
   5 dernières ;
4. sinon → **en cours**.

**Date d'acquisition** : celle de la réponse qui a fait passer la compétence à « acquise », la dernière
fois (perdue puis regagnée : la plus récente). Si le rejeu ne finit pas acquis alors que la fenêtre
l'est (historique trop court), pas de date.

**Rappel** : une réponse donnée au moins 3 jours après la précédente réponse de la même compétence,
la compétence étant acquise juste avant elle. Réussi si juste. La page montre le dernier.

**Façon visée** (vecteurs) : `modeSouhaite` de l'engin (acquise → « au hasard », sans appeler le
hasard), puis `modeAdmis` avec les façons que la compétence admet (la distance : jamais les tuiles).

Cas limites : une date illisible compte dans la fenêtre, mais ne date ni une acquisition ni un
rappel (l'écart avec une date illisible n'est pas un rappel) ; une date future donne 0 jour sans
pratique, jamais moins ; un exercice d'algèbre qui travaille deux compétences compte pour chacune ;
après une réinitialisation, les lignes effacées ne sont plus là ; la page ne parcourt que la liste
des neuf compétences, jamais une clé inconnue de la progression.

## 3. Les noms et les messages

Dans `jeu-physique/src/olympiade/vecteurs.js`, à un seul endroit :
- **`libelles`**, par gabarit : un libellé court par erreur, pour le parent, sans « tu » ni point final ;
- **`chasse`**, sur les 13 erreurs dont le message dit « tu » : le message du verdict quand l'erreur
  a été *choisie* dans la chasse (« Ce calcul fait A − B… »). Les 8 autres messages sont déjà neutres.
  `jugerChasse` rend ce message ; dans les cases et les tuiles, rien ne change.

`npm run titres` ajoute une partie `seance` à `commun/titres-du-jeu.js` : pour chacune des neuf
compétences, dans l'ordre, `{ nom, facons, erreurs }`. L'essai « à jour » existant la couvre. Une
erreur sans nom (un nombre mal recopié, rangé `CALCUL`) garde le libellé de l'appli.

Les 13 messages de la chasse :

| Compétence | Erreur | Message dans la chasse |
|---|---|---|
| Coordonnées | SIGNE | Ce calcul fait A − B. Les coordonnées de AB sont celles de l'arrivée moins celles du départ : B − A. |
| | ECHANGE | Ce calcul échange x et y : la première coordonnée est xB − xA. |
| | SOMME | Ce calcul additionne les coordonnées des deux points. Pour un vecteur, on soustrait : B − A. |
| Somme | DIFFERENCE | Ce calcul soustrait. La somme ajoute les coordonnées une à une : x + x′, y + y′. |
| Différence | INVERSE | Ce calcul fait v − u : l'ordre compte, c'est u − v. |
| | SOMME | Ce calcul additionne. Soustraire un vecteur, c'est ajouter son opposé. |
| Produit | AJOUT | Ce calcul ajoute 3 aux coordonnées. Multiplier un vecteur par 3, c'est multiplier chacune de ses coordonnées par 3. |
| Milieu | DEMI-VECTEUR | Ce calcul prend la moitié du vecteur AB. Le milieu est la moyenne des deux points : (xA + xB) ÷ 2. |
| | SANS-DIVISION | Ce calcul additionne sans diviser par 2 : le milieu est la moyenne, pas la somme. |
| Distance | SANS-RACINE | Ce calcul donne AB² = 225, pas AB : il manque la racine carrée, AB = √225. |
| Centre de gravité | DIVISE-PAR-2 | Ce calcul divise par 2. Le centre de gravité est la moyenne des trois sommets : on divise par 3. |
| Point | ECHANGE | Ce calcul échange les coordonnées du vecteur : xD = xA + x, yD = yA + y. |
| Parallélogramme | SOMMET-OPPOSE | Dans ABCD, on a AB = DC, donc D = A + C − B. Ce calcul donne le point qui ferait ACBD. |

Dans AJOUT, le nombre s'écrit avec le vrai signe moins (−3), dans le message habituel aussi.

Les libellés :

| Compétence | Libellés |
|---|---|
| Coordonnées | A − B au lieu de B − A · x et y échangés · les coordonnées des points additionnées |
| Somme | une soustraction au lieu d'une somme · les coordonnées multipliées |
| Différence | v − u au lieu de u − v · une somme au lieu d'une différence |
| Produit | le nombre ajouté au lieu d'être multiplié · seule la première coordonnée multipliée · le signe du nombre oublié |
| Milieu | la moitié du vecteur, pas le milieu · la somme, sans diviser par 2 |
| Distance | la racine carrée oubliée · la somme des écarts au lieu de Pythagore |
| Centre de gravité | divisé par 2 au lieu de 3 · le milieu de [AB], le sommet C oublié |
| Point | le vecteur soustrait au lieu d'être ajouté · les coordonnées du vecteur échangées |
| Parallélogramme | le sommet qui ferait ACBD · le sommet qui ferait ABDC |

## 4. Le banc, la mise en ligne, l'arrêt

**Banc de l'appli** : serveur d'essai (port 3456, données jetables dans le brouillon, comptes d'essai
`parent` et `banc`), une progression fabriquée avec des dates relatives à aujourd'hui qui couvre les
quatre états, les deux raisons, un rappel réussi et un raté, la distance proche de la maîtrise (la
chasse, jamais les tuiles), une compétence acquise sans date, et quelques compétences d'algèbre.
Captures de la page du parent à 390 px (clair, sombre) et sur grand écran, chacune lue.

**Banc du jeu** : une séance poussée jusqu'à la chasse, un calcul faux choisi : le verdict « Ce
calcul… » ; dans les cases, « Tu as calculé » demeure. Captures à 390 px, clair et sombre.

**Mise en ligne**, avec l'accord de Jérôme, après la fusion : `git pull` dans le clone servi ;
`npm run build` du jeu (les messages de la chasse, en ligne aussitôt) ; `sudo docker compose up -d
--build` dans `olympiade/` (l'image copie `commun/`, donc les noms de la séance), puis « healthy ».
Vérification de l'extérieur que les fichiers servis portent la section et les messages.

**Arrêt** : Côme joue une semaine, Jérôme lit la page. Après une semaine, surtout « en cours » ; le
critère du pilote se verra vers la troisième semaine.
