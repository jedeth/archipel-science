# Tranche E2 ter — La valeur exacte et la case vide

> Écrite le 11/12/2026, après la mise en ligne du clavier mathématique (E2 bis, PR #52). Elle
> règle les deux questions que la relecture d'E2 bis avait laissées à Jérôme (registre d'E2 bis,
> points mineurs 1 et 2). Ses décisions, le 11/12 : « oui pour la case vide, refuse les
> décimales », puis, sur trois questions, les trois réponses recommandées (§ 1).
> Branche `valeur-exacte-case-vide`, dossier de travail `/home/molina/archipel-valeur-exacte`.
> **Seul le jeu change** : ni l'appli ni `commun/`. **Rien en ligne** sans l'accord de Jérôme.

## 0. En deux phrases

Une valeur approchée de la bonne réponse (4,24 ou 4,242640687 pour √18, 0,333 pour 1/3) n'est
plus jugée juste : on la fait réécrire en valeur exacte, sans rien perdre. Dans l'Olympiade, une
réponse qu'on ne peut pas corriger (une case vide, une lettre, une écriture illisible, une valeur
approchée, une panne de Giac) ne compte plus : comme dans « Ma séance », un message dit quoi faire
et la question reste ouverte.

## 1. Les décisions de Jérôme (11/12)

| Question | Décision |
|---|---|
| Une décimale **exacte** (1,25 pour 5/4, un antécédent ; 3,5 pour 7/2, un milieu) | **acceptée** : elle vaut exactement la réponse, comme en classe |
| Une valeur **approchée** de la bonne réponse | **ne compte pas, à réécrire** : « C'est une valeur approchée. Écris la valeur exacte, avec une fraction ou une racine. » |
| Dans l'Olympiade : case vide, lettre, écriture illisible, panne de Giac | **aucune ne compte** : le message, et la question reste ouverte |

## 2. Ce qui se passe aujourd'hui

`jugerUneSaisie` (`jeu-physique/src/olympiade/gabarits.js`) demande à Giac
`evalf((tapé)-(attendu))` et juge juste un écart de moins de 10⁻⁹. Le calcul en nombres à virgule
ne distingue pas 4,242640687 de √18 (écart 1,2·10⁻¹⁰), ni 0,333333333 de 1/3. Le pavé a une
touche « , » ; l'ancienne aide « pas 4,24 » est partie avec le clavier.

Dans l'Olympiade, une réponse illisible ou une panne comptent comme une réponse fausse. Avec le
clavier, un appui sur a/b suffit à allumer Valider : une fraction vide coûte le point, et le
message « Écris-la autrement. » invite à réessayer une question déjà perdue.

## 3. La règle de la valeur exacte

Elle ne touche que les cases **écrites avec une virgule**. Une réponse sans virgule est jugée
comme aujourd'hui (l'écart de Giac, à 10⁻⁹ près) : rien ne change pour 7/2, 3√2 ou √18.

Pour chaque case, on la range dans l'une de trois sortes :

- **exacte** : l'écart est nul (moins de 10⁻⁹) et, si la case a une virgule, elle vaut l'attendu
  **exactement**. Pour le savoir, chaque nombre à virgule est réécrit en fraction par le jeu
  (`4.24` → `(424/100)`, zéros de tête retirés), puis Giac calcule exactement
  `simplify((tapé en fractions)-(attendu))` : la case est exacte si et seulement s'il rend `0`.
  (La fonction `exact()` de Giac ne convient pas : elle change 0,333333333 en une fraction
  *approchée*, 333332121/999996364.)
- **approchée** : la case a une virgule, n'est pas exacte, et son écart avec l'attendu est
  **strictement** plus petit qu'une unité de son dernier chiffre : 10⁻ᵏ, où k est le plus grand
  nombre de chiffres après la virgule dans la case. 4,2 et 4,3 (k = 1, écarts 0,04 et 0,06), 4,24
  (k = 2), 4,242640687 (k = 9) sont des valeurs approchées de √18 ; 4,5 ne l'est pas, elle est
  fausse. *Aligné après la relecture (Important I1)* : « strictement », avec une marge contre
  l'arrondi de Giac (× (1 − 10⁻⁶)), parce qu'un décimal faux d'une unité (3,6 pour 3,5) n'est pas
  une valeur approchée mais un autre nombre ; au-delà de neuf chiffres après la virgule, une case
  à moins de 10⁻⁹ sans être exacte est approchée (registre).
