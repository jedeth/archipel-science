<!--
  COMPOSANT « EMBOÎTEMENT » : UNE BRIQUE GAGNÉE DESCEND SUR CELLE QU'ELLE RÉCLAME
  ==============================================================================
  (16 décembre 2026, MOULE-DE-LA-BRIQUE.md § 5 et § 7, tranche M1.) Deux briques, l'une
  au-dessus de l'autre. Celle du dessus réclame celle du dessous. Quand elle est gagnée, elle
  DESCEND : ses creux viennent coiffer les tenons de la brique d'en dessous, et, au contact,
  le téléphone vibre une fois (le réglage du choc de l'atelier).

      <Emboitement dessus={…} dessous={…} {figures} bind:posee />

  Les deux briques sont ce que rend briqueDeLaNotion (brique.js). « posee » dit si la brique
  du dessus est descendue. Dans cette tranche, c'est un bouton de la page de démonstration
  qui la fait descendre ; l'album par rangées (M3) s'en servira pour de vrai.

  COMMENT ELLES S'EMBOÎTENT. Un tenon du haut et un creux du bas de même rang sont à la même
  place sur toutes les briques (RELIEF, brique.js). La brique du dessous est remontée d'une
  hauteur de tranche : sa tranche du haut passe SOUS la tranche du bas de l'autre, qui est
  translucide. On voit les tenons dans les creux.

  RIEN NE BOUGE TOUT SEUL. Chez qui a demandé moins d'animations à son appareil
  (prefers-reduced-motion), la brique est posée d'un coup, et le téléphone ne vibre pas.
-->
<script>
  import Brique from "./Brique.svelte";
  import { recouvrementDeLEmboitement, vibrerAuContact } from "../ocean/brique.js";

  let {
    dessus,                    // la brique gagnée (ce que rend briqueDeLaNotion)
    dessous,                   // la brique qu'elle réclame
    figures = null,
    posee = $bindable(false),  // true : la brique du dessus est descendue
    auContact = null,          // appelée une fois, au contact, avec true si le téléphone a vibré
  } = $props();

  const DUREE = 350;           // la descente, en millisecondes
  // De combien la brique du dessus est levée avant de descendre, en unités de la carte.
  const LEVEE = 190;
  // De combien la brique du dessous remonte pour que les creux de l'une coiffent les tenons de
  // l'autre (voir recouvrementDeLEmboitement), plus l'épaisseur des deux bords (4 chacun).
  const RECOUVREMENT = recouvrementDeLEmboitement() + 8;

  // La brique vient-elle de se poser ? Le contact ne compte qu'une fois par descente.
  let enDescente = false;

  const sansMouvement = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  /** Fait descendre la brique du dessus. Sans effet si elle est déjà posée. */
  export function poser() {
    if (posee) return;
    if (sansMouvement()) {       // d'un coup, et sans vibration
      posee = true;
      auContact?.(false);
      return;
    }
    enDescente = true;
    posee = true;
  }

  /** Relève la brique, pour recommencer. */
  export function relever() {
    enDescente = false;
    posee = false;
  }

  // La descente est finie : c'est le contact. On vibre une fois, et une seule.
  function finDuMouvement(evenement) {
    if (evenement.propertyName !== "transform" || !enDescente) return;
    enDescente = false;
    auContact?.(vibrerAuContact(window));
  }
</script>

{#snippet poserUneBrique(brique, creuxOuverts)}
  {#if brique.sorte === "carte"}
    <Brique carte={brique.carte} figure={figures?.[brique.carte.etape] ?? null} etat={brique.etat} {creuxOuverts} />
  {:else}
    <Brique etat="talon" talon={brique.talon} {creuxOuverts} />
  {/if}
{/snippet}

<div class="emboitement" class:posee data-posee={posee ? "oui" : "non"} style="--levee: {LEVEE}; --recouvrement: {RECOUVREMENT}; --duree: {DUREE}ms;">
  <div class="pile">
    <div class="dessus" ontransitionend={finDuMouvement}>{@render poserUneBrique(dessus, true)}</div>
    <div class="dessous">{@render poserUneBrique(dessous, false)}</div>
  </div>
</div>

<style>
  /* « container-type » : 100cqw vaut la largeur de la pile, donc celle d'une brique. */
  .emboitement { container-type: inline-size; width: 100%; }
  .pile { --u: calc(100cqw / 800); padding-top: calc(var(--levee) * var(--u)); }
  /* La brique du dessus est levée, puis descend. Elle passe devant l'autre. */
  .dessus {
    position: relative;
    z-index: 2;
    transform: translateY(calc(-1 * var(--levee) * var(--u)));
    transition: transform var(--duree) cubic-bezier(0.5, 0, 0.9, 0.6);   /* elle accélère, comme ce qui tombe */
  }
  .posee .dessus { transform: translateY(0); }
  /* La brique du dessous remonte d'une tranche : les deux tranches se recouvrent. */
  .dessous { position: relative; z-index: 1; margin-top: calc(-1 * var(--recouvrement) * var(--u)); }
  @media (prefers-reduced-motion: reduce) {
    .dessus { transition: none; }
  }
</style>
