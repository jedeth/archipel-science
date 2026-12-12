# Le registre des cartes validées et le journal de chaque enfant

Écrit le 3 décembre 2026, sur la branche `registre-et-journal`, complété le 4 décembre sur la branche `depot-du-journal`. Ce document décrit les trois premiers chantiers de la plateforme « archipel-science » : le registre, le journal, et le dépôt du journal chez l'appli de la famille. Les suivants ne sont pas commencés : ils sont listés à la fin.

Deux questions, deux réponses.

| Question | Réponse | Où |
|---|---|---|
| Quelles cartes Jérôme a-t-il relues et approuvées, mot pour mot ? | le **registre** | `jeu-physique/src/registre/` |
| Qu'a fait chaque enfant, quel jour, sur quel appareil ? | le **journal** | `jeu-physique/src/lib/journal.js` |

Le registre vit dans le dépôt : c'est un fichier relu et commité. Le journal vit sur l'appareil de l'enfant : c'est une page de sa mémoire.

---

## 1. Le registre des cartes validées

### À quoi il sert

Une carte dit une règle et pose un défi. Si la règle est fausse, l'enfant apprend une erreur. Le registre garantit une chose : **une carte validée ne change plus de fond sans que cela se voie**. Corriger une virgule dans une règle validée fait échouer les tests, jusqu'à ce que la correction soit tracée avec sa raison.

Le registre part vide. Aucune carte n'est validée d'office : c'est Jérôme qui valide, une carte à la fois.

### Le fond et l'habillage

Le registre ne surveille que le **fond** d'une carte : ce qu'elle dit et ce qu'elle demande.

| | Carte de l'océan | Carte des parenthèses |
|---|---|---|
| Fond | titre, notion, règle, phrase, défi | titre, notion, famille, règle, mots, ce que dit la carte |
| Habillage, libre | forme d'humour, dessin, île, numéro | mise en italique, numéro |

La **phrase** drôle fait partie du fond : c'est elle que l'enfant retient. La **forme d'humour** n'en fait pas partie : c'est une étiquette de rangement.

Le **défi** d'une carte de l'océan est déclaré dans `src/registre/defis.js`. Une carte sans défi déclaré ne se joue pas encore : elle ne peut pas être validée. Au 3 décembre, une seule carte de l'océan a son défi, `air1`. Ce que la carte admet sans le démontrer (les « admis ») fait partie du défi.

### L'empreinte

Pour chaque carte validée, le registre garde le fond tel qu'il a été lu, et son **empreinte** : un nombre calculé à partir du texte du fond (SHA-256). Deux fonds identiques ont la même empreinte. Un seul caractère changé, et l'empreinte n'a plus rien à voir.

Le test recalcule l'empreinte de chaque carte validée à partir du code d'aujourd'hui, et la compare à celle du registre. Si elles diffèrent, il dit quelle carte, quel champ, ce qu'il y avait avant et ce qu'il y a maintenant.

### Les commandes

Dans le dossier `jeu-physique/` :

| Commande | Effet |
|---|---|
| `npm run registre` | dit où on en est : cartes validées, cartes validables, cartes pas encore jouables |
| `npm run registre -- voir air1` | montre le fond de la carte, tel qu'il serait validé |
| `npm run registre -- valider air1` | valide la carte : son fond et son empreinte entrent dans le registre, à la date du jour |
| `npm run registre -- reviser air1 --raison "…"` | trace la correction d'une carte déjà validée ; la raison est obligatoire |
| `npm run registre -- retirer air1 --raison "…"` | trace le retrait d'une carte validée |

L'outil n'écrit que dans `src/registre/cartes-validees.json`. Il ne commite rien : le commit reste un geste de Jérôme, et c'est le diff de ce fichier qui se relit.

Rien n'est jamais effacé du registre. Une révision s'ajoute à la liste des révisions de la carte, avec l'ancien fond. Un retrait est une mention, pas une suppression.

### Les fichiers

```
jeu-physique/src/registre/
  cartes-validees.json   le registre lui-même
  defis.js               le défi de chaque carte de l'océan qui se joue
  fonds.js               extrait le fond de chaque carte du jeu
  registre.js            l'empreinte, le contrôle, valider, réviser, retirer
  registre.test.js       49 tests ; c'est lui qui échoue quand un fond validé change
jeu-physique/outils/registre/
  registre.mjs           l'outil en ligne de commande
```

`registre.js` n'est jamais chargé par l'application : il sert aux tests et à l'outil.

### La scène d'un atelier (12 décembre 2026)

