# L'atelier : une figure qu'on manipule

> 6 décembre 2026, au soir. Ce document sert à qui écrit ou relit une étape jouée dans un
> atelier. Il complète `MOULE.md`, qui décrit la fiche d'une étape.

## 1. D'où ça vient

Le 6 décembre 2026, en voyant les deux premiers prototypes des fiches du collège, Jérôme a
demandé pourquoi les animations 2D et 3D des premières îles n'étaient pas dans le moule. Il a
tranché : **la physique et la chimie du collège se jouent dans des ateliers**, comme le
ressort, la cuve à ondes ou l'établi des premières îles, pas dans des dessins fixes. Il a
demandé un toucher « sensuel » : un palet qu'on lance du doigt, qui glisse, qui rebondit, et
un téléphone qui vibre au choc.

Plutôt que de coder chaque atelier à la main (2 000 lignes, un ou deux jours chacun), on a
fait pour les ateliers ce que le moule avait fait pour les fiches : **une couche générique**,
`src/ateliers/`, qui lit des données. Un atelier est une figure de la fiche, comme un dessin
ou un film ; il se place dans la scène, dans un geste, ou dans un défi.

Le premier essai est « Les flèches » (pousser 2) : la patinoire. Dans la nuit du 6 au 7
décembre, Jérôme a choisi le scénario B (tout au cran 3) et les cinq autres étapes du collège
de l'île ont suivi, sur la même patinoire, plus les poulies (§ 3 bis).

## 2. Ce que l'enfant fait

- Il **attrape** un corps du doigt (ou à la souris), le traîne, le **lâche** : le corps
  garde la vitesse du geste. Pendant qu'il tient, une flèche bleue montre la vitesse.
