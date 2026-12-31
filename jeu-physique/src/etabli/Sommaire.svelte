<!--
  L'ÉTABLI DES MODÈLES : LE SOMMAIRE
  ==================================
  Les établis qui sont finis, un bouton chacun : son titre, et sa phrase d'entrée.

      <Sommaire etablis={ETABLIS} auChoisir={(cle) => …} />
-->
<script>
  let {
    etablis,      // [{ cle, titre, entree }]
    auChoisir,    // reçoit la clé de l'établi touché
  } = $props();
</script>

<ul>
  {#each etablis as etabli}
    <li>
      <button type="button" data-etabli={etabli.cle} onclick={() => auChoisir(etabli.cle)}>
        <span class="titre">{etabli.titre}</span>
        <span class="entree">{etabli.entree}</span>
      </button>
    </li>
  {/each}
</ul>

<style>
  ul { display: grid; gap: 12px; margin: 14px 0 0; padding: 0; list-style: none; }
  button { display: block; width: 100%; min-height: 44px; padding: 14px; border: 1px solid var(--trait); border-radius: 14px; background: var(--carte); text-align: left; cursor: pointer; }
  .titre { display: block; font-size: 1.08rem; font-weight: 700; color: var(--action); }
  .entree { display: block; margin-top: 4px; font-size: 0.95rem; }
</style>
