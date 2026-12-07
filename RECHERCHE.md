# Le moteur de recherche du jeu

> 12 décembre 2026. Demandé par Jérôme le même jour (« il faut un moteur de recherche interne à
> cette appli »), fait avant les cartes de « La boîte noire », sur sa décision. Tout se passe
> dans l'application : pas de serveur, pas d'IA, rien ne part sur le réseau.

## 1. Ce que le joueur voit

Un bouton **Chercher** dans la barre de la carte et dans celle de l'océan. Il ouvre un panneau
par-dessus l'écran : une case, et la liste de ce qui ressemble à ce qu'on tape, dès deux
lettres. Chaque résultat porte sa sorte (étape, île, notion, carte, archipel), son titre et une
ligne qui dit où il est (« Le circuit · Étape 6 · collège », « en construction » quand c'est le
cas). On touche un résultat :

- sur la carte, il mène à l'étape, dans sa région, avec sa fiche ouverte ;
- dans l'océan, une île ou un archipel s'ouvre sur place ; tout le reste mène à son étape sur
  la carte.

Échap referme, Entrée ouvre le premier résultat. Sur l'ordinateur, « #chercher » à la fin de
l'adresse ouvre la carte avec le panneau déjà ouvert : les scripts d'essai s'en servent.

## 2. Ce qu'on cherche, et comment

`jeu-physique/src/recherche/recherche.js` fabrique un index une fois, à l'ouverture :

| Sorte | Ce qui est lu | Où ça mène |
|---|---|---|
| étape | le titre, le résumé, les notions qu'elle touche, le nom de son île | l'étape |
| île | le nom, le sous-titre, l'idée, ce qu'on y fera (le catalogue de l'océan) | l'île, ou sa première étape |
| notion | le nom (la carte des notions) ; seules les notions touchées par une étape de la carte | la première étape qui la touche |
| carte | le titre, la compétence, la règle, la phrase, la ref | l'étape de la carte |
| archipel | le nom | sa première île |

Les accents, les majuscules et la ponctuation ne comptent pas (« equation » trouve « équation »,
« ohm » trouve « d'Ohm »). Chaque mot tapé doit être le début d'un mot du document, dans
n'importe quel ordre. Classement : un mot dans le titre pèse 9 (6 s'il n'est que le début d'un
mot), dans une notion de l'étape 6, dans la ligne de dessous 2, dans le texte 1 ; une étape ou
une île reçoit 3 de plus, une étape qui se joue 1 de plus. « ohm » donne ainsi « Le frein »
(l'étape), puis la notion « La loi d'Ohm », puis « La carte d'identité du dipôle », puis la
carte « Le frein ». Quarante résultats au plus.

## 3. Où c'est écrit

- `src/recherche/recherche.js` : l'index et `chercher(texte)`, logique pure ;
- `src/recherche/recherche.test.js` : onze essais (la normalisation, « ohm », « tambour »,
  tous les mots exigés, une carte par sa ref, chaque résultat mène à une étape de la carte) ;
- `src/recherche/Recherche.svelte` : le panneau ;
- `src/carte/Carte.svelte` (bouton, `ouvrirLeResultat`, la propriété `etapeAMontrer` pour
  arriver de l'océan droit sur une étape), `src/ocean/Ocean.svelte` (bouton), `src/App.svelte`
  (« #chercher », `voirLaCarte(ile, etape)`).

Photos : `jeu-physique/essais/vues/recherche-*.png`.

## 4. La suite possible

L'outil « on arrive avec une question, un parcours est proposé » (`NOTIONS.md` § 6, point 4)
part d'ici : la question trouve une notion, `avantTout` déroule ce qu'il faut avoir croisé
avant, et le parcours s'écrit. Avec ou sans IA pour lire la question. Et la liste en colonne
(« Liste ») n'a pas encore le bouton.
