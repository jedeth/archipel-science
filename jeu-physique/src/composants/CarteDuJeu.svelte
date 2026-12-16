<!--
  COMPOSANT « CARTE DU JEU » : L'ANCIENNE CARTE, OU LA BRIQUE
  ===========================================================
  (16 décembre 2026, MOULE-DE-LA-BRIQUE.md, tranche M1.) Le jeu a deux moules de carte :
    - l'ancien, CarteDeLOcean.svelte : toutes les cartes du primaire et du collège, et celles
      du lycée qui n'ont pas encore été refaites ;
    - le nouveau, Brique.svelte : les cartes dont la source dit « moule: "brique" ».
  Ce composant choisit, pour que les écrans du jeu (l'album d'une île, la révision, la carte
  gagnée, le conférencier) n'aient pas à le faire. Il se pose comme l'ancienne carte :

      <CarteDuJeu {carte} {figure} />                    (le recto, comme une image)
      <CarteDuJeu {carte} {figure} retournable />        (les deux faces)
      <CarteDuJeu {carte} {figure} retournee />          (le verso)
      <CarteDuJeu {carte} cachee />                      (pas encore gagnée)

  UNE CARTE PAS ENCORE GAGNÉE. L'ancienne carte montre son dos. La brique, elle, se montre
  (§ 3 du moule) : entière, étoiles vides, si son étape se joue (« à gagner ») ; son titre
  seul si l'étape est encore en construction (« silhouette »). C'est « jouable » qui le dit.
-->
<script>
  import CarteDeLOcean from "./CarteDeLOcean.svelte";
  import Brique from "./Brique.svelte";
  import { estUneBrique } from "../ocean/brique.js";

  let {
    carte,                         // une carte de CARTES (src/ocean/cartes.js)
    figure = null,                 // l'intérieur de son dessin, ou null
    cachee = false,                // true : la carte n'est pas encore gagnée
    retournable = false,           // true : les deux faces, et de quoi la retourner
    retournee = $bindable(false),  // true : c'est le verso qu'on voit
    taille = "grande",             // pour une brique : "grande" ou "petite"
    jouable = true,                // pour une brique pas encore gagnée : son étape se joue-t-elle ?
  } = $props();
</script>

{#if estUneBrique(carte)}
  <Brique {carte} {figure} {taille} etat={cachee ? (jouable ? "a-gagner" : "silhouette") : "gagnee"} {retournable} bind:retournee />
{:else}
  <CarteDeLOcean {carte} {figure} {cachee} {retournable} bind:retournee />
{/if}