- Le corps **glisse** (le sol freine plus ou moins), **rebondit** sur les bords et sur les
  autres corps, et le téléphone **vibre** au choc (s'il sait le faire).
- Un bouton **« Pousser »** applique des poussées toutes prêtes, dessinées en flèches
  bleues sur le corps, puis montre leur **somme** en pointillés orange pendant deux secondes.
- Un **réglage** du sol (glace, parquet, moquette) change le frottement.
- **« Recommencer »** remet tout en place.
- Dans un **défi d'atelier**, l'enfant doit amener un corps dans une **cible** : l'atelier
  le dit tout seul quand c'est réussi, et un bouton « Un coup de pouce » donne l'aide.

Vu de dessus, sans pesanteur : c'est une table, une patinoire, une piste.

## 3. La figure « atelier »

```js
{
  type: "atelier",
  vue: [320, 220],                      // de 200 à 360 sur 120 à 280
  sol: { frottement: 0.002 },           // 0,002 la glace, 0,02 le parquet, 0,08 la moquette
  corps: [                              // de 1 à 8
    { id: "palet", forme: "disque", x: 160, y: 110, r: 16, masse: 1, classe: "p", nom: "le palet" },
    { id: "mur", forme: "boite", x: 165, y: 182, largeur: 12, hauteur: 76, fixe: true, classe: "gris" },
  ],
  cibles: [{ id: "but", x: 270, y: 55, r: 30, classe: "jaune", nom: "la cible" }],      // 3 au plus
  poussees: [{ corps: "palet", dx: 0, dy: -3, nom: "Nour" }],                        // 3 au plus, dx et dy de −12 à 12
  reglages: [{ cle: "frottement", nom: "Le sol" }],   // 2 au plus ; « valeurs » facultatif : [{ nom, valeur }, …]
  trace: true,                          // la trace du premier corps, tous les dixièmes de seconde
  objectif: { corps: "palet", cible: "but", mode: "passer" },   // « passer » ou « arreter »
  alt: "…",                             // la description, pour qui ne voit pas
}
```

Un corps peut porter `masse` (1 par défaut) : une poussée lui donne un élan divisé par sa
masse, et les chocs en tiennent compte (un ballon de masse 4 lance une balle de masse 1
plus vite que lui n'allait). `attrapable: false` : le corps bouge mais ne se prend pas au
doigt (la balle du défi de « La petite balle qui s'envole »). Deux poussées sur deux corps
différents (Nour sur toi, toi sur Nour) se dessinent chacune sur son corps ; la somme en
pointillés n'apparaît que sur un corps qui reçoit plusieurs poussées.

### 3 bis. Les poulies

```js
{
  type: "atelier", vue: [320, 280],
  corps: [
    { id: "seau", forme: "boite", x: 110, y: 236, largeur: 40, hauteur: 44, classe: "jaune", nom: "le seau" },
    { id: "main", forme: "disque", x: 158, y: 70, r: 13, classe: "rouge", nom: "ta main" },
  ],
  poulies: { main: "main", charge: "seau", mobile: true, course: 200, plafond: 20 },
  alt: "…",
}
```

Une poutre au plafond, une poulie fixe, la corde, et une poulie mobile sur la charge si
`mobile`. On tire la main vers le bas, de `course` pixels au plus : la charge monte d'autant
(poulie fixe seule) ou de moitié (poulie mobile). 100 pixels valent 1 m ; le compteur en haut
à droite dit la corde tirée et la montée. Aucune physique : la charge suit la main, les deux
corps sont hors du moteur (`chargeDesPoulies` dans `atelier.js`). L'atelier place la main
lui-même, au bout de la corde ; l'élément racine expose `data-corde` pour les essais.

Une petite fonction en tête du fichier de l'île évite de répéter la scène : voir
`patinoire()` dans `contenus/pousser.js`.

## 4. Le défi « atelier »

```js
{ type: "atelier", consigne: "Lance le palet dans la cible.", figure: { type: "atelier", …, objectif: {…} },
  reussi: "…", rate: "…" }   // « rate » est le coup de pouce
```

Le défi est réussi quand l'objectif est atteint. Le vérificateur exige un atelier avec un
objectif, et les deux phrases.

## 5. Où sont les fichiers

| Fichier | Rôle |
|---|---|
| `src/ateliers/atelier.js` | la logique sans écran : le contrôle d'un atelier, la somme des poussées, la vitesse d'un lancer |
| `src/ateliers/Atelier.svelte` | le canevas, le moteur physique, le doigt, les boutons |
| `src/episodes/moule/Figure.svelte` | donne la main à l'atelier quand la figure est de ce type |
| `src/episodes/moule/DefiDuMoule.svelte` | le défi d'atelier, et son coup de pouce |
| `src/episodes/moule/contenus/pousser.js` | les six fiches-ateliers de « Pousser, tirer » : `patinoire()`, `poulies()`, `balances()` |
| `node_modules/matter-js` | le moteur physique (matter.js 0.20, MIT, 85 Ko) |

Pour les essais, l'élément racine de l'atelier porte `data-atelier`, écoute l'événement
`atelier-reussir` (le script `jouer_moule.py` s'en sert : il ne sait pas lancer un palet du
doigt) et affiche la position du premier corps dans `data-position`. Un vrai lancer est essayé
par `/home/molina/essai-college/atelier-pousser2.py` ; les cinq autres ateliers de l'île par
`ateliers-pousser.py` (le mur qui renvoie, l'arrêt sur la moquette, la corde, le choc).

## 6. Ce que l'atelier ne fait pas encore

- Pas de pesanteur ni de vue de côté (une chute, un plan incliné) : à ajouter quand une
  île en aura besoin, par un `monde: "cote"`.
- Pas de ressort ni de corde libre entre deux corps, pas de levier : les poulies (§ 3 bis)
  sont un mécanisme à part, sans physique ; une vraie liaison viendra quand une île en aura
  besoin.
- Pas de 3D : pour une molécule ou une orbite, Blender fabrique le modèle (glTF, voir
  `/home/molina/blender/essai/`) et three.js le fait tourner sous le doigt. Blender 4.5
  tourne sur le serveur sans écran : 6 secondes pour exporter une bille et une règle.
- Les couleurs du canevas sont celles de `Figure.svelte`, recopiées : si la palette change,
  changer `COULEURS` dans `atelier.js`.
