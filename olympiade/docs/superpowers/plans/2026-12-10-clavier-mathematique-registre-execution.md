# Tranche E2 bis — le clavier mathématique — registre d'exécution

> Exécution du 10/12/2026, d'après la conception
> `docs/superpowers/specs/2026-12-10-clavier-mathematique-design.md` (validée le jour même) et le
> plan `2026-12-10-clavier-mathematique-plan.md`.
> Branche `clavier-mathematique` (depuis `main` `bbff608`), dossier de travail
> `/home/molina/archipel-clavier` (supprimés après la fusion).
> TDD, mutants, banc dans le navigateur avec le vrai serveur et le vrai Giac, puis relecture neuve.
> **Seul le jeu change** : l'appli et `commun/` ne bougent pas, pas de conteneur à reconstruire.
> **En ligne depuis le 11/12/2026** : essayée par Jérôme, fusionnée par lui (PR #52), build du jeu
> dans le clone servi avec son accord (dernière partie, « La mise en ligne »).

## Les chiffres

| | Au départ (`main`) | Après le code | Après la relecture |
|---|---|---|---|
| Essais de `commun/` | 42 | 42 | 42 |
| Essais de l'appli | 727 | 727 | 727 |
| Essais du jeu | 3 252 | 3 342 (50 pour la traduction, 19 pour les touches, 11 pour la correction des champs, 3 pour le chargeur, 7 tirages des fonctions) | 3 342 |
| `jeu-physique/src/clavier/` | — | 6 fichiers, 3 essais | `latex-vers-giac.js` 237 lignes, `touches.js` 134, `mathlive.js` 50, `ChampMath.svelte` 196, `Pave.svelte` 75, `SaisieMath.svelte` 171 |
| Le morceau MathLive | — | 792 Ko, **216 Ko compressés**, chargé à la demande | inchangé |

## Ce qui a été fait

Dix commits, de `0a1bf5a` (la conception) à `26d14f8` (les correctifs de la relecture).

- **Tâche 1, le ménage** (`adea6bc`) : l'essai du matin (`essai-clavier.html`, `src/essai-clavier/`,
  l'entrée `essai` de Vite) retiré ; MathLive **0.111.4**, version figée dans `package.json` et le
  verrou ; sa licence MIT dans `LICENCES/` et au `LISEZ-MOI.md`.
- **Tâche 2, la traduction** (`65a9773`, `src/clavier/latex-vers-giac.js`) : `latexVersGiac(latex)`
  rend `{ ecriture }` pour Giac, ou `{ manque }` : `case-vide` (un `\placeholder`, un groupe ou des
  parenthèses vides), `lettre` (il reste une lettre une fois les commandes retirées), `illisible`
  (tout le reste). Un petit analyseur, par descente récursive : fractions (`\frac`, `\dfrac`,
  `\tfrac`, formes courtes `\frac72`), racine carrée (pas `\sqrt[3]`), puissances, parenthèses
  (`\left(`, `\mleft(`, nues), `\times`, `\cdot`, `\div`, `/`, moins unaire, virgule décimale
  (`{,}`, `,`, `.`), produit implicite entre deux valeurs mais jamais entre deux nombres. Tout ce
  qu'il rend passe la garde de Giac (`estUneEcritureDeNombre`).
- **Tâche 3, les touches** (`b0a81ef`, `src/clavier/touches.js`) : le pavé « nombres exacts », cinq
  rangées, 23 touches (nom lu par un lecteur d'écran, action : `taper`, `poser`, `commande`,
  `valider`) ; `ouVaLaFleche` : au bout de la case x, → passe à la case y ; au début de la case y,
  ← revient à la case x.
- **Tâche 4, la correction des champs** (`8241829`, `src/olympiade/gabarits.js`) :
  `jugerDesChamps(item, champs, interroger)` traduit chaque case, rend `illisible` avec la raison
  (sans appeler Giac) si l'une manque, sinon passe la main à `jugerUneSaisie` (inchangée) ;
  `messageDIllisible(raison)` : « Une case est restée vide. », « Écris un nombre : pas de lettre
  ici. », « Je n'ai pas su lire ta réponse. Écris-la autrement. »
- **Tâche 5, les vues** (`dedda45`) : `mathlive.js` (`creerUnChargeur` : un seul chargement, réglages
  posés avant le premier champ, un échec oublié pour qu'on puisse réessayer) ; `ChampMath.svelte`
  (une case MathLive : pas de clavier virtuel, pas de menu, parenthèses intelligentes, couleurs du
  jeu, Entrée rendue à l'écran) ; `Pave.svelte` (la grille, Valider grisé, « Giac vérifie… ») ;
  `SaisieMath.svelte` (les cases, l'aide, le pavé, l'attente, l'échec).
- **Tâche 6, les deux écrans** (`51157d5`) : « Ma séance » et l'Olympiade remplacent leurs cases
  de texte par `SaisieMath`, dans un `{#key item}`, et jugent par `jugerDesChamps`. Séance : le
  message d'illisible sous les cases, on corrige et on revalide. Olympiade : le message dans le
  verdict, la réponse reste comptée fausse sans erreur nommée (comme avant).
- **Tâche 7, le banc** (ci-dessous) et trois défauts corrigés (`f9d616a`).
- **Tâche 8, la relecture** (ci-dessous), un Important et quatre mineurs corrigés (`26d14f8`).

## Écarts au plan et à la conception

1. × et ÷ sont posés sans case pour le curseur (`\times`, `\div`) : tapés comme caractères, MathLive
   changerait « * » en `\cdot` et « / » en fraction. Les quatre formes (fraction, racine,
   puissance, parenthèses) ont bien leur case.
2. ← qui revient de la case y à la case x : ajouté (le pendant de →).
3. Entrée dans la case x passe à la case y, et ne valide que dans la dernière (la conception disait
   « Entrée valide ») : sinon, au clavier, on ne pouvait pas passer d'une case à l'autre.
4. Cases de 48 px de haut, texte de 22 px (le plan disait 44 et 18) : la taille lue à l'essai du matin.
5. `SaisieMath` reçoit l'`avertissement` et le montre entre les cases et le pavé : sous le pavé, il
   sortirait de l'écran d'un téléphone.
6. L'Olympiade : `valider()` vérifie désormais `occupe` (défaut d'avant E2 bis : Entrée pendant la
   correction relançait Giac et comptait la réponse deux fois ; le bouton, lui, était grisé).
7. Après un chargement raté, deux boutons, « Réessayer » et « Recharger la page » (la conception
   n'avait que le second) : ajouté après la relecture (M4).
8. L'essai des cent tirages couvre aussi les six gabarits tapés des fonctions : l'Olympiade passe
   au clavier pour tous ses chapitres. Formes d'attendus relevées sur 200 graines : N, −N, N/N,
   −N/N, sqrt(N).

## Les mutants

Faits à la main, un script par tâche (hors du dépôt), sur les fonctions pures.

| Fichier | Mutants | Tués |
|---|---|---|
| `latex-vers-giac.js` | 15 | 14 : quatre survivants au premier passage, dont trois vrais trous (groupe non fermé admis, puissance sans base, `\placeholder` seul), comblés par des cas ; une garde redondante (`\sqrt[`) retirée. Le survivant restant (« parenthèse simple non vérifiée ») est équivalent : gardé pour la lisibilité |
| `touches.js` | 12 + 5 (`effacementBloque`) | 17 : un survivant de `effacementBloque` (« même si ⌫ a changé quelque chose ») tué par un cas ajouté (`\frac{}{}+`) |
| `gabarits.js` (`jugerDesChamps`, `messageDIllisible`) | 10 | 10 |
| `mathlive.js` | 4 | 4 |

## Le banc dans le navigateur (hors du dépôt)

Script jamais commité, comme pour E2. Le vrai serveur de la branche (`creerApplication`, données
jetables, comptes d'essai `banc` et `parent`, port 3456) devant le jeu assemblé **dans le dossier de
travail** ; Playwright. Le hasard de la page est fixé, et les séances sont rejouées en Node avec les
vrais modules du jeu : le banc connaît la réponse attendue. Giac est le vrai.

| Partie | Résultat |
|---|---|
| A. Téléphone 390 px, au doigt, une séance par les seules touches : une juste, une erreur nommée, une case vide puis juste, une erreur inconnue, six justes | les dix exercices prévus, l'historique attendu (`SIGNE`, `CALCUL`), mode `trous` ; la case cachée de MathLive porte `inputmode=none` (le clavier du téléphone reste fermé) ; pas de défilement de côté (390 = 390) ; MathLive n'est pas demandé avant d'ouvrir la séance |
| Les touches une à une | a/b au début pose une fraction vide, 7 va au numérateur, ⌫ ×3 vide la case ; → dans une case vide passe à y, ← au début de y revient à x ; 7 puis a/b : `\frac{7}{…}` |
| B. Ordinateur 1280 px, souris et clavier | l'aide « / fait une fraction, sqrt une racine… » visible ; « / » puis ⌫ ×3 au clavier vide la case ; « 2^10 » donne `2^{10}`, et au pavé 2 aⁿ 1 0 → + 1 donne `2^{10}+1` ; une lettre : « Écris un nombre : pas de lettre ici. » ; le pavé fait 408 px de large |
| C. Les neuf gabarits de la séance | tous tapés et **jugés justes par le vrai Giac** (racines, fractions, négatifs) |
| D. Téléphone, thème sombre demandé | le jeu reste clair (il n'a pas de thème sombre) ; la case aussi : curseur, sélection et cases vides lisibles |
| E. Olympiade des vecteurs, série de dix | 10 « Juste. », dont quatre saisies (−5/3 et 10/3 en fractions) ; QCM et oui/non inchangés |
| F. Le morceau MathLive refusé une fois | « Le clavier n'a pas pu se charger. », « Réessayer », « Recharger la page » ; Réessayer montre les cases, sur le même exercice (1 / 10) |
| Réseau | aucune requête hors de 127.0.0.1 ; le morceau MathLive demandé une fois par page |
| Frappe rapide (après la relecture) : trois séances au clavier, processeur ralenti six fois, chaque réponse tapée d'un trait puis Entrée aussitôt, et un « 9 » tapé pendant la correction | 30 justes sur 30 ; le « 9 » n'entre pas |

Seize captures, lues une à une : les portes, l'exercice vide, la fraction au début et en cours, la
case vide, la racine avant validation, l'erreur nommée, « Juste. », le bilan, l'ordinateur (deux),
le thème sombre, l'Olympiade (saisie et QCM), le chargement raté et le réessai.

**Trois défauts trouvés par le banc et corrigés** (`f9d616a`) :
1. **⌫ bloqué** : après a/b, 7, ⌫, ⌫ (ou a/b, ←, ⌫), MathLive met le curseur devant la fraction
   vide, et ⌫ n'efface plus rien : l'élève ne pouvait plus la retirer. Règle `effacementBloque`
   (`touches.js`, essais et mutants) : quand ⌫ ne change plus rien et qu'il ne reste aucun chiffre,
   la case se vide. Au pavé et au clavier.
2. Après la correction, la case active gardait le curseur (bordure bleue) : elle le rend.
3. **Sur ordinateur, le pavé écrasé** : les deux colonnes (figure, réponse) se déclenchaient sur la
   largeur de la fenêtre (`@media`), alors que le jeu tient dans une colonne de 440 px ; la réponse
   n'avait que 160 px (« ( ) » sur deux lignes, « Valider » qui débordait). Elles se déclenchent
   maintenant sur la largeur de l'exercice (`@container`), dans la séance et l'Olympiade.

## La relecture

Un relecteur neuf (le modèle le plus capable), sur tout le diff du jeu et la conception. Il a fait
jouer le vrai MathLive 0.111.4 dans Chromium (45 suites au pavé, 42 au clavier) et le vrai Giac en
Node (environ 150 LaTeX tordus : priorités, moins unaire, puissances, fractions imbriquées, virgule,
parenthèses, espaces LaTeX) : la traduction donne partout la valeur affichée.

**Un Important, I1 : Entrée juste après la dernière frappe faisait juger l'avant-dernier état.**
MathLive annonce un changement (l'événement `input`) dans un minuteur, un peu après la frappe ;
l'écran lisait la case par cet événement, et Entrée, captée tout de suite, validait avant lui.
**Reproduit au banc avant d'être corrigé** (le vrai jeu, processeur ralenti six fois, réponses
tapées d'un trait) : « sqrt117 » puis Entrée → « Écris un nombre : pas de lettre ici. », la case
montrant √117 ; au premier passage, une dizaine de validations mal lues sur deux séances (un
message à tort, ou « Non »). Correctif
(`26d14f8`) : `ChampMath.relire()` recopie la case, et `SaisieMath` l'appelle sur chaque case juste
avant de valider (Entrée ou Valider). Après : 30 justes sur 30 au même banc. Les composants ne
sont pas couverts par les essais automatiques du jeu (vitest sans navigateur) : la reproduction
reste un script du banc.

**Mineurs corrigés** (`26d14f8`) :
- M1 : l'exposant « intelligent » de MathLive (actif par défaut) sortait le curseur de l'exposant
  après un chiffre : « 2^10 » donnait 2¹ suivi de 0. Coupé (`smartSuperscript = false`) ; vu au
  banc : `2^{10}`.
- M3 : on pouvait écrire pendant « Giac vérifie… » ; le verdict portait sur l'ancienne valeur.
  Les cases sont figées pendant la correction (sans perdre le curseur).
- M4 : après un chargement raté, seul « Recharger la page » (qui perd la série) : « Réessayer »
  ajouté, vu au banc.
- M5, M6 : deux commentaires faux (le scénario de ⌫ bloqué, la règle de Valider grisé).

## Points mineurs consignés

1. **Tranché le 11/12 (tranche E2 ter, son registre) — l'Olympiade et la case vide (M2).** Un appui sur a/b allume Valider ;
   valider une fraction vide donne « Non » et « Une case est restée vide. », et le point est perdu.
   Avant le clavier, une case vide ne se validait pas. Conforme au plan, mais contraire à l'esprit
   « l'élève ne perd rien ». Piste : dans l'Olympiade, une case vide (seulement elle) ne compte pas
   et laisse corriger, comme dans la séance. De même, « Écris-la autrement. » invite à réessayer
   alors que le verdict de l'Olympiade est définitif.
2. **Tranché le 11/12 (tranche E2 ter, son registre) — la tolérance (M9, d'avant E2 bis).** `jugerUneSaisie` admet un écart de
   10⁻⁹ : « 4,242640687 » (dix chiffres de calculatrice) est jugé juste pour √18, alors que l'énoncé
   demande la valeur exacte. Le pavé a une touche « , » et l'ancienne aide « pas 4,24 » est partie.
3. M7 : le signe √ tapé comme un caractère (Option+V sur un Mac, ou collé) donne `\surd41`,
   refusé comme illisible ; « ,5 » aussi. Rare (le pavé pose une vraie racine) ; une piste : lire
   `\surd` suivi d'un nombre comme une racine.
4. Pendant le chargement de MathLive, le pavé est là mais ses touches ne font rien, sans le dire
   (le chargement est court : 216 Ko).
5. MathLive met jusqu'à 35 ms à changer de case après Entrée (10 ms après un clic) : une frappe
   plus rapide va dans la case précédente. Une main ne tape pas si vite ; le banc attend 80 ms.
6. Le jeu n'a pas de thème sombre : la case reste claire, comme le reste (voulu).
7. Les quatre avertissements du compilateur dans `Olympiade.svelte` (`state_referenced_locally`)
   datent d'avant.

## La mise en ligne

Tâche 9, le 11/12/2026, chaque pas avec l'accord de Jérôme :

1. **L'essai, par un tunnel** (choisi par Jérôme ; rien en ligne). Un serveur d'essai de l'appli,
   lancé sous `molina` et n'écoutant que sur `127.0.0.1:3456`, servait le jeu de la branche,
   reconstruit dans le dossier de travail, sur des données jetables et deux comptes d'essai
   (jamais ceux des enfants). Jérôme l'ouvre par `ssh -L 0.0.0.0:3456:127.0.0.1:3456 …` depuis
   son ordinateur, son téléphone passant par l'ordinateur sur le même Wi-Fi.
   - Vérifié avant de le lui passer, au format du téléphone : connexion avec le code donné par
     la page parent, √17 tapé au pavé dans « Ma séance », l'Olympiade ouverte, Giac prêt, aucune
     erreur ; refait depuis une adresse « non sûre » (`http://…`, comme celle que voit le
     téléphone : `isSecureContext` faux), sans erreur. Captures lues.
   - Écart : au premier lancement, les mots de passe d'essai n'arrivaient pas au serveur (une
     variable lue avant d'être posée, dans la ligne de lancement) ; vu par la vérification,
     corrigé (le lanceur lit son fichier de mots de passe) avant de passer la main.
   - Jérôme a dit l'avoir essayé ; le serveur, arrêté et supprimé à sa demande, n'avait vu se
     connecter au compte élève d'essai que les vérifications de Claude. Ses retours sont à venir.
2. **La fusion** : branche poussée à sa demande, demande de fusion ouverte et fusionnée par lui
   (PR #52, `main` `f58e884`, identique à `51972ab`).
3. **La mise en ligne**, avec son accord, dans le clone servi : `git pull`, puis dans
   `jeu-physique/` `npm ci` (MathLive est une nouvelle dépendance : sans lui, le build échoue) et
   `npm run build`. Le `dist/` obtenu est identique, fichier par fichier, à celui de la branche
   passée au banc ; le conteneur `algebre` le voit (MathLive et le nouveau `jeu-*.js`).
   L'appli n'a pas changé : pas de conteneur à reconstruire.
   - `npm audit` signale trois alertes (cross-spawn, minimatch, tar) : elles existaient avant la
     tranche, aux mêmes versions, et viennent de `@capacitor/cli`, l'outil qui fabrique l'APK,
     absent du jeu servi. Non traitées ici.
4. **Le ménage** : dossier de travail `archipel-clavier`, branche locale et branche sur GitHub
   supprimés.

Restent les deux questions des points mineurs 1 et 2 (une case vide dans l'Olympiade, la tolérance
qui admet les décimales de calculatrice), à trancher avec Jérôme.
