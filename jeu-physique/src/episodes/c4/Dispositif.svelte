<!--
  ÉPISODE C4 — ÉTAPE « DISPOSITIF »
  =================================
  Le dossier de l'enquête : deux sortes de mesures (des masses pesées, des volumes de gaz
  mesurés), et la règle de l'enquête (rien que ce qu'on savait à chaque date).
-->
<script>
  import Volumes from "./Volumes.svelte";
  let { auContinuer } = $props();
</script>

<div class="ecran dispositif">
  <h2>Le dossier</h2>
  <p><strong>Des masses.</strong> On pèse l'hydrogène et l'oxygène qui font une quantité d'eau. On ne pèse pas un atome : on pèse des milliards de milliards d'atomes à la fois.</p>
  <p><strong>Des volumes.</strong> On mesure la place qu'occupent les gaz, comme les deux tubes de l'épisode C1.</p>
  <Volumes colonnes={[{ titre: "dihydrogène", n: 2, formule: null }, { titre: "dioxygène", n: 1, formule: null }]} />
  <p class="regle">
    <strong>La règle de l'enquête :</strong> à chaque étape, tu ne sais que ce qu'on savait à
    cette date. Tu paries comme les savants, même quand rien ne permet encore de trancher.
  </p>
  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
  </div>
</div>

<style>
  .dispositif { padding: 4px 14px 24px 14px; font-size: 15px; }
  h2 { margin: 8px 0; font-size: 18px; }
  .regle { padding: 8px 10px; border-radius: 8px; background: var(--carte); border: 1px solid var(--trait); }
</style>
