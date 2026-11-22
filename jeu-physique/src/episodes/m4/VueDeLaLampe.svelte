<!--
  ÉPISODE M4 — LA SCÈNE DE LA LAMPE, DE DEUX FAÇONS
  =================================================
  ESSAI du 22 novembre 2026. Deux boutons au-dessus du dessin laissent le joueur choisir :
    « Deux vues »  : le dessin d'origine, de profil et de face (Lampe.svelte) ;
    « En volume »  : la même scène en trois dimensions (LampeEnVolume.svelte).
  Au départ, on montre les deux vues : c'est là que les hauteurs se lisent le mieux.

  Ce composant reçoit les mêmes réglages que Lampe.svelte et les passe tels quels au
  dessin choisi. Les étapes « dispositif » et « lampe » s'en servent à la place de Lampe.

  Si l'appareil ne sait pas dessiner en 3D, on revient aux deux vues et on le dit.
-->
<script>
  import Lampe from "./Lampe.svelte";
  import LampeEnVolume from "./LampeEnVolume.svelte";
  import { choixDeVue } from "./vue.svelte.js";

  let {
    inclinaison,              // de combien la lampe est penchée vers le haut, en degrés
    distance,                 // de la lampe au mur, en mètres
    allumee = true            // la lampe est-elle allumée ?
  } = $props();

  // L'appareil a-t-il échoué à dessiner en 3D ? Alors le bouton « En volume » se grise.
  let sansTroisD = $state(false);

  function revenirAuxDeuxVues() {
    sansTroisD = true;
    choixDeVue.mode = "plan";
  }
</script>

<div class="vue-de-la-lampe">
  <!-- Les deux boutons. aria-pressed dit lequel est enfoncé. -->
  <div class="facons" role="group" aria-label="Façon de voir la scène">
    <button class="facon" aria-pressed={choixDeVue.mode === "plan"} onclick={() => { choixDeVue.mode = "plan"; }}>Deux vues</button>
    <button class="facon" aria-pressed={choixDeVue.mode === "volume"} disabled={sansTroisD} onclick={() => { choixDeVue.mode = "volume"; }}>En volume</button>
  </div>

  {#if choixDeVue.mode === "volume"}
    <LampeEnVolume {inclinaison} {distance} {allumee} auSansTroisD={revenirAuxDeuxVues} />
  {:else}
    <Lampe {inclinaison} {distance} {allumee} />
  {/if}

  {#if sansTroisD}
    <p class="ecran-note">Ton appareil n'affiche pas la vue en volume : voici les deux vues.</p>
  {/if}
</div>

<style>
  .vue-de-la-lampe { max-width: 420px; margin: 0 auto; }
  .facons {
    display: flex;
    gap: 6px;
    margin-bottom: 8px;
  }
  /* Deux boutons de même largeur. Zone sensible : 44 points de haut. */
  .facon {
    flex: 1;
    min-height: 44px;
    border: 2px solid var(--trait);
    border-radius: 10px;
    background: var(--carte);
    color: var(--encre);
    font-size: 15px;
    font-weight: 600;
  }
  .facon[aria-pressed="true"] {
    border-color: var(--action);
    color: var(--action);
  }
  .facon:disabled { color: #8a93a0; }
</style>
