<!--
  LE MOULE — ÉCRAN « À TOI »
  ==========================
  Les trois défis de l'étape, l'un après l'autre. Le troisième est le piège : il vise
  l'erreur que presque tout le monde fait la première fois.

  {#key rang} : à chaque changement de défi, Svelte jette l'ancien composant et en crée un
  neuf. Le nouveau défi ne garde donc rien de la réponse au précédent.

  Utilisation :
    <DefisDuMoule defis={etape.defis} accent="#e08a1a" auContinuer={…} />
-->
<script>
  import DefiDuMoule from "./DefiDuMoule.svelte";

  let {
    defis,           // les trois défis de la fiche
    accent,          // la couleur de l'île
    auContinuer      // la fonction appelée après le dernier défi
  } = $props();

  let rang = $state(0);

  function defiSuivant() {
    if (rang === defis.length - 1) {
      auContinuer();
      return;
    }
    rang += 1;
    window.scrollTo(0, 0);
  }
</script>

{#key rang}
  <DefiDuMoule defi={defis[rang]} {rang} {accent} auSuivant={defiSuivant} />
{/key}
