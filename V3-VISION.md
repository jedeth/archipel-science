# Archipel science V3 : la deuxième refonte — les promenades, les îles et le raisonnement

*Archipel science — 21 décembre 2026. Cadrage de vision, écrit par Claude (claude.ai) à la demande de Jérôme, après la réflexion du 20/12 sur la lignée de modèles (voir l'artefact « La lignée de modèles » et `ATELIER-DES-PROMENADES.md`). Mis à jour le 23 décembre 2026 : le troisième pilier, Giac et le raisonnement (§ 4), à la demande de Jérôme. **Ce n'est pas un plan daté : c'est un horizon.** La V2 n'est pas finie et reste la priorité ; ce document range trois idées trop massives pour elle, pour qu'elles ne se perdent pas, et pour qu'on sache vers quoi on tend quand la V2 aura atterri.*

## 1. Pourquoi une V3, et pas une rallonge de la V2

La **V2** (`V2-PLAN-DE-REFONTE.md`) est claire et en cours : une seule application, trois lieux (Aujourd'hui · Le monde · Mon album), le hors ligne complet, le contenu jusqu'à la première. Les garçons la testent depuis le 20/12. Il reste à la finir : **V2-E** (dissoudre l'ancienne appli, rationaliser l'entraînement / l'Olympiade pour que l'écran soit moins éparpillé), **V2-G** (les images sourcées), **V2-I** (le contenu de première et au-delà), **V2-J** (la lecture à voix haute pour Lélio).

Trois idées, deux nées de la réflexion du 20/12 et une le 23/12, **débordent** ce cadre. Elles ne retouchent pas un écran : elles ajoutent une **couche** à tout l'édifice. Chacune est un cycle en soi. D'où une V3.

## 2. Pilier 1 — Les promenades : la lignée de modèles

**Le cœur intellectuel de la V3.** (Développé dans l'artefact « La lignée de modèles ».)

Un même phénomène, modélisé de plus en plus profond — la **colonne** ; et à chaque niveau, les outils qu'il convoque, venus d'autres domaines — les **appuis** ; un niveau **révèle** le précédent (la mécanique du Chimiodex, généralisée). Le ressort : *sensation → quantitatif (dynamomètre, nombres) → oscillation (temps, fonction) → analytique (dérivée, équation différentielle)*. L'entrée est **phénoménologique** : l'outil n'arrive pas « parce que c'est au programme », mais parce que le phénomène en a besoin.

- **Pourquoi c'est massif** : c'est une **surcouche structurelle** sur tout l'océan des notions — un maillage à révéler phénomène par phénomène, une nouvelle façon de circuler entre des domaines que les programmes tiennent linéaires et séparés.
- **Ce que ça préserve** : l'océan des notions reste la **colonne vertébrale** (la rigueur, les prérequis, la révision, l'entraînement — les quatre objectifs). Règle d'or : **l'océan ordonne les notions ; la promenade les convoque.**
- **Le premier pas, quand la V3 s'ouvrira** : le **ressort** comme pilote déroulé en entier (colonne + appuis + révélations), puis **le nombre** en maths, pour prouver que le gabarit traverse les domaines ; et la forme de données (une surcouche *curatée*, écrite à la main, distincte des lignées mécaniques des briques).
- **Un pas léger, lui, possible dès la V2** : simplement **ranger les cartes existantes du Chimiodex** dans l'album et l'océan (elles sont superbes et déjà construites), sans encore le cadre complet des lignées de modèles. L'intégration *rangement* est de la V2 ; le **cadre des promenades** est de la V3.

## 3. Pilier 2 — Les îles en 3D : se promener dans le monde

**Se déplacer dans un monde en trois dimensions, marcher dans les îles et l'archipel.**

- **Honnêteté d'abord** : c'est **d'abord esthétique et immersif**, plus que pédagogique. Un plaisir, une exploration, une récompense — **pas un prérequis d'apprentissage**. Il faut l'assumer comme tel, et ne jamais le laisser prendre le pas sur le fil de l'enfant.
- **Des fondations existent déjà** : Three.js (les molécules en 3D du Chimiodex et des cartes), la carte isométrique, Blender en lot pour les figures. On ne part pas de rien.
- **Ce qui le rend lourd**, à regarder en face :
  - les **assets 3D** (chaque île modélisée, texturée) — un gros travail de contenu ;
  - la **performance sur un téléphone** d'enfant, pas un PC de jeu ;
  - surtout, le **poids embarqué** : la version hors ligne pèse ~29 Mo aujourd'hui ; un monde 3D l'alourdirait beaucoup — **tension directe avec le hors ligne**, qui est un acquis à ne pas sacrifier ;
  - la navigation elle-même (se déplacer, sans se perdre, sur un petit écran).
- **Les garde-fous** : ne jamais sacrifier le hors ligne ni la sobriété (pas de score, pas de chrono) ; le 3D **optionnel et dégradable** — un appareil modeste, ou le mode hors ligne, garde la carte isométrique qui marche déjà. Le 3D pourrait rester **en ligne seulement**, au moins au début.

## 4. Pilier 3 — Giac et le raisonnement : du juge des réponses au juge des démarches

**L'idée de Jérôme (23/12)** : Giac associé à un générateur d'exercices est bien plus qu'une calculatrice formelle ; en y mêlant la physique, il peut devenir un vrai assistant pédagogique.

**Aujourd'hui, trois rôles se partagent l'entraînement :**

- **le gabarit** porte la pédagogie : il tire les nombres au hasard, écrit l'énoncé, connaît les erreurs classiques et leur message ;
- **Giac juge** : il compare la réponse à la bonne, quelle que soit son écriture, puis aux erreurs connues ;
- **l'engin adaptatif** choisit l'exercice suivant, selon ce qui est fragile.

Giac apporte la **certitude**. Il ne sait pas pourquoi un élève se trompe : cela vient des gabarits, donc des professeurs. La V3 ne lui donne pas ce rôle ; elle élargit **ce qu'on lui fait juger**.

**Quatre étapes, de la plus proche à la plus lointaine :**

1. **Chaque ligne d'un raisonnement.** L'élève écrit sa démarche ligne par ligne ; Giac vérifie que chacune découle de la précédente, et le jeu montre où ça casse. Amorcé dans le plan de 4e (la balance pas à pas, geste G4).
2. **Les unités.** L'élève écrit son calcul avec ses unités, et l'unité du résultat dénonce une erreur que personne n'avait prévue. Aujourd'hui, Giac ne juge que le nombre : l'unité est imposée par l'énoncé.
3. **Un problème entier de physique** : choisir la loi, isoler l'inconnue, calculer, vérifier l'unité et l'ordre de grandeur.
4. **Le modèle contre la mesure.** Dans un atelier, l'élève relève des points, propose une formule, et le jeu dit si elle colle, et à quel écart près.

**Ce qui a été essayé sur le Giac du dépôt, le 23/12 :**

| Demande | Réponse |
|---|---|
| 5 kg × 9,8 m/s² | 49 N |
| ½ × 9,8 m/s² × (2 s)² | 19,6 m |
| ½ × 1 m/s² × 2 s (le carré du temps oublié) | un résultat en m/s, pas en mètres |
| 72 km/h en m/s | 20 m/s |
| isoler g dans z = ½·g·t² | 2z/t² |
| isoler t dans la même loi | deux racines, dont une négative : au jeu de garder celle qui a un sens |
| y″ = −ω²·y | une somme de cosinus et de sinus |

La technique tient, et hors ligne. **Ce qui reste difficile** :

- **une saisie** confortable pour une ligne entière avec ses unités, sur un téléphone ;
- **les pas trop grands ou trop petits** : une ligne peut être juste et sauter trois étapes ;
- **le choix de la loi**, que Giac ne peut pas juger : il faut le décrire dans le gabarit.

**Le premier pas** : isoler une grandeur dans une formule, ligne par ligne, avec la chute libre. Cet exercice existe déjà dans l'ancienne appli, avec ses erreurs nommées.

**Les garde-fous** : une ligne juste mais inattendue n'est jamais une faute ; une case vide non plus ; Giac ne donne jamais la solution avant que l'élève ait essayé.

## 5. Comment les trois piliers se parlent

- Les **promenades** donnent la **structure intellectuelle** : l'évolution des modèles, à travers les domaines.
- Le **raisonnement vérifié** donne la **preuve** : à chaque niveau d'une promenade, l'élève établit lui-même la loi, la compare à sa mesure, et voit où le modèle cesse de coller. C'est cet écart qui appelle le modèle suivant. **Les piliers 1 et 3 se renforcent directement**, et le ressort peut servir de pilote aux deux.
- Les **îles en 3D** donnent l'**expérience spatiale et esthétique** : déambuler. Marcher dans l'archipel en 3D pourrait devenir la façon de *prendre une promenade*. On garde ça comme une possibilité, pas une obligation : les piliers 1 et 3 valent sans le pilier 2.

## 6. Ce qui ne change pas, même en V3

La constitution tient : **Giac** et le calcul exact ; l'**océan des notions** comme colonne vertébrale ; les quatre objectifs (se souvenir, revoir, s'entraîner, découvrir sans limite de niveau) ; et les règles de fabrication (rien en ligne sans l'accord de Jérôme, hors ligne, clés jamais renommées, jamais les comptes des enfants, commentaires en français, pas de score, pas de verrou, pas de chrono visible). **La V3 ajoute ; elle ne casse pas la colonne.**

## 7. L'ordre

1. **Finir la V2** — c'est la priorité ; les garçons la testent. V2-E (une seule appli / l'entraînement rangé), V2-G (images), V2-I (contenu), V2-J (lecture à voix haute).
2. **Deux pas légers en V2** : ranger les cartes du Chimiodex dans l'album ; répondre par une expression entière, jugée par Giac (la tranche du calcul littéral de seconde), qui prépare la saisie du pilier 3.
3. **La V3 s'ouvre quand la V2 est solide.** D'abord le **pilier 1 (les promenades)** — c'est lui qui transforme la pédagogie et qui porte ton ambition —, avec les premières étapes du **pilier 3** sur le même pilote, le ressort. Le **pilier 2 (3D)** ensuite, ou en parallèle comme chantier esthétique, selon l'envie et le poids qu'on accepte.

## 8. Les questions ouvertes de la V3 (pour plus tard, pas maintenant)

- **Lignée de modèles** : une surcouche distincte, écrite à la main, ou une rethématisation des lignées de briques existantes ? (mon avis : distincte.)
- Le **pilote ressort** valide-t-il le gabarit avant de le généraliser ?
- **Le 3D** : un monde complet déambulable, ou une 3D plus légère (une carte en relief, qu'on survole) ? Vaut-il son poids, vu le hors ligne ?
- **3D et hors ligne embarqué** : compatibles, ou le 3D reste-t-il en ligne seulement, au moins d'abord ?
- Le 3D est-il **vraiment** souhaité, ou l'énergie va-t-elle entièrement aux piliers 1 et 3 (la pédagogie) ? À trancher sans se forcer.
- **Le raisonnement ligne par ligne** : une démarche entière compte-t-elle comme une compétence, ou chaque geste (isoler, substituer, calculer) compte-t-il à part ?
- **Les unités** : tapées au clavier, ou posées comme des tuiles ?

---

*En une phrase : la V2 fait **une appli claire, embarquée, jusqu'à la première** ; la V3 ajoute **deux façons de se promener** — par les modèles (l'esprit) et par les îles (les yeux) — et **une façon de prouver**, ligne après ligne.*
