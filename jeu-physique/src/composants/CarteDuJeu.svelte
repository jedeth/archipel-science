<!--
  COMPOSANT « CARTE DU JEU » : L'ANCIENNE CARTE, OU LA BRIQUE
  ===========================================================
  (16 décembre 2026, MOULE-DE-LA-BRIQUE.md, tranche M1 puis M3.) Le jeu a deux moules de carte :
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
  (§ 3 du moule) : entière, étoiles vides, si son étape se joue (« à gagner ») ; son titre seul
  si l'étape est encore en construction (« silhouette »). MAIS SEULEMENT DANS UNE ÎLE TOUTE EN
  BRIQUES (décision de Jérôme, 16/12, 17 h 45) : tant qu'une île mêle les deux moules, une
  brique pas encore gagnée montre son dos, comme ses voisines. C'est « ileEnBriques » qui le dit.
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
    taille = "grande",             // pour une brique : "grande", "petite", "vignette" ou "auto" (Brique.svelte)
    jouable = true,                // pour une brique pas encore gagnée : son étape se joue-t-elle ?
    ileEnBriques = false,          // toutes les cartes de son île sont-elles au moule de la brique ?
    creuxOuverts = false,          // pour une brique posée sur une autre : sa tranche du bas laisse voir dessous
  } = $props();

  // Une brique pas encore gagnée, dans une île mêlée : son dos, par l'ancienne carte.
  let enBrique = $derived(estUneBrique(carte) && !(cachee && !ileEnBriques));
</script>

{#if enBrique}
  <Brique {carte} {figure} {taille} etat={cachee ? (jouable ? "a-gagner" : "silhouette") : "gagnee"} {retournable} bind:retournee {creuxOuverts} />
{:else}
  <CarteDeLOcean {carte} {figure} {cachee} {retournable} bind:retournee />
{/if}
