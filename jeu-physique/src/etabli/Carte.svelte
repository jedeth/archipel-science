<!--
  L'ÉTABLI DES MODÈLES : UNE CARTE
  ================================
  Un panneau blanc titré : chaque partie d'un établi en est une (la scène, les mesures, les
  preuves…).

      <Carte titre="Les mesures"> … </Carte>
-->
<script module>
  // Un numéro par carte, pour relier le panneau à son titre (aria-labelledby).
  let compteur = 0;
</script>

<script>
  let { titre, children } = $props();
  const id = "carte-de-l-etabli-" + ++compteur;
</script>

<section aria-labelledby={id}>
  <h2 {id}>{titre}</h2>
  {@render children()}
</section>

<style>
  section { margin-top: 14px; padding: 14px; background: var(--carte); border: 1px solid var(--trait); border-radius: 14px; }
  h2 { margin: 0 0 8px; font-size: 1.08rem; line-height: 1.25; }
</style>
