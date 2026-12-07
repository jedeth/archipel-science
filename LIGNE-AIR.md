# L'île « Le poids de l'air »

Ce document complète `CARTE.md` et `CARTE-MAQUETTE.md` (section 12).
Version 1 du 1er décembre 2026. Branche `ile-le-poids-de-l-air`.
État : **l'île est dessinée sur la carte, l'étape 1 se joue. Les onze autres étapes sont en construction.** Les choix de Claude sont listés en section 6, à valider par Jérôme.

> **Note du 07/12/2026** : l'île se joue bien au-delà de l'étape 1 (air1 sur mesure, les autres par le moule et les ateliers du collège) ; « Le bidon qui se froisse » (air2) reste en version simple, mis en attente par Jérôme. État d'ensemble : `ETAT-DE-LA-PLATEFORME.md`.


---

## 1. D'où vient cette île

Elle vient de l'ébauche « L'océan des notions » (1er décembre 2026), qui range les notions de sciences en îles. Jérôme a demandé de travailler d'abord sur ce qui se fait dès l'école primaire, puis a donné son feu vert pour construire celle-ci en premier.

Le sujet : la pression. L'air qui appuie, l'eau qui appuie, ce qui flotte et ce qui coule. L'île va du verre retourné de l'école primaire au souffle qui aspire du lycée.

C'est la première île qui arrive **entière sur la carte avant d'être codée**. Ses étapes se construisent une par une (section 5).

## 2. Les douze étapes

| N° | Titre sur la carte | L'idée | État |
|---|---|---|---|
| 1 | Le verre retourné | l'air appuie, dans tous les sens, et fort | **se joue** |
| 2 | Le bidon qui se froisse | l'air écrase ce qui est vide | en construction |
| 3 | Seize chevaux | deux demi-boules serrées par l'air | en construction |
| 4 | Eurêka | la poussée de l'eau sur un objet plongé | en construction |
| 5 | Flotte ou coule | la forme change tout : le volume d'eau déplacé | en construction |
| 6 | Le clou et la raquette | une force répartie sur une surface | en construction |
| 7 | La colonne de dix mètres | la hauteur de liquide que l'air peut porter | en construction |
| 8 | Plus profond, plus fort | sous l'eau, c'est la hauteur qui compte | en construction |
| 9 | Le fond qui tombe | la poussée de l'eau égale le poids de la colonne | en construction |
| 10 | La seringue bouchée | l'air serré résiste : pression et volume | en construction |
| 11 | La montagne et le ballon | l'air appuie moins en altitude | en construction |
| 12 | Le souffle qui aspire | l'air qui file appuie moins | en construction |

Les titres et les résumés sont dans `jeu-physique/src/carte/episodes.js`. Les niveaux scolaires de chaque étape restent à fixer, étape par étape.

**Les récits historiques ne sont pas écrits.** Les étapes 3, 4, 7, 8 et 11 s'appuient sur des histoires célèbres : les demi-boules, la couronne, les fontainiers, le tonneau, la montagne. Plusieurs sont en partie des légendes. Aucune date, aucun nom, aucun chiffre ne sera écrit dans le jeu avant qu'une source ait été relue. Le titre « Seize chevaux » et la phrase sur le tonneau qui craque sont donc **à vérifier** au moment de construire ces étapes, et à changer s'il le faut.

## 3. Les deux ponts

