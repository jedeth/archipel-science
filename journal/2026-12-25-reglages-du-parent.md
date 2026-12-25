# Les réglages du parent ne s'effacent plus (25/12/2026)

Branche `reglages-du-parent`, ouverte depuis `main` `6993e55` (la PR #117, le journal de la mise en ligne du
23/12). Brief de claude.ai du 23/12, 23 h 45 (`PROCHAINE-TRANCHE.md`, « la dernière de la V2 »), une seule PR.
**La mise en ligne l'attend** : c'est au passage à la nouvelle version que le défaut se produit.

## 1. Le défaut

Reproduit par claude.ai sur `2f595f4`, et rejoué ici avant la correction (les essais neufs échouent sur le
serveur d'avant) : le parent allume la lecture à voix haute et met « les puissances » en chapitre du moment ;
l'appareil de l'enfant dépose ensuite la copie que l'ancienne page avait laissée en attente
(`POST /api/progression/copie-de-l-appli`), plus récente que la version du serveur. La copie la plus récente
gagne, et elle ne connaît pas les réglages : ils disparaissent. `PUT /api/progression` avait le même défaut par
construction : il écrivait ce qu'il recevait.

## 2. La règle : le serveur est maître des réglages du parent

- **`olympiade/outils/reglages-du-parent.js`** (neuf) écrit la liste **une seule fois** : `enTeteDesCartes`,
  `montrerEnPreparation`, `lectureAVoixHaute`, `chapitresDuMoment`, chacun avec sa façon d'être relu (celle que
  « tout réinitialiser » appliquait déjà, réglage par réglage). Deux fonctions pures : `lesReglagesDe` (les
  réglages lisibles d'une progression) et `remettreLesReglages` (retire ceux qui arrivent, pose ceux du serveur).
- **`PUT /api/progression`** lit le fichier en entier (il ne lisait que `modifieLe`), en garde les réglages, et
  les remet dans ce qu'il écrit. **`copie-de-l-appli`** fait de même, quelle que soit la copie gardée. **Dans les
  deux sens** : un réglage éteint par le parent ne se rallume pas à cause d'une vieille copie.
- **Un élève sans progression sur le serveur** (ou un fichier illisible) : aucun réglage ; ceux qui arrivent sont
  ignorés aussi.
- **« Tout réinitialiser »** garde les réglages par la même liste (les cinq lignes « de même » sont parties).
- **La garde** (`olympiade/test/reglages-du-parent.test.js`) : l'essai lit les routes `/api/parent/…` dans le
  routeur, exige que chacune soit rangée (« règle quelque chose » ou « ne règle rien »), appelle celles qui
  règlent, et échoue si l'une range dans la progression une clé hors de la liste. Vérifié : une clé
  `essaiHorsListe` ajoutée à la route de l'en-tête le fait échouer.
- C'est la seule exception à « le serveur traite la progression comme opaque » (`olympiade/REPRISE.md`) ; elle
  y est notée.

## 3. Les autres marques posées par le serveur : `effacements`, `neuveDepuis`

Regardé, rien à changer :

- **`copie-de-l-appli`** : `reunirReponses` et `reunirValidees` réunissent les marques des deux copies, quelle
  que soit celle qu'on garde (la date la plus récente de chaque marque, la remise à neuf la plus récente). Une
  copie d'avant une marque n'en efface donc aucune ; et une copie d'avant une remise à neuf ne gagne jamais.
  L'essai du 23/12 (« une copie d'avant une remise à neuf ») le tient.
- **`PUT /api/progression`** : il n'écrit que si la page a lu la dernière version (`X-Progression-Base`), et la
  réinitialisation comme la remise à neuf datent `modifieLe` à nouveau : une page qui les ignore reçoit un 409 et
  reprend la version du serveur, marques comprises. La séance du jeu renvoie la version de l'hôte en ne touchant
  que quatre champs (`chez-l-hote.js`) : les marques repartent telles qu'elles sont arrivées. Le risque ne
  reviendrait que si une page, ayant lu la dernière version, en retirait elle-même ces champs ; aucune ne le fait.
  Différence avec les réglages : une marque est une date que la réunion sait comparer ; un réglage éteint ne
  laisse pas de trace, d'où la règle du § 2.

## 4. L'aperçu connaît la classe

