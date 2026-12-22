# L'archipel du courant — recherche de contenu (prêt pour Claude Code)

*Archipel science — 22/12/2026, par claude.ai. Le premier archipel de l'océan des notions appliquées (`MER-INTERIEURE-PRO-TECHNO.md`, décidé le 22/12 : on commence par le courant). Ceci est de la **préparation de contenu** : l'histoire vérifiée, les références, les erreurs typées, l'atelier et les ponts, île par île — pour que Claude Code ait de quoi bâtir sans repartir de zéro. **Rien n'entre dans une carte avant re-vérification des sources (§ Sources).** Rien en ligne sans l'accord de Jérôme.*

## Comment Claude Code s'en sert (quand la tranche sera lancée)

1. Dessiner les quatre îles dans `jeu-physique/outils/ocean/sources/iles-physique.js` : `{ nom, arch: "courant", sym, sous, etapes:[[titre, notion, niveau]] }`. Les notions sont **déjà** des talons dans `talons.js` (clés ci-dessous, jamais renommées) : on leur **dessine une étape**, on ne crée pas de notion.
2. Construire cartes + fiches **au nouveau moule de la brique** (`MOULE-DE-LA-BRIQUE.md`), avec la pastille « instrument/loi/objet/opération », l'histoire (date, savant, source) et l'image sourcée.
3. Les ateliers au curseur : réutiliser l'existant, créer les deux manquants (§ ateliers).
4. Les **erreurs typées** alimentent l'entraînement (gabarits, au moule de `gabarits.js`, vérifiés par Giac) — c'est le lien avec V2-E.
5. Gel : les talons restent invisibles aux enfants jusqu'à validation, île par île.

Humour métier (règle validée, `AUDIT-FILIERES-TECHNIQUES` § 6) : il vient du métier, jamais de l'élève. Les expressions-notions de cet archipel : **« faire sauter les plombs »** (surintensité), **« c'est pas la bonne phase »** (triphasé), **« ça tire »** (un circuit qui consomme), **« mettre à la terre »**.

---

## Île 1 — Le courant qui tourne  (sym ∿, sous : « L'alternatif : valeur efficace, puissance, Fresnel »)

**L'idée.** Une prise n'est pas une pile : sa tension monte et descend **50 fois par seconde**. On la regarde à l'oscilloscope : une sinusoïde. **230 V n'est pas la crête** (≈ 325 V) — c'est la valeur **efficace**, celle qui chauffe autant qu'un continu de 230 V. La puissance a trois visages : active (W, ce qui travaille), réactive (var, ce qui fait l'aller-retour), apparente (VA, ce que paie l'industriel). Et **la flèche qui tourne** pour représenter la sinusoïde (le vecteur de Fresnel) **est un nombre complexe**.

**Les étapes.** `grandeur-sinusoidale` (amplitude, période, fréquence, phase) → `valeur-efficace` (le √2, 325 V crête → 230 V efficace) → `puissance-active-reactive` (W / var / VA, le facteur de puissance cos φ) → `representation-de-fresnel` (le vecteur tournant) → `lineariser-combiner-sinusoides` (a·cos ωt + b·sin ωt = A·cos(ωt + φ)).

**L'histoire (vérifiée).** *La guerre des courants.* Edison défend le continu ; Tesla et Westinghouse, l'alternatif. La bataille se gagne à la **foire de Chicago (Exposition colombienne), 1893** : Westinghouse emporte le marché pour ~**399 000 $** contre ~554 000 $ pour la General Electric d'Edison, en alternatif. C'est la première foire **tout électrique** ; le président Grover Cleveland allume **100 000 lampes** le **1er mai 1893** ; ~**27 millions** de visiteurs voient la « Ville blanche ». La centrale alternative de **Niagara** suit en 1895. — Puis **Steinmetz, 1893**, « Complex Quantities and Their Use in Electrical Engineering » (Congrès électrique international, Chicago) : il met les **nombres complexes** dans l'alternatif, avec **j** comme opérateur de rotation de 90°. Le vecteur de Fresnel que l'électricien dessine, Steinmetz en fait un nombre complexe. *(Note : « représentation de Fresnel » est le nom français du vecteur tournant ; la formalisation complexe est de Steinmetz.)*

**Les références.** Réel : **RTE** et le réseau français (50 Hz) ; la **facture en kVA** (la puissance souscrite, pas les watts) ; **Niagara**. Pop : le film **« The Current War »** (2017, Cumberbatch en Edison) ; le téléphone qui dit « 230 V ~ ».

**Les erreurs typées (pour l'entraînement).** Confondre **crête et efficace** (325 vs 230) ; oublier le **√2** ; **additionner deux tensions sinusoïdales sans la phase** ; confondre **active (W)** et **apparente (VA)** ; prendre **cos φ = 1** toujours.

**L'atelier.** Un oscilloscope-jouet : une sinusoïde dont on règle amplitude / fréquence / phase, avec sa valeur efficace affichée. Puis **deux sinusoïdes à additionner**, les deux vecteurs de Fresnel qui tournent à côté et leur somme. → **Nouveau monde « sinusoïde / Fresnel »**, parent du monde « roue » de la trigo (le sinus comme hauteur d'un point qui tourne) : à faire dériver de lui, pas à recopier.

