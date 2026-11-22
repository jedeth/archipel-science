<!--
  ÉPISODE M2 — ÉTAPE « DISPOSITIF »
  =================================
  LIGNE-MESURE.md, 4.1, étape 2 : « la pyramide vue de côté, un bâton de 2 m planté
  verticalement, un décamètre, le Soleil que le joueur déplace. Ce qu'on néglige, annoncé :
  ici, le sol est plat ; les rayons du Soleil sont parallèles (admis) ; le Soleil est un
  point. »

  Geste : faire glisser le Soleil sur son arc. Le joueur le monte jusqu'à ce que l'ombre de
  la pyramide disparaisse sous sa base, puis le descend : les deux ombres s'allongent
  ensemble.

  Le scénario parle de l'heure et du jour ; ici, le joueur règle seulement la hauteur du
  Soleil, et l'ombre tombe toujours droit devant la pyramide. C'est dit dans le bloc
  « ce qu'on admet ». À VALIDER par Jérôme.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Paysage from "./Paysage.svelte";
  import BoutonsDuSoleil from "./BoutonsDuSoleil.svelte";
  import { ombreDeLaPyramide, ADMIS_DU_DISPOSITIF } from "./donnees.js";

  let { auContinuer } = $props();

  // L'ombre du bâton au départ, en mètres : le Soleil est assez bas, les deux ombres se voient.
  const DEPART = 2.4;
  // À partir de cette longueur d'ombre du bâton, on considère que le Soleil a été descendu « tout en bas ».
  const BIEN_BAS = 2.6;

  // ---- Où en est le joueur -------------------------------------------------------------------
  let ombre = $state(DEPART);       // l'ombre du bâton : elle dit où est le Soleil
  let vuHaut = $state(false);       // a-t-il monté le Soleil jusqu'à faire disparaître l'ombre de la pyramide ?
  let vuBas = $state(false);        // l'a-t-il descendu tout en bas ?

  // L'ombre de la pyramide dépasse-t-elle de sa base ?
  let sortie = $derived(ombreDeLaPyramide(ombre) > 0);
  let fini = $derived(vuHaut && vuBas);

  // Le Soleil bouge, par le doigt ou par les boutons.
  function regler(nouvelle) {
    ombre = nouvelle;
    if (ombreDeLaPyramide(nouvelle) === 0) { vuHaut = true; }
    if (nouvelle >= BIEN_BAS) { vuBas = true; }
  }
</script>

<div class="ecran">
  <!-- La consigne ne change pas pendant la scène : si elle changeait de hauteur pendant que
       le doigt tient le Soleil, le dessin sauterait sous le doigt. La conclusion est écrite
       plus bas, sous le dessin. -->
  <div class="ecran-consigne">
    Voici la pyramide vue de côté, et le Soleil. Dans le cadre, un bâton de 2 m planté tout
    droit, dessiné en grand.
    <strong>Fais glisser le Soleil : monte-le, puis descends-le.</strong>
  </div>

  <Paysage {ombre} saisissable auRegler={regler} />

  <div class="ecran-panneau">
    <BoutonsDuSoleil {ombre} auRegler={regler} />

    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
    {#if !sortie}
      <p class="ecran-note" aria-live="polite">Les rayons du Soleil sont plus raides que la face de la pyramide : son ombre reste sous la pierre.</p>
    {/if}

    {#if !fini}
      <p class="ecran-note">
        {#if !vuHaut}
          Monte le Soleil jusqu'à ce que l'ombre de la pyramide disparaisse.
        {:else}
          Maintenant, descends le Soleil tout en bas.
        {/if}
      </p>
    {:else}
      <p class="ecran-encadre">
        Quand le Soleil descend, les deux ombres s'allongent ensemble. Quand il est très
        haut, l'ombre de la pyramide ne sort plus de sa base. Le bâton se mesure, son ombre
        aussi ; la pyramide, non. Mais son ombre est posée sur le sol : que dit-elle de sa
        hauteur ?
      </p>
      <Admis phrases={ADMIS_DU_DISPOSITIF} />
      <button class="bouton-principal" onclick={auContinuer}>S'échauffer</button>
    {/if}
  </div>
</div>
