# La carte de notion et la carte grise (26/12/2026)

Branche `cartes-de-notion`, ouverte depuis `main` `c5c1e2d` (la PR #120 fusionnée). Brief de claude.ai du 24/12
(`tranches-en-attente/TRANCHE-CARTES-DE-NOTION.md`, retiré par cette PR). Fait **sur le serveur**, dans
`/home/molina/archipel-suite`. Rien en ligne. **Aucune carte n'est validée : aucun enfant n'en voit une**, sauf celui à
qui le parent montre les étapes en préparation.

## 1. Ce qui est entré

- **26 cartes de notion** de seconde (23 de maths, 3 de physique-chimie), attachées à la clé de la notion, sans étape ni
  numéro. La source est `jeu-physique/outils/ocean/sources/cartes-de-notion-seconde-2026.json` ; la fabrique en tire
  `src/ocean/cartes-de-notion.js`. J'y ai ajouté `validee: false` et `illustration: null` : **valider une carte, c'est
  passer son `validee` à `true` dans la source, puis relancer la fabrique**.
- **Trois états** (`src/ocean/carte-de-notion.js`) : la silhouette, la carte grise (« lue, pas encore jouée »), la
  brique en couleurs. L'étape l'emporte toujours.
- **Le fait `carte-lue`** (`commun/journal.js`), sur la clé de la notion, un seul par notion et par joueur. Il se dépose
  aussitôt, attend sur l'appareil sans réseau, et « Tout effacer » l'efface. Le serveur n'a pas changé.
- **« Mon album »** : la carte grise dans sa rangée, un compte à part, la section « À lire ». La fiche d'une île (l'océan)
  montre aussi la silhouette à toucher et la carte grise.
- **La révision ne change pas** : un essai garantit qu'une carte lue n'y entre jamais.

## 2. Ce que j'ai choisi (à dire si cela ne convient pas)

1. **« Lue » = quand on la quitte** : on la referme, ou on glisse vers une brique voisine. Ne pas la retourner compte
   aussi comme lue. C'est le geste le plus simple : rien à demander, rien à expliquer.
2. **Une île où l'enfant n'a que lu entre dans l'album**, sans compter parmi les îles commencées. Sinon la carte qu'il
   vient de lire disparaîtrait de l'écran.
3. **La place d'une carte grise** : là où était sa silhouette ; sinon, dans son île d'accueil, au-dessus de la rangée
   qu'elle prolonge ; sinon, sous les rangées de cette île.
4. **« À lire » est en bas de « Mon album »**, avec un bouton en haut qui y descend : deux gestes depuis « Aujourd'hui ».
   Elle suit la classe (`trousDuParcours`) ; un parent, sans classe, voit tout.
5. **Dans l'aperçu**, le parent voit ce que voit l'enfant, donc aucune carte en relecture si le réglage est éteint, et
   rien ne s'écrit. Pour les relire, il ouvre le jeu pour lui-même.
6. **Les trois pastilles non vérifiées** (`produit-cartesien`, `inegalite-des-moyennes`, `longueur-d-une-courbe`)
   n'entrent pas dans le fichier du jeu : elles restent dans la source.
7. **Au recto, la formule** ; pour « Ranger par classes », qui n'en a pas, le signe de sa nature.

## 3. La vérification

| Commande | Résultat |
|---|---|
| `npm test` | `commun` 66, appli 689, jeu 4 869 (19 neufs) : tous verts, aucun sauté |
| `npm --prefix jeu-physique run build` | copie hors ligne, 239 fichiers |
| `essais/cartes_de_notion.py` (neuf ; vrai serveur, données jetables, comptes fictifs) | 34 vérifications sur 34 |
| `essais/mon-album.py` | vert, après deux retouches du banc : il écarte la section « À lire » de deux règles d'avant elle (« ni pourcentage », « pas de bouton qui pousse ») |
| `essais/brique.py` | vert, aucun raté, avec des délais portés à 90 s dans une copie de travail : ici, la planche à imprimer met 8 à 9 s à s'afficher, sur `main` comme sur la branche, et le banc n'en attend que 10 |

Les autres bancs n'ont pas été rejoués. Le nouveau banc a trouvé quatre défauts de cette tranche, corrigés :

- la formule du recto coupée à la première ouverture, mesurée avant l'arrivée des polices de KaTeX ;
- deux formules plus larges que le verso (`equation-quotient`, `longueur-d-une-courbe`) : elles seules rapetissent ;
- une carte lue ne partait au serveur qu'au passage suivant par l'accueil ;
- « Effacer le parcours » restait grisé pour qui n'avait que des cartes lues.

`faux-positifs-sensibilite`, la plus longue, tient recto et verso à 390 et 360 px, comme les 25 autres.
Les captures (`essais/captures/carte-de-notion-*.png`, que git ignore) : la silhouette (1), la carte ouverte (2), la carte
grise dans l'album (3), « À lire » (4), et quelques rectos et versos (7).

## 4. Les textes

Aucun texte ni formule corrigé. Les 25 formules (une carte n'en a pas) passent KaTeX. Je n'ai pas relu les 26 cartes sur le fond : c'est la
relecture de Jérôme.

## 5. Questions

- Où mettre « À lire » : en bas de « Mon album » (fait), ou ailleurs ? — Jérôme, sur la capture 4.
- La page du parent, dans la liste des faits, écrit « carte-lue : barycentre », tel quel. Rien ne casse, donc je n'y ai
  pas touché (§ 5 du brief). Lui donner une phrase ? — Jérôme.
- « la prochaine », sur une silhouette à lire : ajouter « à lire » pour dire qu'elle se touche ? — claude.ai.

## 6. À reporter dans l'état

`ETAT-DE-LA-PLATEFORME.md` n'est pas modifié (une autre branche est ouverte sur le PC). La ligne à y ajouter :

> **26/12/2026, les cartes de notion** : 26 cartes de seconde se lisent avant d'avoir une étape (« lue, pas encore
> jouée »), dans « Mon album » ; aucune n'est validée, donc aucun enfant ne les voit encore.
