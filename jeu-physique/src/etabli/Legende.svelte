<!--
  L'ÉTABLI DES MODÈLES : LA LÉGENDE D'UNE SCÈNE
  =============================================
  Sous le dessin, un trait de couleur et son nom : le trait plein du modèle, le pointillé du
  fantôme, le vert d'une mesure.

      <Legende lignes={[["", "ton modèle"], ["f", "le fantôme : le modèle complet"]]} />

  Le premier élément d'une ligne dit le trait : "" (le modèle), "f" (le fantôme), "m" (une mesure).
-->
<script>
  let { lignes } = $props();
</script>

<ul>
  {#each lignes as [sorte, texte]}
    <li class={sorte}><i></i>{texte}</li>
  {/each}
</ul>

<style>
  ul { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 8px 0 0; padding: 0; list-style: none; font-size: 0.875rem; }
  i { display: inline-block; width: 28px; height: 0; border-top: 3px solid var(--action); vertical-align: middle; margin-right: 6px; }
  .f i { border-top: 3px dashed var(--fantome); }
  .m i { border-top: 3px solid var(--mesure); }
</style>