Une figure d'atelier ne porte pas ses nombres : elle nomme une scène (« la machine 1 » du monde des
fonctions), et c'est le fichier du monde qui dit ce qu'elle fait (la recette 2x + 1, une glissière
de −2 à 10). Geler la figure seule laisserait la machine changer sans que le registre le voie.

Pour les mondes **gelés** (`MONDES_GELES`, dans `src/registre/defis-du-moule.js`), le fond d'une
figure d'atelier contient donc aussi sa **scène** : ce que le compteur affiche à chaque cran de la
glissière, pour chaque combinaison des réglages proposés. Les lignes qui ne changent pas sont
écrites une fois (« la boîte est fermée ») ; les autres, une par cran (« f(10) = 21 »). Si une
recette, un tableau ou une glissière change, le test dit quelle carte et quel cran.

Le 12 décembre 2026, le monde des fonctions est gelé le premier (La boîte noire, la première île à
valider). Le même jour, pour la semaine 2 de la découverte (les sept étapes de maths de seconde,
`decouverte/les-sept-de-seconde.md`), suivent les réels (zero8, zero9, recette9, racine9), la
balance (balance3 à balance8) et la logique (robot11, robot12). Un monde entre dans la liste quand
sa première île vient à la validation, une fois vérifié que son compteur ne dépend pas du hasard et
que son curseur va par crans.

### Ce que le registre ne voit pas

- **Les ateliers des mondes pas encore gelés** (tous sauf les fonctions, les réels, la balance et
  la logique, au 12 décembre 2026) : seule leur figure est gelée, pas ce que fait leur monde. Le geler au moment de valider
  leur île (voir plus haut).

- Si quelqu'un retouche à la main, dans le JSON, **le fond et l'empreinte ensemble**, le test ne voit rien. Seul le diff git le montre. C'est pourquoi le registre se relit à chaque commit qui le touche.
- Les cartes du Chimiodex ne sont pas encore branchées au registre.
- Les cartes des parts du gâteau sont sur une autre branche. Après sa fusion, il faudra déclarer `parts1` à `parts5` dans `defis.js`.

---

## 2. Le journal de chaque enfant

### Un état ou des faits

Avant, le jeu retenait un **état** : la liste des étapes traversées, réécrite à chaque fois. Deux appareils qui réécrivent le même état s'écrasent l'un l'autre.

Maintenant le jeu retient des **faits** : « l'étape `air1` a été traversée le 3 décembre sur tel appareil ». Un fait ne se modifie pas et ne s'efface pas. On en ajoute. Réunir deux journaux, c'est mettre leurs faits ensemble et retirer les doublons : rien ne se perd, dans quelque ordre que ce soit.

L'état se **calcule** à partir des faits. La liste des étapes traversées que montrent les écrans est une vue du journal.

### La forme d'un fait

```json
{
  "id": "un identifiant tiré au hasard",
  "quand": "2026-12-03T19:41:07.512Z",
  "qui": null,
  "appareil": "l'identifiant de cet appareil",
  "fait": "etape-traversee",
  "sur": "air1"
}
```

| Sorte de fait | Ce qu'il dit | `sur` |
|---|---|---|
| `etape-traversee` | une étape a été jouée jusqu'au bout | le nom de l'étape |
| `carte-gagnee` | une carte est entrée dans la collection | l'identifiant de la carte |
| `parcours-efface` | le bouton « Tout effacer » a été pressé | rien |

Un fait repris de l'ancienne mémoire porte en plus `"reprise": true`.

### Les règles

- **Un fait de traversée au plus par étape, par jour et par joueur.** Rejouer `air1` trois fois le même jour laisse un seul fait. La rejouer le lendemain en ajoute un : on saura qu'elle a été reprise. Deux enfants qui la traversent sur le même appareil ont chacun leur fait (depuis le 4 décembre).
- **Une carte se gagne une fois.**
- **« Tout effacer » est un fait.** Les vues repartent de ce fait. Les faits d'avant restent dans le journal.
- **Un fait nouveau est toujours daté après le dernier fait connu**, même si l'horloge de l'appareil a reculé.
- **Avant d'écrire, on relit.** Deux onglets ouverts ne s'écrasent pas : chacun réunit ce que l'autre a écrit.
- **Une page abîmée n'est jamais écrasée.** Si la mémoire contient autre chose qu'un journal lisible, elle est copiée à côté avant toute écriture.

### La reprise : personne ne repart de zéro

