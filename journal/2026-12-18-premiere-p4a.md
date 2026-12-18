# La première, P4a : la chimie, le bloc structure — 17 et 18/12/2026

**Statut :** réalisé sur la branche `premiere-p4a` (partie de `main` à `2bcf645`), commencé le 17/12 au soir, interrompu (le PC mis en veille, puis un changement de compte Claude Code), fini le 18/12. `npm test` vert ; `brique.py` vert ; captures regardées. Pas en ligne.
**Participants :** Jérôme et Claude sur claude.ai (`PROCHAINE-TRANCHE.md`, version du 17/12 à 20 h 15), Claude Code sur le PC

## Les décisions de Jérôme

- La PR #84 (confort et P2) est **fusionnée** ; Jérôme a validé ce qu'elle contenait.
- Il veut P3 et P4 ; le brief propose P4a d'abord (le bloc structure), P4b ensuite. C'est P4a.

## Ce qui est fait

- **Le ménage des branches** (§ 1) : les neuf branches fusionnées supprimées, sur le PC et sur GitHub, avec `confort-et-p2` et `premiere-p1`. Gardées : `ci-essais`, `couverture-seconde`, `figures-blender`, `hors-ligne-h3`.
- **Pas de monde neuf** : cinq modes ajoutés au monde de l'atome, dans `src/ateliers/mondes/molecules.js` (avec son essai), branché dans `atome.js` :
  - `polarite` (`tableau11`) : une liaison entre l'hydrogène ou le carbone (réglage « partenaire ») et un atome que le curseur choisit, de H à F ; l'écart de Pauling, le nuage qui penche, δ+ et δ− ;
  - `alcanes` (`carbone2`) : une chaîne de 1 à 8 carbones, chacun complété d'hydrogènes ; les H sont comptés sur le dessin ;
  - `isomeres` (`carbone3`) : C₄H₁₀ ou C₅H₁₂ (réglage « brute »), le curseur passe d'un isomère à l'autre ; carbones, hydrogènes et ramifications comptés sur le squelette ;
  - `ecritures` (`carbone4`) : une chaîne de 1 à 7 carbones, développée, semi-développée ou topologique (réglage « notation ») ;
  - `groupes` (`carbone5`) : une chaîne de 1 à 5 carbones et un groupe au bout (aucun, –OH, –COOH, –NH₂) ; le nom et la famille changent avec le groupe.
- **Cinq cartes** (`outils/ocean/sources/lycee-12.js`), au moule de la brique, « Lycée · première ». Résumé, adresse, règle, formule et pastille du brief, mot pour mot ; tous dans les cibles du moule (résumés de 135 à 157 signes, adresses de 136 au plus, règles de 283 au plus). Dessins au cran 3.
- **Cinq fiches** (`contenus/tableau.js`, `contenus/carbone.js`), chacune avec un défi d'atelier, un nombre ou un choix, et « Le piège » là où le brief le demande (H–H pour `tableau11`, la molécule retournée pour `carbone3`). L'origine des valeurs est dite : les électronégativités sont celles de Pauling ; on **admet** que chaque carbone veut quatre liaisons.
- **La carte du jeu** : les résumés des cinq étapes, ceux écrits avec la carte, tels quels, passés de `tableau.suite.js` et `carbone.suite.js` aux `.js`, avec cinq pictogrammes. `carbone1` et `carbone12` ne sont pas touchées.
- **La carte des notions** (§ 2.5) : les cinq notions existaient. `formules-semi-developpee-topologique` était rangée parmi les objets : elle passe aux **opérations**, comme le brief le dit. Les quatre autres restent des objets. Noms courts ajoutés : `electronegativite`, `isomeres`.
- **Cachées aux enfants** : les cinq étapes sont dans `PARCOURS_EN_PREPARATION` ; seize étapes cachées en tout (`pente3`-`pente6`, `chute6`, `roue2`-`roue7`, et ces cinq).

Les essais : `commun` 57, appli 816 et 7 sautés sous Windows, jeu 4 161 ; `brique.py` 1 362 vérifications, aucun raté.
Les comptes : **390 étapes jouables, 369 cartes, 76 au moule de la brique** (la planche : dix-neuf feuilles pleines).

