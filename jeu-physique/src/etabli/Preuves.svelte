<!--
  L'ÉTABLI DES MODÈLES : LES PREUVES
  ==================================
  La liste des preuves, chacune avec son origine écrite en toutes lettres : mesuré, démontré,
  calculé.

      <Preuves preuves={lu.preuves} />

  LES COULEURS. Le jeu a une couleur par origine de valeur (app.css). Deux tombent juste et
  servent ici : « mesuré » prend celle des valeurs lues sur un instrument, « calculé » celle des
  valeurs calculées. « Démontré » n'a pas de couleur dans le jeu (« admise » dirait le
  contraire) : il reste à l'encre. La couleur ne dit jamais rien seule : le mot est écrit.
-->
<script>
  let { preuves } = $props();   // [{ origine : "mesuré" | "démontré" | "calculé", texte }]
  const CLASSES = { "mesuré": "mesure", "démontré": "demontre", "calculé": "calcule" };
</script>

<ul>
  {#each preuves as preuve}
    <li class={CLASSES[preuve.origine]}><span class="origine">{preuve.origine}</span>{preuve.texte}</li>
  {/each}
</ul>

<style>
  ul { margin: 6px 0 0; padding: 0; list-style: none; }
  li { margin: 8px 0; padding-left: 10px; border-left: 4px solid var(--encre); }
  .origine { display: block; font-size: 0.78rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
  .mesure { border-left-color: var(--lue); }
  .mesure .origine { color: var(--lue); }
  .calcule { border-left-color: var(--calculee); }
  .calcule .origine { color: var(--calculee); }
</style>
