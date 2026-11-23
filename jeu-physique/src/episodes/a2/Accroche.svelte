<!--
  STATION A2 — ÉTAPE 1 : « ACCROCHE »
  ===================================
  Un rappel de l'épisode 4 : le banc « masse et ombre ». À gauche, la masse au bout du
  ressort ; à droite, un disque qui tourne, avec un plot sur son bord. L'ombre du plot
  tombe à côté de la masse, et la suit.

  Le dessin n'est pas refait : c'est celui de l'épisode 4 (src/episodes/ep4/BancOmbre.svelte),
  avec ses propres valeurs. Le joueur lance le disque, regarde trois secondes, et continue.

  Scénario : PARCOURS-ANALYTIQUE-A1-C1.md, section 2, étape 1.
-->
<script>
  import { onDestroy } from "svelte";
  import BancOmbre from "../ep4/BancOmbre.svelte";
  import { BONNE_VITESSE } from "../ep4/donnees.js";
  import { creerHorloge } from "../../lib/horloge.svelte.js";

  let {
    textes,                   // les textes de l'accroche (TEXTES.accroche)
    auContinuer = () => {}    // appelée quand le joueur passe à l'étape suivante
  } = $props();

  const DUREE = 3;                    // la durée du rappel, en secondes : trois tours du disque
  const horloge = creerHorloge();     // fait avancer le temps de l'expérience
  let vu = $state(false);             // le joueur a-t-il regardé le rappel jusqu'au bout ?

  function lancer() {
    // Certaines personnes demandent à leur appareil de réduire les animations : on leur
    // montre directement la fin (« depuis » la fin, l'horloge s'arrête aussitôt).
    const sansAnimation = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    horloge.demarrer({
      depuis: sansAnimation ? DUREE : 0,
      jusqua: DUREE,
      auBout: () => { vu = true; },
    });
  }

  // Quand le joueur quitte cette étape, on arrête l'horloge.
  onDestroy(horloge.arreter);
</script>

<!-- vitesse : le nombre de tours du disque par seconde, celui qui garde l'ombre sur la masse. -->
<BancOmbre t={horloge.etat.temps} vitesse={BONNE_VITESSE} />

<div class="ecran-panneau">
  <button class={vu ? "bouton-secondaire" : "bouton-principal"} onclick={lancer} disabled={horloge.etat.enMarche}>
    {vu ? "Relancer le disque" : "Lancer le disque"}
  </button>
  {#if vu}
    <p class="ecran-encadre" aria-live="polite">{textes.suite}</p>
    <button class="bouton-principal" onclick={auContinuer}>{textes.bouton}</button>
  {/if}
</div>
