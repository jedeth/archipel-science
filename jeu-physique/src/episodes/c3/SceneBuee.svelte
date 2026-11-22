<!--
  ÉPISODE C3 — SCÈNE 1, « LE PARI » ET « LA BUÉE »
  ================================================
  LIGNE-CHIMIE-EAU.md, C3 : « on pose une casserole d'eau froide au-dessus du gaz allumé. Que
  fabrique la flamme : de la fumée, de l'eau, rien ? » La buée apparaît sous la casserole ; le
  joueur la touche : de l'eau. Puis Giac calcule ce que donne 1 L de méthane brûlé : 1,50 g.
-->
<script>
  import { onDestroy } from "svelte";
  import Choix from "../../composants/Choix.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { REPONSES_DU_PARI, RELECTURE_DU_PARI, ADMIS_DE_LA_BUEE, MASSE_D_UN_LITRE_DE_METHANE, creerValeursDeLaBuee } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("pari");
  let pari = $state(null);
  let temps = $state(0);
  let essuyee = $state(false);
  let masse = $state.raw(null);
  let occupe = $state(false);
  let erreur = $state("");

  // La buée apparaît en quelques secondes : des gouttelettes de plus en plus nombreuses.
  const GOUTTES = Array.from({ length: 28 }, (_, i) => ({ x: 92 + ((i * 37) % 116), r: 1.2 + ((i * 7) % 5) * 0.35, t: (i * 0.23) % 4 }));
  let demande = null;
  let precedent = null;
  function image(maintenant) {
    if (precedent !== null) { temps = temps + Math.min(0.1, (maintenant - precedent) / 1000); }
    precedent = maintenant;
    // La flamme vit tant que la scène est affichée et que le gaz est allumé.
    demande = essuyee ? null : requestAnimationFrame(image);
  }
  function allumer() {
    phase = "flamme";
    precedent = null;
    demande = requestAnimationFrame(image);
  }
  onDestroy(() => { if (demande !== null) { cancelAnimationFrame(demande); } });

  async function calculer() {
    occupe = true;
    erreur = "";
    try {
      const r = await calculerEnUnite("1_l*" + MASSE_D_UN_LITRE_DE_METHANE + "_(g/l)*36/16", "g");
      masse = creerValeursDeLaBuee(r.nombre);
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "pari"}
      On pose une casserole d'eau bien froide au-dessus du gaz allumé. Que fabrique la flamme ?
    {:else if !essuyee}
      Regarde le fond de la casserole. Quand il est couvert, on éteint le gaz, et on essuie le
      fond avec un chiffon.
    {:else}
      De l'eau. Ni le gaz ni l'air sec n'en contenaient : c'est la flamme qui l'a fabriquée,
      pour l'essentiel.
    {/if}
  </div>

  <svg viewBox="0 0 300 170" class="cuisine" role="img" aria-label={phase === "pari" ? "Une casserole au-dessus d'un brûleur éteint" : "Une flamme bleue sous une casserole ; des gouttelettes d'eau se forment sous son fond"}>
    <rect x="80" y="30" width="140" height="56" rx="6" class="casserole" />
    <rect x="72" y="26" width="156" height="8" rx="3" class="bord" />
    <line x1="228" y1="40" x2="280" y2="40" class="manche" />
    <rect x="80" y="40" width="140" height="44" class="eau" />
    {#if phase !== "pari"}
      {#each GOUTTES as g, i (i)}
        {#if !essuyee || g.x > 150}
          <circle cx={g.x} cy={88 + (i % 3)} r={Math.min(g.r, Math.max(0, (temps - g.t) * 0.8))} class="goutte" />
        {/if}
      {/each}
      {#each essuyee ? [] : [110, 130, 150, 170, 190] as x, i (x)}
        <path d={"M " + (x - 7) + " 138 Q " + x + " " + (110 - 6 * Math.sin(temps * 6 + i)) + " " + (x + 7) + " 138 Z"} class="flamme" />
      {/each}
    {/if}
    <rect x="95" y="138" width="110" height="8" rx="2" class="bruleur" />
    <rect x="60" y="146" width="180" height="16" class="plaque" />
  </svg>

  <div class="ecran-panneau">
    {#if phase === "pari"}
      <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} enColonne auChoisir={(r) => { pari = r; }} />
      {#if pari !== null}<button class="bouton-principal" onclick={allumer}>Allumer le gaz</button>{/if}
    {:else if !essuyee}
      {#if temps > 4}
        <button class="bouton-principal" onclick={() => { essuyee = true; }}>Éteindre, puis essuyer avec un chiffon</button>
      {/if}
    {:else}
      <p class="ecran-encadre">{RELECTURE_DU_PARI[pari.id]} La buée ne vient pas de l'eau de la casserole : son fond, bien sec au départ, est fermé. Elle vient de la flamme.</p>
      {#if masse === null}
        <button class="bouton-secondaire" disabled={occupe} onclick={calculer}>Combien d'eau pour un litre de gaz brûlé ?</button>
      {:else}
        <p class="mesure">1 L de méthane brûlé : <ValeurAffichee valeur={masse} avecSymbole={false} /> d'eau</p>
        <p class="ecran-note">Une trentaine de gouttes par litre de gaz. Une casserole qui chauffe dix minutes en reçoit bien davantage ; seule une partie se dépose, le reste repart avec l'air chaud.</p>
      {/if}
      <Admis phrases={ADMIS_DE_LA_BUEE} />
      <button class="bouton-principal" onclick={() => auContinuer({ pari })}>D'où vient cette eau ?</button>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .cuisine { display: block; width: 100%; max-width: 420px; margin: 4px auto; }
  .casserole { fill: #b9c0c8; stroke: #6b7682; stroke-width: 1.5; }
  .bord { fill: #9aa3ad; }
  .manche { stroke: #3a3f47; stroke-width: 6; stroke-linecap: round; }
  .eau { fill: #cfe7f5; opacity: 0.6; }
  .goutte { fill: #8cc8ee; stroke: #4a90c2; stroke-width: 0.4; }
  .flamme { fill: #3b7bff; opacity: 0.75; }
  .bruleur { fill: #3a3f47; }
  .plaque { fill: #e9e4d8; stroke: #c9c4b8; }
  .mesure { margin: 0; text-align: center; font-size: 15px; }
</style>