Au démarrage, si le journal de l'appareil est vide, le jeu regarde ce que l'ancienne mémoire savait : les étapes du carnet, les cartes du Chimiodex. Tout cela entre dans le journal, marqué « reprise ». La reprise n'a lieu qu'une fois : dès que le journal contient un fait, c'est lui qui fait foi (depuis le 4 décembre).

Les faits repris portent la date de la reprise, pas celle du jour où l'étape a été jouée : l'ancienne mémoire ne gardait pas les dates.

L'ancien carnet reste tenu en double, mais il ne fait plus que redire le journal : à chaque démarrage et à chaque écriture, il est remis d'accord avec lui. Revenir à une version d'avant ne ferait rien perdre. En revanche, ce qui serait joué avec cette ancienne version ne serait pas repris au retour, puisque le journal n'est plus vide.

### Où c'est rangé sur l'appareil

| Page de la mémoire | Contenu |
|---|---|
| `jeu-physique:journal:v1` | le journal |
| `jeu-physique:appareil:v1` | l'identifiant de l'appareil, tiré au hasard une fois |
| `jeu-physique:joueur:v1` | l'enfant rattaché à l'appareil ; écrite quand il répond « Oui, c'est le mien » (section 3) |
| `jeu-physique:depot:v1` | ce que le dépôt retient : le compte suivi, où il en est, les comptes qui ont répondu non |
| `jeu-physique:parcours:v1` | l'ancien carnet, tenu en double |

### Les fichiers

```
jeu-physique/src/lib/
  journal.js                    la logique pure : la forme d'un fait, lire, écrire, réunir, les vues
  journal.svelte.js             la partie vivante, branchée sur la mémoire de l'appareil
  journal.test.js               38 tests
  progression.svelte.js         lit désormais ses étapes dans le journal
  progression-vivante.test.js   9 tests qui chargent le jeu devant une fausse mémoire
```

### Ce que le journal ne fait pas encore

- **Dans l'application installée, il ne sait pas qui joue et rien ne quitte l'appareil.** Le dépôt de la section 3 ne marche que dans le jeu ouvert depuis l'appli de la famille. Pour l'APK, ce sera le chantier 5.
- **Deux onglets ne se rafraîchissent pas en direct.** Chacun voit les faits de l'autre à sa prochaine écriture, à sa prochaine synchronisation ou à son prochain chargement.
- **Les parenthèses** gardent leur propre mémoire, chez leur hôte.
- **« Tout effacer » vaut pour tous les appareils de l'enfant**, une fois les journaux réunis. C'est voulu : la vérité, chez l'appli de la famille, garde tout, et le parent voit ce qui a été effacé.

---

## 3. Le dépôt du journal

Écrit le 4 décembre 2026. La moitié serveur est dans le dépôt de l'appli de la famille, branche `chantier-3-journal-du-jeu` ; sa conception s'y trouve dans `docs/superpowers/specs/2026-12-04-chantier-3-journal-du-jeu-design.md`.

### Le principe

Le journal de l'appareil reste la mémoire du jeu. La **vérité** est chez l'appli de la famille : un fichier par enfant, qu'on ne fait qu'allonger. Quand le jeu est ouvert depuis l'appli, il y dépose les faits de l'enfant connecté, et reçoit ce que cet enfant a fait sur ses autres appareils. La page du parent lit ce fichier.

Sans adresse de retour, donc dans l'application installée, le jeu ne fait aucun appel.

### Trois règles

| Règle | Ce qu'elle dit |
|---|---|
| Qui joue | Un fait porte le nom du compte connecté. Sinon, celui de l'enfant à qui l'appareil est rattaché. Sinon, aucun nom. |
| Le dépôt | Élève connecté : ses faits partent dans son journal, quel que soit l'appareil. Un parent ne dépose jamais. |
| Le rattachement | Le jeu demande une fois : « Cet appareil est-il à toi ? ». Oui : les faits sans nom deviennent les siens, et l'appareil reçoit son journal. Non : c'est retenu pour ce compte, rien n'est reçu. |

Un bouton de la liste, « Ce n'est pas mon appareil » ou « C'est mon appareil », permet de changer d'avis.

### Quand

- À l'ouverture du jeu et au retour de chaque épisode.
- À l'entrée dans un épisode, le jeu demande seulement qui joue, pour que les faits de l'épisode portent le bon nom.
- Quand le joueur revient sur l'onglet. Sur la carte, tout est synchronisé. Au milieu d'un épisode, le jeu demande seulement qui joue : la carte ne change pas dans son dos.
- Après « Tout effacer ».

Une seule synchronisation tourne à la fois. Les demandes qui arrivent entre-temps se fondent en une seule.

