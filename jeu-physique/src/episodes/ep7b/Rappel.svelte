<!--
  ÉPISODE 7b — ÉTAPE « RAPPEL »
  =============================
  Pas d'accroche historique (l'histoire est sur la carte, Imes 1919) : un rappel du 7a, comme
  le 5b rappelle le 5a. Le deutérium est présenté.
-->
<script>
  import Molecule from "../ep7a/Molecule.svelte";
  let { auContinuer } = $props();
</script>

<div class="ecran rappel">
  <h2>Ce que tu sais de la liaison</h2>
  <Molecule mur />
  <p>
    Dans l'épisode 7a, la lumière poussait la molécule H–Cl au rythme de 8,65 × 10¹³ poussées
    par seconde, à 3,465 µm. Le chlore, 35 fois plus lourd, servait de mur ; tu as trouvé la
    raideur de la liaison : environ 500 N/m.
  </p>
  <Molecule mur hydrogene="D" />
  <p>
    Voici le deutérium, un hydrogène deux fois plus lourd : un neutron de plus dans le noyau.
    Les électrons, eux, ne changent pas ; or ce sont eux qui font la liaison. Même ressort,
    autre masse : comme dans l'épisode 3a.
  </p>
  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Le défi</button>
  </div>
</div>

<style>
  .rappel { padding: 4px 14px 24px 14px; font-size: 15px; }
  h2 { margin: 8px 0; font-size: 19px; }
</style>