| Étape de l'île | Épisode relié | La phrase du pont |
|---|---|---|
| Le verre retourné | Le son a besoin d'air (île de la vague) | L'air qu'on ne voit pas : il porte le tic-tac de la montre, et il tient la carte sous le verre. |
| Le bidon qui se froisse | La buée sous la casserole (île de l'eau) | La vapeur redevient de l'eau liquide : de la buée sous la casserole, presque du vide dans le bidon. |

La carte a donc vingt-huit liens. Un pont s'allume quand ses deux étapes sont traversées. Le second ne peut pas s'allumer tant que l'étape 2 n'est pas construite.

## 4. L'étape 1, « Le verre retourné »

Niveau : dès l'école primaire. Pas de savant, pas de date : une cuisine, un verre, une carte. Le nom de la notion n'arrive qu'au cinquième écran. Jusque-là l'étape s'appelle « Le verre retourné » ; ensuite son titre devient « L'air qui appuie ».

### Les sept écrans

1. **L'accroche.** Un verre plein à ras bord, une carte posée dessus. Que se passe-t-il si on retourne le tout ?
2. **Le verre retourné.** Le joueur parie, retourne le verre, enlève la main : la carte tient. Il penche ensuite le verre avec une réglette, jusqu'à le coucher d'un côté puis de l'autre. La carte tient dans tous les sens : ce qui la retient pousse vers le haut, de côté et de biais.
3. **Le petit trou.** Même expérience avec un gobelet percé d'un petit trou au fond, bouché par un doigt. Le joueur parie, lève le doigt : tout tombe. Deux vues expliquent pourquoi. Avec le doigt, l'air ne peut appuyer que par-dessous. Sans le doigt, il appuie aussi par-dessus, aussi fort : les deux poussées s'annulent, il ne reste que le poids de l'eau.
4. **La pesée.** L'air pousse fort comment ? Le joueur parie : comme le poids d'une pomme, d'une bouteille d'eau ou d'un enfant. L'ouverture du verre est posée sur un quadrillage d'un centimètre. Sur chaque carré, l'air appuie comme le poids d'un objet d'un kilo, à peu près. Giac calcule, et deux barres à la même échelle comparent la poussée de l'air au poids de l'eau.
5. **La trouvaille.** Trois encadrés : la pression de l'air, l'atmosphère, pourquoi on ne sent rien. Puis l'origine des deux mots.
6. **La carte souvenir.** « 1954 : un nombre fixé », puis un « vrai ou légende ? ».
7. **La porte.** Un bidon chauffé, bouché, qui refroidit et s'écrase. « Qui l'écrase ? » : ce sera l'étape 2.

### Les nombres

Le verre est droit : 7 cm de large à l'ouverture, 10 cm de haut. Les trois calculs sont faits par Giac, avec les unités.

| Grandeur | Calcul demandé à Giac | Résultat |
|---|---|---|
| Surface de l'ouverture | `pi*(3.5_cm)^2` | 38,5 cm² |
| Poussée de l'air sous la carte, dite en kilos | `101325_Pa*pi*(3.5_cm)^2/(9.80665_(N/kg))` | 39,8 kg |
| Poids de l'eau du verre | `pi*(3.5_cm)^2*10_cm*1_(g/cm^3)` | 385 g |
| Rapport des deux | 39,8 kg divisés par 385 g | 103 fois |

Ces valeurs ont été relues dans le navigateur le 1er décembre 2026. Les fonctions de calcul sont dans `jeu-physique/src/lib/pression.js`.

### Ce que l'étape admet, et le dit au joueur

- Le verre est plein à ras bord. À moitié plein, la carte tient aussi, mais il faut une explication de plus : l'air enfermé se détend. Ce sera pour l'étape de la seringue.
- L'eau mouille la carte et le bord du verre : elle fait joint. Sans ce joint, l'air entrerait et l'eau tomberait.
- Avec le doigt sur le trou, l'eau n'est pas « aspirée » : rien ne la tire. Elle est poussée par-dessous.
- Les forces sont dites « comme le poids d'un objet de tant de kilos ». Le newton viendra dans une autre étape.
- La pression est celle du bord de la mer : 101 325 pascals. Un centimètre cube d'eau pèse un gramme : c'est presque exact.

### Les sources de l'étape 1

Relues le 1er décembre 2026, citées dans `jeu-physique/src/episodes/air1/histoire.js` :

- Bureau international des poids et mesures, résolution 4 de la 10e Conférence générale des poids et mesures (1954) : l'atmosphère normale vaut 101 325 newtons par mètre carré.
- Trésor de la langue française informatisé (CNRTL), articles « atmosphère » et « pression » : l'origine et les premières dates des deux mots.

Le « vrai ou légende ? » dit : « Au bord de la mer, l'air qui se trouve au-dessus d'un mètre carré de sol pèse dix tonnes. » C'est vrai : 101 325 divisé par 9,80665 donne 10 332 kg.

**Non retenu, faute de source relue** : la phrase de Torricelli sur « l'océan d'air », le récit des demi-boules, celui du tonneau.

## 5. Les étapes en construction

Le module `jeu-physique/src/carte/chantiers.js` tient la liste des étapes déjà codées d'une île en chantier. Pour les autres :

- sur la carte, elles restent grises ; leur fiche dit « en construction », sans bouton ;
- la liste ne les montre pas, et le compte du parcours les ignore. Sous les cartes de l'île, une phrase dit combien d'étapes restent à venir ;
- le jeu refuse de les ouvrir, même par une adresse écrite à la main.

**Pour ouvrir une étape de plus** : coder son épisode, l'enregistrer dans `App.svelte`, ajouter son nom dans `ETAPES_CONSTRUITES`. Les nombres de `essais/jouer_carte.py` et de `essais/jouer_parentheses.py` sont alors à relever d'une unité.

## 6. Choix faits sans validation

1. **Douze étapes**, leurs titres, leurs résumés, leurs pictogrammes, leur ordre.
2. **Toute l'île dessinée d'un coup**, onze étapes « en construction ». L'autre choix était de n'ajouter une étape à la carte que le jour où elle se joue.
3. La couleur de l'île, un indigo, et son décor : une manche à air à l'entrée, un ballon au-dessus du sommet.
4. Les deux ponts et leurs phrases.
5. L'étape 1 dans une cuisine, sans savant ni date.
6. Un verre droit de 7 cm sur 10 cm, plein à ras bord.
7. Trois scènes, trois paris. La force dite en kilos.
8. Une carte souvenir, et non une carte à collectionner. La boîte à cartes de l'océan des notions n'existe pas encore dans le jeu.
9. La porte dit « Rejouer l'étape » ; les autres épisodes disent « Rejouer l'épisode ».
10. Sur un écran large, la carte rapetisse encore : elle a maintenant sept îles. La réponse est la carte « en mers, puis archipels, puis îles », validée par Jérôme le 1er décembre, pas encore construite.

## 7. Ce qui est vérifié, et ce qui ne l'est pas

- Sur ordinateur : les tests de `npm test` ; `essais/jouer_air1.py`, qui joue les sept écrans dans Chrome à la taille d'un téléphone et relit les trois nombres de Giac ; `essais/jouer_carte.py` et `essais/jouer_parentheses.py`, rejoués avec les nouveaux comptes.
- Les photos d'écran de l'étape ont été relues une par une.
- **Pas vérifié** : un vrai téléphone, l'APK, un enfant qui joue. L'expérience n'a pas été refaite pour de vrai avec un gobelet percé.