Chaque demande à l'appli a quinze secondes pour répondre. Passé ce délai, elle est coupée et le jeu dit « pas de réseau » : une connexion qui traîne ne bloque pas les synchronisations suivantes.

### Les deux doubles

Le carnet du parcours et la collection du Chimiodex sont encore tenus en double. Ils sont remis d'accord avec le journal à chaque paquet de faits reçu, et pas seulement à la fin : une longue réception coupée au milieu ne laisse pas de double en retard. Si un effacement plus récent que tout ce que l'appareil savait vient d'arriver, le laboratoire repart de son premier rang.

Avant une synchronisation complète, le jeu relit aussi le journal de l'appareil : ce qu'un autre onglet a reçu ou effacé est pris en compte.

Si l'appareil n'arrive pas à écrire son journal, parce que le stockage est plein ou interdit, le jeu ne note pas les faits comme déposés et n'avance pas dans la réception : tout sera redemandé la fois suivante. Le carnet garde alors ce qu'il sait, sans se régler sur un journal qui n'a pas pu être écrit.

### Ce que le jeu dit au joueur

| Situation | Ce qui s'affiche |
|---|---|
| « Oui » sans réseau | « Pas de réseau : réessaie dans un instant. » La question reste posée. |
| L'appareil ne peut rien retenir | « Cet appareil ne peut pas retenir ta réponse : son stockage est plein ou interdit. » |
| « Non » sur un appareil qui ne retient rien | La question n'est plus reposée de la visite. |

La carte, l'océan et la liste lisent la collection dans le journal : une carte gagnée ailleurs apparaît sans recharger.

### Les fichiers

```
jeu-physique/src/lib/
  depot.js                      la logique pure : les adresses, la page du dépôt, la synchronisation, les phrases
  depot.test.js                 78 tests, avec un faux stockage et un faux réseau
  depot.svelte.js               la partie vivante : la file d'attente, la question, la surveillance de l'onglet
  depot-vivant.test.js          26 tests qui chargent le jeu devant un faux hôte
jeu-physique/src/composants/
  QuestionAppareil.svelte       le bandeau « Cet appareil est-il à toi ? »
jeu-physique/src/carte/
  laboratoire.js                accorderLeLaboratoire() : la collection et le rang remis d'accord
```

### Les limites

- **L'application installée ne dépose pas.** Chantier 5.
- **Sur un appareil partagé**, la carte reste celle de l'appareil : elle mêle ce qu'y ont fait ses joueurs. La vérité est bien rangée par enfant.
- **Une carte du laboratoire déjà gagnée sur l'appareil** n'est pas notée de nouveau pour un autre joueur. Les traversées, elles, sont comptées par joueur.
- **Un « Oui » donné par erreur** dépose pour de bon les faits sans nom de l'appareil.
- **Il faut du réseau pour répondre oui** : le jeu revérifie qui joue avant de rattacher, et le dit quand il n'y arrive pas.
- **Quand l'appli ne répond pas**, ou que la session s'est éteinte, l'appareil compte pour l'enfant à qui il est rattaché. Un autre enfant qui y jouerait à ce moment-là verrait ses faits rangés chez le propriétaire. La vérification à l'entrée de chaque épisode réduit ce cas, sans le supprimer.
- **Un journal plein** : l'appli refuse les faits neufs au-delà de 2 Mo par enfant. Le jeu les tient tout de même pour déposés ; la page du parent dit que le journal est plein.
- **Des faits sans nom peuvent finir chez deux enfants** : si l'un dit oui, puis « Ce n'est pas mon appareil », et qu'un autre dit oui ensuite.
- **Un journal du serveur restauré depuis une sauvegarde** : le jeu le remarque quand le fichier est plus court qu'avant, et redépose tout. Si le fichier a déjà été rallongé par un autre appareil au point de dépasser son ancienne taille, le jeu ne remarque rien et ce qui manquait n'est pas redéposé.
- **L'horloge de l'appareil** date les faits. Le serveur garde aussi l'heure de réception.
- **Les règles de forme d'un fait sont écrites deux fois**, ici et dans l'appli, jusqu'à la réunion des dépôts.

---

## 4. La suite, pas commencée

Aucun de ces chantiers n'est commencé. Chacun attend un feu vert.

| Chantier | Ce qu'il apporte |
|---|---|
| 4 | un seul dépôt ; algebre devient l'île de l'Olympiade |
| 5 | l'application installable, le rattachement d'un appareil à un enfant, la boutique privée |
| 6 | les cartes de calcul pour Lélio |
| 7 | la boîte à cartes et le rendez-vous de la semaine |
