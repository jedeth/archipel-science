<!--
  STATION A1 — L'AFFICHAGE DE LA PAGE DE CALCUL
  =============================================
  La liste des lignes écrites jusqu'ici, numérotées, chacune avec son origine :
  « lue sur le montage », « écrite par toi », « rendue par Giac », « calculée par
  l'application », « admise ».

  La page elle-même (ce qu'elle contient, où elle est rangée) est dans
  src/lib/page.svelte.js. Ce composant ne fait que la montrer.

  Utilisation :
    <Page lignes={page.lignes} />
-->
<script>
  import { LIBELLES_DES_LIGNES } from "../../lib/page.js";

  let {
    lignes,                       // les lignes à montrer : [{ cle, texte, origine }, …]
    titre = "Ta page de calcul"   // le titre écrit au-dessus
  } = $props();
</script>

<section class="page" aria-label={titre}>
  <p class="titre">{titre}</p>
  {#if lignes.length === 0}
    <p class="vide">Rien n'est encore écrit.</p>
  {:else}
    <!-- <ol> : une liste numérotée. Le navigateur écrit les numéros tout seul. -->
    <ol>
      {#each lignes as ligne (ligne.cle)}
        <li>
          <span class="texte">{ligne.texte}</span>
          <!-- La classe porte le nom de l'origine : c'est elle qui choisit la couleur. -->
          <span class="origine {ligne.origine}">{LIBELLES_DES_LIGNES[ligne.origine]}</span>
        </li>
      {/each}
    </ol>
  {/if}
</section>

<style>
  .page {
    align-self: stretch;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--carte);
    border: 1px solid var(--trait);
    font-size: 14px;
  }
  .titre {
    margin: 0 0 6px;
    font-weight: 600;
  }
  .vide {
    margin: 0;
    color: var(--encre-douce);
  }
  ol {
    margin: 0;
    padding-left: 22px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .texte {
    display: block;
  }
  /* L'origine : un petit mot coloré sous la ligne. La couleur ne suffit jamais : le mot
     est toujours écrit en toutes lettres. */
  .origine {
    font-size: 12px;
  }
  .origine.lue { color: var(--lue); }
  .origine.toi { color: var(--action); }
  .origine.giac { color: var(--calculee); }
  .origine.calculee { color: var(--calculee); }
  .origine.admise { color: var(--admise); }
</style>
