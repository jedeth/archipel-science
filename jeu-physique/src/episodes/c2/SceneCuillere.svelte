<!--
  ÉPISODE C2 — SCÈNE 3, « LA SURPRISE DU VOLUME »
  ===============================================
  LIGNES-COURANT-EAU-SCENARIOS.md, C2 : « 2 L de dihydrogène et 1 L de dioxygène donnent
  1,5 g d'eau, une cuillère à café. Le jeu montre les deux tubes de gaz qui se vident et une
  goutte au fond : le volume est divisé par 2000. » Giac calcule la masse (les atomes ne se
  perdent pas : la masse de l'eau est celle des gaz).
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Admis from "../../composants/Admis.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import { REPONSES_DE_LA_CUILLERE, MASSE_VOLUMIQUE_H2, MASSE_VOLUMIQUE_O2, creerMassesVolumiques, creerMasseDEau } from "./donnees.js";

  let { auContinuer } = $props();

  let pari = $state(null);
  let masse = $state.raw(null);
  let occupe = $state(false);
  let erreur = $state("");

  async function calculer() {
    occupe = true;
    erreur = "";
    try {
      const r = await calculerEnUnite("2_l*" + MASSE_VOLUMIQUE_H2 + "_(g/l)+1_l*" + MASSE_VOLUMIQUE_O2 + "_(g/l)", "g");
      masse = creerMasseDEau(r.nombre, creerMassesVolumiques());
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Deux bouteilles d'un litre de dihydrogène et une bouteille d'un litre de dioxygène : 3 litres
    de gaz, les bonnes proportions. On en fait de l'eau. Combien d'eau ?
  </div>

  <svg viewBox="0 0 300 120" class="bouteilles" role="img" aria-label={masse === null ? "Trois bouteilles de gaz d'un litre" : "Les trois bouteilles vides, et quelques gouttes d'eau dans une cuillère"}>
    {#each [40, 110, 180] as x, i (x)}
      <rect x={x} y="20" width="50" height="80" rx="8" class:vide={masse !== null} class="bouteille" />
      <text x={x + 25} y="64" class="t">{i < 2 ? "H₂" : "O₂"}</text>
      <text x={x + 25} y="114" class="t petit">1 L</text>
    {/each}
    {#if masse !== null}
      <ellipse cx="268" cy="92" rx="10" ry="5" class="cuillere" />
      <circle cx="268" cy="90" r="3" class="goutte" />
      <text x="268" y="114" class="t petit">eau</text>
    {/if}
  </svg>

  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_CUILLERE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(r) => { pari = r; }} />
    {#if pari !== null && masse === null}
      <p class="ecran-encadre">Les atomes ne se perdent pas : la masse de l'eau est celle des deux gaz. Un litre de dihydrogène pèse 0,0838 g ; un litre de dioxygène, 1,330 g.</p>
      <button class="bouton-principal" disabled={occupe} onclick={calculer}>Calculer la masse avec Giac</button>
    {/if}
    {#if masse !== null}
      <p class="mesure">Eau formée : <ValeurAffichee valeur={masse} avecSymbole={false} /></p>
      <p class="ecran-encadre">
        Un gramme et demi d'eau. Un millilitre d'eau pèse un gramme (valeur admise) : un
        millilitre et demi, une trentaine de gouttes, le tiers d'une cuillère à café. Les 3
        litres de gaz tiennent dans quelques gouttes : le volume est divisé par environ
        {(Math.round(3000 / masse.nombre / 100) * 100).toLocaleString("fr-FR")}.
        {#if pari.id === "cuillere"}C'était ton pari.{/if}
      </p>
      <Admis phrases={["Un millilitre d'eau pèse un gramme : une valeur de table.", "Dans un gaz, les molécules sont très écartées les unes des autres ; dans l'eau, elles se touchent presque. On l'admet ici : c'est ce qui explique que le volume fonde."]} />
      <button class="bouton-principal" onclick={auContinuer}>L'écrire</button>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .bouteilles { display: block; width: 100%; max-width: 420px; margin: 4px auto; }
  .bouteille { fill: #e8f1f8; stroke: #6b7682; stroke-width: 1.4; transition: fill 1s; }
  .bouteille.vide { fill: #ffffff; }
  .t { font-size: 12px; font-weight: 700; text-anchor: middle; fill: var(--encre); }
  .t.petit { font-size: 8px; font-weight: 400; fill: var(--encre-douce); }
  .cuillere { fill: #c9c4b8; }
  .goutte { fill: #6fb3df; }
  .mesure { margin: 0; text-align: center; font-size: 15px; }
</style>
