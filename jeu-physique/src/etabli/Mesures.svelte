<!--
  L'ÉTABLI DES MODÈLES : LE TABLEAU DES MESURES
  =============================================
  Trois colonnes : la grandeur, ce que donne le modèle choisi, ce que donne le modèle voisin
  (dans la couleur du fantôme). Chaque case porte déjà son unité.

      <Mesures mesures={lu.mesures} />
-->
<script>
  let { mesures } = $props();   // { colonnes : [texte, texte, texte], lignes : [[nom, case, case]] }
</script>

<table>
  <thead>
    <tr><th scope="col">{mesures.colonnes[0]}</th><th scope="col">{mesures.colonnes[1]}</th><th scope="col" class="f">{mesures.colonnes[2]}</th></tr>
  </thead>
  <tbody>
    {#each mesures.lignes as [nom, a, b]}
      <tr><th scope="row">{nom}</th><td>{a}</td><td class="f">{b}</td></tr>
    {/each}
  </tbody>
</table>

<style>
  table { width: 100%; border-collapse: collapse; font-size: 0.95rem; margin-top: 10px; }
  th, td { text-align: left; padding: 6px 6px 6px 0; border-top: 1px solid var(--trait); vertical-align: top; font-weight: 400; }
  tbody th { font-weight: 600; }
  thead th { border-top: 0; font-size: 0.875rem; color: var(--encre-douce); font-weight: 600; }
  .f { color: var(--fantome); }
</style>