Les captures :
- `essais/vues/brique-tableau11…carbone5-recto/verso/vignette.png` (les cartes) ;
- `essais/captures/p4a-tableau11.png` à `p4a-carbone5.png` (les étapes dans le jeu) ; `p4a-carbone5-acide-4.png` (l'acide éthanoïque dans le geste « Greffer un groupe »).

## Ce que les captures ont fait corriger

Avant les captures, les essais étaient verts. En regardant les captures, j'ai trouvé trois défauts, corrigés depuis :

1. **Une erreur de chimie dans le monde.** Le mode `groupes` dessinait deux carbones hydrogénés **plus** –COOH, donc CH₃–CH₂–COOH, et l'appelait « l'acide éthanoïque » : c'est l'acide propanoïque. Le carbone du –COOH est le dernier de la chaîne : avec ce groupe, le monde ne dessine plus que n − 1 carbones hydrogénés (`carbonesDessines`, avec son essai), et écrit H–COOH pour un seul carbone. Le texte du geste le dit.
2. **Les figures d'ouverture donnaient la réponse du pari** : δ− sur le chlore avant qu'on demande où vont les électrons, l'éthane et ses six H avant qu'on demande combien, la forme ramifiée avant qu'on demande s'il y en a une, l'acide avant qu'on demande si le groupe change la famille. Chaque ouverture montre maintenant l'état que l'accroche décrit : H–H, le méthane, le butane en ligne, le pentane développé (l'accroche le disait, la figure montrait la topologique), l'éthane.
3. **Une coupure de ligne après le trait d'union** : « - » en fin de ligne, « COOH » à la suivante. Voir la décision 1.

## Les décisions prises parce que le brief ne les disait pas

1. **Les liaisons s'écrivent avec un trait d'union insécable (U+2011) dans les fiches** : -OH, CH₃-CH₂-CH₃, O-H. Le moule interdit le tiret demi-cadratin « – » dans les textes des fiches, et le trait d'union ordinaire laisse le navigateur couper la ligne après lui. Le monde et les cartes gardent « – ».
2. **`tableau11` a trois défis, pas quatre** : le moule en veut trois au plus. Le défi chiffré « l'écart dans O–H » est retiré ; l'écart se lit dans l'atelier, et le piège H–H et le classement de Na, H, Cl, O restent, comme le brief le demande.
3. **Le défi d'atelier de `carbone5` exige deux choses** : la famille acide **et** deux carbones. Avec la famille seule, un acide à un carbone aurait été félicité d'être « l'acide du vinaigre ».
4. **Le geste « Avec cinq carbones » de `carbone3` part de C₄H₁₀** : un réglage part de la valeur par défaut de l'atelier (règle des fiches du lycée) ; le texte dit « Passe à C₅H₁₂ et glisse ».
5. **Les cartes** : la compétence, la forme d'humour et sa phrase sont de moi. Les formes : voix (`tableau11`), chiffre (`carbone2`), pince (`carbone3`, la phrase de l'ébauche reprise), défi (`carbone4`), absurde (`carbone5`), différentes de celles déjà prises dans chaque île. Aucune référence.
6. **Les titres** : « Qui tire le plus fort ? », avec son point d'interrogation, comme au catalogue ; `carbone5` garde le titre de son étape, « Le petit bout qui change tout » (le brief disait « La poignée de la molécule »).
7. **Pas de `ARCHITECTURE.md` à changer** : pas de monde neuf, un fichier de modes dans le monde de l'atome.

## Les pastilles de P4a, recoupées

- **Pauling, 1932** : l'échelle d'électronégativité, tirée des énergies de liaison.
- **Genève, avril 1892** : la première nomenclature internationale des composés organiques.
- **Berzelius, 1830** : le mot « isomère », publié en 1831, après l'urée de Wöhler (1828), de même composition que le cyanate d'ammonium.
- **Kekulé, 1865** : le benzène en anneau.
- **Gerhardt, « vers 1850 »** : la théorie des types est de 1853 ; elle range les molécules par leurs groupes communs. « Vers 1850 » tient.

## Les dessins qui mériteraient Blender (sans rien faire, § 2.4)

Par ordre :
1. **Le méthane tétraédrique** (`carbone2`) : le dessin plat montre une croix, la molécule est un tétraèdre. Le meilleur premier sujet.
2. **Les deux isomères de C₄H₁₀ en volume** (`carbone3`) : la chaîne en zigzag et la forme en étoile, côte à côte.
3. **Une molécule à groupe caractéristique qui tourne** (`carbone5`) : l'acide éthanoïque, le groupe en couleur.

## Pour claude.ai

- **L'adresse de `carbone5`** dit « –COOH, greffé sur deux carbones ». C'est inexact : dans CH₃–COOH, le groupe est greffé sur **un** carbone, et l'acide en a deux en tout. Gardée mot pour mot ; une correction possible : « –COOH, au bout d'une chaîne de deux carbones ».
- **Les formules KaTeX sont en italique** (*H*, *Cl*, *C*ₙ). En chimie, les symboles des éléments s'écrivent droits : `\mathrm{H}^{\delta+}-\mathrm{Cl}^{\delta-}`. C'est ainsi sur toutes les cartes de chimie, pas seulement celles de P4a : à décider pour toutes.
- **Une espace ordinaire avant « ; »** laisse une ligne commencer par « ; » (le verso de `carbone4`, sa pastille). Les autres sources de cartes font pareil : une espace insécable avant « ; », « : », « ? », « ! » se règlerait dans la fabrique, pour toutes les cartes.

## Questions à Jérôme

1. **Valider** les cinq cartes et les cinq étapes (`http://localhost:5173/#tableau11`, `#carbone2` à `#carbone5`), en particulier les défis d'atelier et le geste « Greffer un groupe ».
2. **Les trois remarques pour claude.ai** ci-dessus : l'adresse de `carbone5` à corriger, les formules en romain et les espaces insécables pour toutes les cartes.
3. **Après P4a** : P4b (finir la chimie), la tranche Blender (le méthane en premier), ou l'atelier des promenades ?
