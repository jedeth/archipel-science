<!--
  ÉPISODE M3 — MANIPULATION, PREMIÈRE MOITIÉ : « LES RÉGIONS DU SIXIÈME POINT »
  =============================================================================
  LIGNE-MESURE.md, 5.1, étape 5 : « le joueur place six points et compte : 31, pas 32. La
  conséquence du mauvais pari se voit : la case 32 reste vide. Cinq essais ne prouvaient
  rien. »

  La scène a trois temps :
    1. le joueur place le sixième point (il touche l'anneau bleu) ;
    2. il touche chaque région pour la colorier : chaque région coloriée remplit une case
       d'une rangée de 32 ;
    3. quand plus aucune région n'est blanche, il y en a 31 : la dernière case reste vide.

  Les plus petites régions sont étroites pour un doigt : un bouton en colorie une à la
  demande, et la fiche d'origine de la valeur dit alors combien l'application en a colorié.

  La seconde moitié de la manipulation, la preuve d'Euclide en trois gestes, est pour la
  tranche suivante.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Cercle from "./Cercle.svelte";
  import { toutesLesRegions, regionDe, signature, milieuDe, aire } from "../../lib/regions.js";
  import { DISQUE, NOMBRE_DE_POINTS, CASES_ATTENDUES, cordesPour, RAPPEL_DU_PARI, ADMIS_DU_CERCLE, creerRegions } from "./donnees.js";

  // carnet : ce que l'épisode a noté jusqu'ici (le pari).
  // auContinuer : appelée à la fin de la scène.
  let { carnet, auContinuer } = $props();

  // Les cordes quand les six points sont placés, et toutes les régions qu'elles découpent.
  // C'est l'application qui sait combien il y en a ; le joueur, lui, les découvre.
  const CORDES = cordesPour(NOMBRE_DE_POINTS);
  const TOUTES = toutesLesRegions(CORDES, DISQUE);
  const TOTAL = TOUTES.length;                           // 31

  // ---- Où en est le joueur -------------------------------------------------------------------
  let place = $state(false);            // le sixième point est-il placé ?
  // Les régions coloriées. Chacune garde sa « clé » (sa signature : de quel côté de chaque
  // corde elle se trouve) et son polygone. $state.raw : la liste est remplacée à chaque ajout.
  let coloriees = $state.raw([]);
  let aidees = $state(0);               // combien de régions l'application a coloriées à la demande
  let remarque = $state("");

  let compte = $derived(coloriees.length);
  let fini = $derived(place && compte === TOTAL);
  // La valeur finale, créée seulement quand tout est compté.
  let resultat = $derived(fini ? creerRegions(NOMBRE_DE_POINTS, compte, true, aidees) : null);

  // Cette région (repérée par sa clé) est-elle déjà coloriée ?
  function dejaColoriee(cle) {
    return coloriees.some((region) => region.cle === cle);
  }

  // Le joueur touche l'intérieur du cercle : la région touchée se colorie.
  function toucher(point) {
    if (!place || fini) { return; }
    const cle = signature(point, CORDES);
    if (dejaColoriee(cle)) {
      remarque = "Cette région est déjà coloriée : elle est déjà comptée.";
      return;
    }
    remarque = "";
    coloriees = [...coloriees, { cle: cle, polygone: regionDe(point, CORDES, DISQUE) }];
  }

  // À la demande, l'application colorie la plus petite des régions encore blanches.
  function colorierPourMoi() {
    const blanches = TOUTES.filter((region) => !dejaColoriee(signature(milieuDe(region), CORDES)));
    if (blanches.length === 0) { return; }
    // sort range la liste ; ici, de la plus petite aire à la plus grande.
    blanches.sort((a, b) => aire(a) - aire(b));
    const choisie = blanches[0];
    remarque = "";
    aidees = aidees + 1;
    coloriees = [...coloriees, { cle: signature(milieuDe(choisie), CORDES), polygone: choisie }];
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if !place}
      Cinq points, seize régions. <strong>Touche l'anneau bleu pour placer le sixième point.</strong>
    {:else if !fini}
      <strong>Touche chaque région pour la colorier, et compte-les toutes.</strong>
      Chaque région coloriée remplit une case.
    {:else}
      Plus aucune région blanche. <strong>31 régions, et non 32 : la dernière case reste vide.</strong>
    {/if}
  </div>

  <!-- Avant le sixième point, le cercle en montre cinq, et l'anneau du sixième.
       Ensuite, il en montre six, et chaque toucher colorie une région. -->
  <Cercle
    nombre={place ? NOMBRE_DE_POINTS : NOMBRE_DE_POINTS - 1}
    aPlacer={!place}
    auPlacer={() => { place = true; }}
    coloriees={coloriees.map((region) => region.polygone)}
    auToucher={place && !fini ? toucher : null} />

  <div class="ecran-panneau">
    {#if !place}
      <!-- Une issue de secours, si le toucher de l'anneau ne passe pas. -->
      <button class="bouton-secondaire" onclick={() => { place = true; }}>Placer le sixième point</button>
    {:else}
      <!-- La rangée de 32 cases : celles que la suite 1, 2, 4, 8, 16 laissait attendre. -->
      <div class="cases" role="img" aria-label="{compte} cases remplies sur {CASES_ATTENDUES}">
        {#each { length: CASES_ATTENDUES } as _, numero (numero)}
          <span class="case" class:pleine={numero < compte} class:manquante={fini && numero >= compte}></span>
        {/each}
      </div>
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
      <p class="compte" aria-live="polite">Régions coloriées : {compte}</p>

      {#if !fini}
        {#if remarque !== ""}<p class="ecran-note" aria-live="polite">{remarque}</p>{/if}
        <button class="bouton-secondaire" onclick={colorierPourMoi}>Je n'en trouve plus : en colorier une</button>
      {:else}
        <div class="resultat"><ValeurAffichee valeur={resultat} grande /></div>
        <p class="ecran-encadre">{RAPPEL_DU_PARI[carnet.pari.id]}</p>
        <p class="ecran-encadre">
          1, 2, 4, 8, 16… puis 31. Cinq essais dessinaient une règle ; le sixième la dément.
          Des essais, même nombreux, ne disent rien de sûr du cas suivant.
        </p>
        <p class="ecran-encadre">
          Et les trois carrés du triangle à angle droit ? Tu les as essayés sur quelques
          triangles. Pour être sûr de tous les autres, il faut autre chose que des essais.
        </p>
        <Admis phrases={ADMIS_DU_CERCLE} />
        <button class="bouton-principal" onclick={() => auContinuer()}>Continuer</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  /* Les 32 cases : deux rangées de seize petits carrés. */
  .cases { display: grid; grid-template-columns: repeat(16, 1fr); gap: 3px; align-self: stretch; }
  .case { aspect-ratio: 1; border: 1.5px solid #b9b3a3; border-radius: 3px; background: #ffffff; }
  .case.pleine { background: var(--action); border-color: var(--action); }
  /* La case qui reste vide à la fin : un cadre orange en tirets. */
  .case.manquante { border: 2px dashed #d97706; background: #fff6e5; }
  .compte { margin: 0; font-size: 15px; font-weight: 700; text-align: center; }
  .resultat { display: flex; justify-content: center; }
</style>