**Les ponts.** `representation-de-fresnel` ↔ **nombres complexes** (STI2D, prépa) ; `grandeur-sinusoidale` ↔ le monde **« roue »** (trigo) ; `lineariser-combiner-sinusoides` ↔ **cos(a + b)** (trigo de première).

---

## Île 2 — Le fer qui aimante  (sym ⌁, sous : « Induction, transformateur, moteur, triphasé »)

**L'idée.** Un aimant qui **bouge** près d'une bobine y fait naître un courant (Faraday). Deux bobines autour d'un **même fer** : la tension se transforme — on transporte en **haute tension** (peu de pertes) et on abaisse chez soi. Trois bobines à 120° parcourues par trois courants déphasés font un **champ qui tourne sans rien qui tourne** : le **moteur asynchrone**, celui de presque toutes les usines — et de la voiture Tesla.

**Les étapes.** `loi-de-lenz` (le courant induit s'oppose à la cause qui lui donne naissance) → `transformateur` (rapport des spires, élévateur/abaisseur, le fer **feuilleté** contre les courants de Foucault) → `reseau-triphase` (trois sinusoïdes à un tiers de tour) → `moteur-asynchrone` (le champ tournant, le **glissement** : le rotor court après le champ sans le rattraper).

**L'histoire (vérifiée).** **Faraday, 1831** : l'anneau de fer à deux bobines, la première induction (mémoire lu le 24 novembre 1831). *Le transformateur* : **Gaulard** (français) et **Gibbs**, brevet 1882-83, montré à l'**exposition de Turin, 1884** ; les Hongrois **ZBD** (Bláthy, Déri, Zipernowsky, société Ganz, Budapest), transformateur **toroïdal, 1885**, à **tôles feuilletées** contre les courants de Foucault ; **Stanley, 1885-86** (Great Barrington), le noyau **E-I** en acier au silicium, la forme encore utilisée. *Le moteur* : **Tesla**, brevet **US 382 279** (déposé le **12 octobre 1887**, accordé le **1er mai 1888**), exposé dans « A New System of Alternate-Current Motors and Transformers », AIEE, Columbia, **16 mai 1888** : le **champ magnétique tournant**, le système polyphasé (~40 brevets). **Galileo Ferraris**, indépendamment, montre un moteur à champ tournant dès 1885 (publié 1888).

**Les références.** Réel : **RTE** et les lignes **très haute tension** (pourquoi : moins de pertes Joule, donc on monte la tension et on baisse le courant) ; le **TGV** (moteurs asynchrones) ; la **voiture Tesla** (moteur à induction, nommé d'après lui) ; le **transformateur** jaune sur le poteau. Pop : la guerre des courants (suite de l'île 1).

**Les erreurs typées.** Inverser le **rapport de spires** (élévateur ↔ abaisseur) ; croire qu'un transfo marche **en continu** ; se tromper de **sens du courant induit** (Lenz) ; croire que le **rotor tourne à la vitesse du champ** (oublier le glissement) ; confondre pertes **cuivre** (Joule) et **fer** (Foucault/hystérésis).

**L'atelier.** Le monde **« aimant »** existe (champ, induction) : à **étendre** pour le **champ tournant** (trois bobines, un vecteur champ qui tourne, trois sinusoïdes dessous). Un **transfo-jouet** : deux bobines, un curseur sur le nombre de spires, la tension de sortie qui suit.

**Les ponts.** `loi-de-lenz` ↔ `induction` (océan fondamental) ; `reseau-triphase` ↔ `grandeur-sinusoidale` (île 1) ; le champ tournant ↔ `representation-de-fresnel` (trois vecteurs à 120°, la somme nulle).

---

## Île 3 — L'interrupteur électronique  (sym ⎓, sous : « Redresseur, onduleur, hacheur »)

**L'idée.** Comment passer du **continu** d'une batterie à l'**alternatif** d'un moteur, ou l'inverse, **sans aucune pièce qui bouge** ? Avec des interrupteurs qui s'ouvrent et se ferment des milliers de fois par seconde : le **redresseur** (alternatif → continu), l'**onduleur** (continu → alternatif), le **hacheur** (continu → continu réglable). C'est l'**électronique de puissance** : le chargeur du téléphone, le panneau solaire qui injecte au réseau, le variateur du TGV, la plaque à induction.

**Les étapes.** `redresseur` (diodes, alternatif → continu, l'ondulation et le condensateur de lissage) → `onduleur-hacheur` (interrupteurs commandés, **découpage**, la MLI qui fabrique une pseudo-sinusoïde).

**L'histoire (vérifiée).** **Peter Cooper Hewitt, 1902** : le **redresseur à vapeur de mercure**, tiré de sa lampe à vapeur de mercure (1901) — le premier redresseur de puissance, **la naissance de l'électronique de puissance**, utilisé dès 1905 à Schenectady. Puis le **thyristor (SCR)**, **General Electric, 1957** (Clyde, New York ; Gordon Hall et Frank Gutzwiller), un composant **à quatre couches p-n-p-n** (~1000 V) qui remplace les redresseurs à mercure et les thyratrons : la révolution de l'électronique de puissance moderne (variation de vitesse, HVDC).

**Les références.** Réel : le **chargeur de téléphone** (un minuscule découpage + transfo) ; l'**onduleur** du panneau solaire ; le **variateur** du TGV ; la **plaque à induction** (un onduleur haute fréquence). 

**Les erreurs typées.** Confondre **redresseur et onduleur** (le sens de conversion) ; croire qu'un redresseur simple donne du continu **lisse** (oublier l'ondulation) ; oublier que le **découpage** crée des harmoniques / du bruit.

**L'atelier.** Un signal alternatif qu'on **redresse** (valeur absolue, puis lissage par un condensateur) ; des interrupteurs qu'on ouvre/ferme pour fabriquer une **pseudo-sinusoïde** (MLI). Monde léger nouveau, ou extension du monde **« circuit »**.

**Les ponts.** `redresseur` ↔ **valeur absolue** (fonction, fondamental) ; `onduleur-hacheur` ↔ `grandeur-sinusoidale` (île 1) ; le découpage ↔ `echantillonnage` (archipel du signal).

---

## Île 4 — Les plombs  (sym ⊝, sous : « La protection : surintensité, différentiel, terre »)  — une île **instrument**

**L'idée.** L'électricité tue. Trois gardiens dans le tableau : le **disjoncteur / fusible** (contre la surintensité et le court-circuit), le **différentiel** (contre la fuite à la terre, pour l'humain), la **terre** (le chemin de secours). Le différentiel **compare le courant qui part et celui qui revient** : s'il en manque (ça fuit par un corps), il coupe en quelques millisecondes. **Chaque règle de la norme est un accident qu'on ne veut plus revoir.**

**L'étape.** `protection-electrique` (disjoncteur, fusible, **différentiel 30 mA**, mise à la terre).

**L'histoire (vérifiée).** Le **différentiel** (dispositif à courant différentiel résiduel, DDR / RCD) : la société allemande **Doepke** est parmi les premières à fabriquer des différentiels dans les **années 1950**, alors que ces appareils sont inconnus et **pas encore obligatoires**. Le seuil **IΔn** (p. ex. **30 mA** pour protéger l'humain) ; le **bouton « test »** crée un **déséquilibre volontaire** pour vérifier le déclenchement. En France, la norme **NF C 15-100**. Limite à dire : le différentiel **ne protège pas** quelqu'un qui touche **la phase et le neutre en même temps** (le courant paraît normal).

**Les références.** Réel : le **tableau électrique** de la maison (« le disjoncteur a sauté ») ; la prise de la **salle de bain** (différentiel 30 mA) ; la **rallonge coupée par la tondeuse** — l'exemple classique où le différentiel sauve.

**Les erreurs typées.** Confondre **fusible** (surintensité) et **différentiel** (fuite) ; croire que la **terre seule** protège ; penser que le différentiel protège du contact **phase-neutre**.

**L'atelier.** Un comparateur **« ce qui part / ce qui revient »** : on fait fuir un peu de courant par un bonhomme vers la terre, la balance penche, le différentiel bascule. Instrument, pas de calcul lourd.

**Les ponts.** `protection-electrique` ↔ l'archipel de la **mesure** (`chaine-de-mesure`) ; le différentiel ↔ la **soustraction** (ce qui part − ce qui revient = ce qui fuit).

---

## Ordre de construction proposé

1. **Le courant qui tourne** (le cœur, et le pont vers les complexes) — avec le monde « sinusoïde / Fresnel » dérivé du monde « roue ».
2. **Le fer qui aimante** (réutilise le monde « aimant » étendu).
3. **Les plombs** (une île instrument, courte, forte — un bon morceau rapide).
4. **L'interrupteur électronique** (demande un atelier de découpage ; le plus technique).

## Sources vérifiées (à re-vérifier avant toute carte, règle de CADRAGE)

- Guerre des courants, foire de Chicago 1893 : energy.gov (« The War of the Currents »), history.com, ethw.org, le brevet Tesla US 382 279 (patents.google.com), IEEE Spectrum (« May 1888: Tesla files his patents »).
- Steinmetz, nombres complexes 1893 : Wikipedia « Charles Proteus Steinmetz », Wikipedia « Phasor ».
- Transformateur : edisontechcenter.org (« History of the Transformer »), IEEE Spectrum (« The Transformers »), Wikipedia « John Dixon Gibbs » (Gaulard-Gibbs 1883, Turin 1884, ZBD 1885).
- Électronique de puissance : M. Guarnieri, IEEE Industrial Electronics Magazine (Hewitt 1902, mercure) ; ethw.org « Milestones:SCR/Thyristor, 1957 » ; Wikipedia « Silicon controlled rectifier ».
- Protection / différentiel : ABB « RCD » whitepaper, Doepke « 70 years » (années 1950), Wikipedia « Residual-current device ».