- **Le serveur** : `GET /apercu/:eleve/api/compte` rend aussi la classe de l'enfant (rien pour un élève sans
  classe). L'aperçu n'écrit toujours rien (essai et banc).
- **Le jeu** : la classe ne suffisait pas. Le parent arrivait sur **les portes**, l'accueil d'un parent qui joue
  pour lui-même, dont la carte « Ma séance » dit en dur « Dix exercices de vecteurs ». En aperçu (adresse de
  retour `/apercu/come/`, `estUnApercu` dans `src/lib/retour.js`), il arrive désormais sur **« Aujourd'hui »**,
  comme l'enfant, avec sa classe : « Ma séance — Les puissances » pour un élève de 4e. « ← Ma page » est en bas
  d'« Aujourd'hui » en aperçu (il n'était que sur les portes et la carte).

## 5. Les deux autres questions

- **`G_CARRES`** : pas maintenant ; noté dans `ENTRAINEMENT-4E-MATHS.md` (§ 8, point 4) : il viendra avec
  `rac-parfaite` et `rac-cote`.
- **Les souvenirs de l'ancienne appli sur la page du parent** (records, dragon, chute libre) : pas touchés.

## La vérification

- `olympiade/test/reglages-du-parent.test.js` (10 essais) : le tableau du § 1 rejoué, puis l'inverse ; les
  mêmes cas par `PUT` ; une séance faite hors ligne pendant que le parent éteint la lecture et met un chapitre
  (409, puis un renvoi qui apporterait ses propres réglages : ignorés ; la réponse hors ligne est rangée) ; un
  élève sans progression ; « tout réinitialiser » garde les quatre ; la garde de la liste ; l'aperçu de CE2, 4e,
  2nde et sans classe. Cinq échouent sur le serveur d'avant. `src/lib/retour.test.js` : `estUnApercu`.
- Banc **`jeu-physique/essais/reglages.py`** (neuf), vrai serveur, données jetables, 390 px : § 1 rejoué dans
  Chrome (la copie déposée gagne, les deux réglages restent, la séance de leo est « Les puissances ») ; l'inverse
  (la lecture reste éteinte, rien ne s'allume) ; l'aperçu de noe (CE2), leo (4e) et zoe (2nde) montre le même
  programme que l'écran de l'enfant (« La course aux maths », « Les puissances », « Les vecteurs »), sa séance
  se lance (« Le nombre de dizaines… », « Une puissance d'un nombre négatif », « Le quatrième sommet d'un
  parallélogramme »), « ← Ma page » est là, rien n'est écrit. **19/19**, captures lues.
- `retrait.py` : **37/37** (il échouait à 34/37 tant qu'« Aujourd'hui » n'avait pas « ← Ma page » en aperçu).
- `npm test` vert à la racine : `commun` 66, appli 689 (682 et 7 sautés sous Windows ; 679 → 689), jeu 4 849.

## La mise en ligne

Le serveur **et** le jeu ont changé (`App.svelte`, `Aujourd-hui.svelte`, `retour.js`) : depuis la route A, le
build du jeu d'abord, puis le conteneur (`UN-SEUL-DEPOT.md` § 6). Rien en ligne.

## Questions à Jérôme, et ses réponses (25/12)

1. **La carte « Ma séance » des portes** disait « Dix exercices de vecteurs », quelle que soit la classe.
   **Jérôme : « programme de classe ! »** Fait, dans la même PR : `nomDeLaSeance` (`src/seance/programmes.js`)
   donne le nom de la séance que les portes ouvrent, par la règle de `Seance.svelte` : le chapitre du moment
   s'il y en a un, sinon les programmes de la classe, mêlés. La carte dit « Les puissances. Dix exercices
   choisis pour toi : … » (4e avec ce chapitre), « La course aux maths. … » (CE2), « Les vecteurs et la
   physique de 2nde. … » (2nde : les portes ouvrent les deux mêlés, là où « Aujourd'hui » prend le programme
   du jour) ; sans nom, « Dix exercices choisis pour toi ». Essai dans `programmes.test.js` ; banc
   `reglages.py` 22/22 (les portes des trois enfants), capture lue ; `retrait.py` 37/37 ; jeu 4 850.
2. **La mise en ligne** : **pas tout de suite**, Jérôme a encore des modifications.
