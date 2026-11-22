<!--
  ÉPISODE M2 — MANIPULATION, SECONDE MÉTHODE : « À N'IMPORTE QUELLE HEURE »
  =========================================================================
  LIGNE-MESURE.md, 4.1, étape 5, seconde phase (le récit de Plutarque) :
    « À n'importe quelle heure. Le joueur fait plusieurs mesures à des heures différentes ;
    les points se placent sur une droite qui passe par zéro. Si le joueur oublie la
    demi-base, la droite ne passe pas par zéro : la conséquence se voit sur le graphique. »

  Sur le graphique, chaque mesure est un point : en abscisse l'ombre du bâton, en ordonnée
  l'ombre de la pyramide. Le joueur choisit d'où il compte l'ombre de la pyramide :
    - depuis son pied (ce que le décamètre mesure) : les points sont alignés, mais la
      droite coupe l'axe à −115,15 m. C'est le morceau caché sous la pierre ;
    - depuis le milieu de sa base : la droite passe par zéro, et le rapport des deux
      ombres est le même à chaque heure.

  La scène s'arrête sur ce constat. La hauteur tirée de ce rapport, et la formule, sont
  pour les étapes suivantes : les rayons (SceneRayons), puis la formule (SceneFormule).
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Paysage from "./Paysage.svelte";
  import BoutonsDuSoleil from "./BoutonsDuSoleil.svelte";
  import GraphiqueOmbres from "./GraphiqueOmbres.svelte";
  import { droiteParLesPoints } from "../../lib/ombres.js";
  import { enTexte, formaterNombre } from "../../lib/valeurs.js";
  import {
    BATON, NOMBRE_DE_MESURES, DEPARTS_DE_L_OMBRE, ADMIS_DES_HEURES, BONNE_REPONSE_DU_DOUBLE,
    ombreDeLaPyramide, reponsesDuDouble,
    creerOmbreDuBaton, creerOmbreAuPied, creerCote, creerDemiBase, creerOmbreEntiere, creerRapport
  } from "./donnees.js";

  // carnet : ce que l'épisode a noté jusqu'ici (le pari, la hauteur trouvée par la première méthode).
  // auContinuer : appelée à la fin de la scène, avec une page de carnet : { mesures }.
  let { carnet, auContinuer } = $props();

  // L'ombre du bâton au début de la scène : le Soleil est resté là où la première méthode l'a laissé.
  const DEPART = BATON;

  // La demi-base, déjà mesurée et calculée dans la scène précédente.
  const demiBase = creerDemiBase(creerCote());

  // ---- Où en est le joueur -------------------------------------------------------------------
  let ombre = $state(DEPART);                  // l'ombre du bâton : elle dit où est le Soleil
  // Les mesures déjà faites. Chacune réunit quatre valeurs :
  //   ombreDuBaton, auPied (lues), entiere, rapport (calculées).
  // $state.raw : on remplace la liste entière à chaque mesure ajoutée.
  let mesures = $state.raw([]);
  let depuis = $state(DEPARTS_DE_L_OMBRE[0]);  // d'où l'on compte l'ombre : au départ, « son pied »
  let conclusion = $state(null);               // la réponse à la question finale

  // L'ombre de la pyramide dépasse-t-elle de sa base, pour ce Soleil ?
  let sortie = $derived(ombreDeLaPyramide(ombre) > 0);
  // Cette position du Soleil a-t-elle déjà été mesurée ?
  let dejaMesuree = $derived(mesures.some((mesure) => mesure.ombreDuBaton.nombre === ombre));
  let complet = $derived(mesures.length >= NOMBRE_DE_MESURES);
  let depuisLeMilieu = $derived(depuis.id === "milieu");

  // Les points du graphique : l'ordonnée dépend de l'endroit d'où l'on compte l'ombre.
  let points = $derived(
    mesures.map((mesure) => ({
      x: mesure.ombreDuBaton.nombre,
      y: depuisLeMilieu ? mesure.entiere.nombre : mesure.auPied.nombre
    }))
  );
  // La droite n'est tracée qu'une fois toutes les mesures faites.
  let droite = $derived(complet ? droiteParLesPoints(points) : null);

  // Ce que la droite donne pour 1 m et pour 2 m d'ombre du bâton : pour la question finale.
  //   y = pente × x + ordonnee
  let reponses = $derived(
    droite === null
      ? []
      : reponsesDuDouble(
          formaterNombre(droite.pente * 1 + droite.ordonnee, 2) + " m",
          formaterNombre(droite.pente * 2 + droite.ordonnee, 2) + " m"
        )
  );
  let trouve = $derived(conclusion !== null && conclusion.id === BONNE_REPONSE_DU_DOUBLE);

  // Combien de fois la pyramide est plus haute que le bâton : pour la dernière phrase.
  let foisPlusHaute = $derived(formaterNombre(carnet.hauteur.nombre / BATON, 1));

  // ---- Les gestes ----------------------------------------------------------------------------
  // Mesure les deux ombres pour le Soleil en cours, et range la mesure dans la liste.
  function mesurer() {
    if (!sortie || dejaMesuree || complet) { return; }
    const ombreDuBaton = creerOmbreDuBaton(ombre);
    const auPied = creerOmbreAuPied(ombre);
    const entiere = creerOmbreEntiere(auPied, demiBase);
    const rapport = creerRapport(entiere, ombreDuBaton);
    // Les trois points recopient les anciennes mesures ; la nouvelle vient à la suite.
    mesures = [...mesures, { ombreDuBaton, auPied, entiere, rapport }];
  }

  // Le joueur change l'endroit d'où il compte l'ombre : la question finale repart de zéro.
  function choisirLeDepart(choisi) {
    depuis = choisi;
    conclusion = null;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if !complet}
      Faut-il vraiment attendre le bon moment ?
      <strong>Déplace le Soleil, et mesure les deux ombres à trois heures différentes.</strong>
      Mesure {mesures.length + 1} sur {NOMBRE_DE_MESURES}.
    {:else if !depuisLeMilieu}
      Les trois points sont alignés.
      <strong>Mais la droite ne passe pas par zéro.</strong> Que manque-t-il ?
    {:else}
      <strong>Comptée depuis le milieu de la base, l'ombre de la pyramide donne une droite
      qui passe par zéro.</strong>
    {/if}
  </div>

  <!-- Tant qu'il reste des mesures à faire, le Soleil se déplace au doigt. -->
  <Paysage {ombre} saisissable={!complet} auRegler={(nouvelle) => { ombre = nouvelle; }} cachee={depuisLeMilieu} aplomb={depuisLeMilieu} />

  <div class="ecran-panneau">
    {#if !complet}
      <BoutonsDuSoleil {ombre} auRegler={(nouvelle) => { ombre = nouvelle; }} />
      <button class="bouton-principal" disabled={!sortie || dejaMesuree} onclick={mesurer}>Mesurer les deux ombres</button>
      {#if !sortie}
        <p class="ecran-note" aria-live="polite">L'ombre de la pyramide ne sort pas de sa base : il n'y a rien à mesurer. Descends le Soleil.</p>
      {:else if dejaMesuree}
        <p class="ecran-note" aria-live="polite">Cette heure est déjà mesurée : déplace le Soleil.</p>
      {/if}
    {/if}

    {#if mesures.length > 0}
      <!-- D'où compte-t-on l'ombre de la pyramide ? Le choix peut changer à tout moment. -->
      <p class="titre-du-choix">Ombre de la pyramide comptée depuis :</p>
      <Choix reponses={DEPARTS_DE_L_OMBRE} choisie={depuis} auChoisir={choisirLeDepart} />
    {/if}
  </div>

  <GraphiqueOmbres {points} {droite} depuis={depuis.id} />

  <div class="ecran-panneau">
    {#if mesures.length === 0}
      <p class="ecran-note">Chaque mesure posera un point sur ce graphique.</p>
    {:else}
      <!-- Le relevé : un petit tableau, une rangée par mesure. Toucher une valeur ouvre sa
           fiche d'origine. La troisième colonne, la division d'une ombre par l'autre, n'a de
           sens que pour l'ombre entière : elle n'apparaît que dans ce cas. -->
      <div class="releve" class:trois-colonnes={depuisLeMilieu} aria-live="polite">
        <span class="tete">ombre du bâton</span>
        <span class="tete">{depuisLeMilieu ? "ombre entière de la pyramide" : "ombre de la pyramide, depuis son pied"}</span>
        {#if depuisLeMilieu}<span class="tete">pyramide ÷ bâton</span>{/if}
        {#each mesures as mesure, numero (numero)}
          <ValeurAffichee valeur={mesure.ombreDuBaton} avecSymbole={false} />
          <ValeurAffichee valeur={depuisLeMilieu ? mesure.entiere : mesure.auPied} avecSymbole={false} />
          {#if depuisLeMilieu}<ValeurAffichee valeur={mesure.rapport} avecSymbole={false} />{/if}
        {/each}
      </div>
      <p class="ecran-note">Les deux ombres de chaque rangée sont mesurées pour toi, au même instant.</p>
    {/if}

    {#if complet && !depuisLeMilieu}
      <p class="ecran-encadre detour" aria-live="polite">
        La droite coupe l'axe à {formaterNombre(droite.ordonnee, 2).replace("-", "−")} m, sous zéro. Il manque
        à chaque ombre le même morceau, {enTexte(demiBase)} : celui qui est caché sous la
        pierre. Compte l'ombre depuis le milieu de la base.
      </p>
    {:else if complet}
      <p class="ecran-encadre" aria-live="polite">
        Les trois points sont alignés avec zéro. Et sur chaque rangée du relevé, l'ombre de la
        pyramide contient le même nombre de fois celle du bâton.
      </p>

      <!-- La question finale : la situation d'abord, la question ensuite. -->
      <p class="question">
        <!-- &nbsp; est une espace « insécable » : le point d'interrogation ne peut pas
             se retrouver seul au début d'une ligne. -->
        L'ombre du bâton passe de 1 m à 2 m : elle double. Que fait l'ombre entière de la pyramide&nbsp;?
      </p>
      <Choix {reponses} choisie={conclusion} bloque={trouve} enColonne auChoisir={(reponse) => { conclusion = reponse; }} />
      {#if conclusion !== null}
        <p class="ecran-encadre" class:detour={!trouve} aria-live="polite">{conclusion.commentaire}</p>
      {/if}
      {#if trouve}
        <p class="ecran-encadre">
          À chaque heure mesurée, l'ombre entière de la pyramide vaut {foisPlusHaute} fois celle
          du bâton. Or la pyramide, {enTexte(carnet.hauteur)}, est {foisPlusHaute} fois plus haute que
          le bâton, {BATON} m. Est-ce un hasard ?
        </p>
        <Admis phrases={ADMIS_DES_HEURES} />
        <!-- Les mesures partent dans le carnet : la suite de l'épisode s'en sert. -->
        <button class="bouton-principal" onclick={() => auContinuer({ mesures: mesures })}>Continuer</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .titre-du-choix { margin: 4px 0 0 0; font-size: 14px; font-weight: 700; text-align: center; }
  .question { margin: 6px 0 0 0; font-weight: 700; text-align: center; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }

  /* Le relevé : une grille de deux colonnes, ou de trois quand la division est affichée.
     « auto » : chaque colonne prend la largeur de ce qu'elle contient. */
  .releve { display: grid; grid-template-columns: repeat(2, auto); gap: 6px 10px; justify-content: center; justify-items: center; align-items: center; }
  .releve.trois-colonnes { grid-template-columns: repeat(3, auto); }
  .tete { max-width: 118px; font-size: 12px; font-weight: 700; line-height: 1.2; text-align: center; color: var(--encre-douce); }
</style>
