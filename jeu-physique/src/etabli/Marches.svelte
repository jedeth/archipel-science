<!--
  L'ÉTABLI DES MODÈLES : L'ÉCHELLE DES OUTILS
  ===========================================
  Une marche par bloc : son titre, ce qu'on y voit, et ses outils, chacun avec le niveau où on
  l'apprend. L'étiquette dit où l'on est : « tu es ici », « déjà monté », « plus haut ».

      <Marches marches={lu.echelle} />

  Sans titre ni étiquette (le canon), la liste des outils s'affiche seule :

      <Marches marches={[{ outils: lu.outils }]} />
-->
<script>
  let { marches } = $props();   // [{ titre ?, voit ?, outils : [{ nom, niveau }], etat ? : "ici" | "haut" | "", etiquette ? }]
</script>

{#each marches as marche}
  {#if marche.titre}
    <div class="marche" class:ici={marche.etat === "ici"} class:haut={marche.etat === "haut"}>
      <h3><span class="ou">{marche.etiquette}</span>{marche.titre}</h3>
      <p class="voit">{marche.voit}</p>
      <ul>{#each marche.outils as outil}<li>{outil.nom}<span class="niveau">{outil.niveau}</span></li>{/each}</ul>
    </div>
  {:else}
    <ul class="seule">{#each marche.outils as outil}<li>{outil.nom}<span class="niveau">{outil.niveau}</span></li>{/each}</ul>
  {/if}
{/each}

<style>
  .marche { border: 1px solid var(--trait); border-radius: 10px; padding: 10px 12px; margin-top: 8px; }
  h3 { font-size: 1rem; margin: 0; line-height: 1.3; }
  .voit { margin: 2px 0 6px; font-size: 0.95rem; }
  ul { margin: 0; padding-left: 20px; }
  ul.seule { margin-top: 6px; }
  li { margin: 4px 0; }
  ul.seule li { margin: 6px 0; }
  .ou { float: right; font-size: 0.78rem; font-weight: 600; border-radius: 999px; padding: 1px 8px; margin-left: 8px; border: 1px solid var(--trait); color: var(--encre-douce); }
  .marche.ici { border: 2px solid var(--action); }
  .marche.ici .ou { background: var(--action); color: #ffffff; border-color: var(--action); }
  .marche.haut { opacity: 0.6; }
  .niveau { display: inline-block; font-size: 0.78rem; font-weight: 600; border: 1px solid var(--trait); border-radius: 999px; padding: 0 8px; margin-left: 6px; white-space: nowrap; color: var(--encre-douce); }
</style>