- **fausse** : tout le reste.

Le verdict de la réponse :

- toutes les cases exactes → **juste** ;
- toutes exactes ou approchées, et au moins une approchée → **approchée** (nouveau verdict) ;
- sinon, la recherche des erreurs connues, comme aujourd'hui → **faux**, nommée ou non.

Une valeur approchée d'une *mauvaise* réponse reste fausse. Vérifié le 11/12 avec le vrai Giac,
lancé dans Node : `simplify` rend `0` pour 1,25 − 5/4, (−3,5) − (−7/2), 1,5√2 − √18/2, 9,0 − 9,
et autre chose que `0` pour 4,242640687 − √18 et 0,333333333 − 1/3.

## 4. Ce qui ne compte pas, et le dit

Une seule fonction, pure et essayée, dit si une réponse est **à reprendre** et pourquoi :
`messageAReprendre(jugement)` dans `gabarits.js`. Elle rend la phrase à montrer, ou `null` quand
la réponse se compte (juste ou fausse) :

| Verdict | Message |
|---|---|
| illisible, case vide | « Une case est restée vide. » (inchangé) |
| illisible, lettre | « Écris un nombre : pas de lettre ici. » (inchangé) |
| illisible, autre | « Je n'ai pas su lire ta réponse. Écris-la autrement. » (inchangé) |
| approchée | « C'est une valeur approchée. Écris la valeur exacte, avec une fraction ou une racine. » (`MESSAGE_APPROCHEE`) |
| panne | « Je n'arrive pas à corriger pour l'instant. Réessaie dans un moment. » (repris de la séance) |

- **« Ma séance »** s'en sert à la place de ses deux tests actuels : rien ne change pour elle,
  sauf la valeur approchée, qui ne s'enregistre pas (`ranger` refuse déjà tout verdict qui n'est
  ni juste ni faux).
- **L'Olympiade** fait de même : le message s'affiche sous les cases (`avertissement` de
  `SaisieMath`), aucun résultat n'est ajouté, la question reste ouverte ; le message s'efface à
  la question suivante ou quand une réponse est comptée. Le QCM et oui / non ne changent pas.
- *Ajouté après la relecture, à la demande de Jérôme* : après une panne de Giac, le bouton
  « Passer cette question » ; la question passée ne compte pas et le bilan dit combien ont été
  passées. Sans lui, une panne durable bloquait la série (registre).

## 5. Ce qui ne change pas

- Les réponses sans virgule, les erreurs connues, le QCM, la progression de la séance, l'appli.
- `,5` et le `√` tapé comme un caractère restent refusés (registre d'E2 bis, point mineur 3) :
  le clavier n'écrit jamais un nombre à virgule sans chiffre devant.
- Aucune dépendance nouvelle.

## 6. Comment on vérifie

- En TDD (`gabarits.test.js`) : le faux Giac des essais apprend `simplify((a)-(b))` ; les cas de
  § 3 et § 4, dont 1,25 et 3,5 justes, 4,24 et 4,242640687 approchées, 4,5 fausse, un couple
  dont une case est approchée et l'autre fausse (faux), une case vide, une panne.
- Le vrai Giac dans Node, sur les commandes que le jeu enverra (dans le dossier de brouillon).
- Le banc dans le navigateur, au format du téléphone, avec le vrai serveur et le vrai Giac :
  4,24 pour une distance et une fraction vide dans l'Olympiade donnent le message et la question
  reste ouverte, puis la valeur exacte est jugée juste ; une décimale exacte est jugée juste.
  Captures lues.
- Une relecture neuve ; un registre d'exécution.

## 7. La mise en ligne

Après la fusion par Jérôme et avec son accord : `npm run build` dans `jeu-physique/` du clone servi
(pas de nouvelle dépendance, donc pas de `npm ci`). L'appli ne change pas.
