<!--
  ÉPISODE M1 — LA TABLETTE
  ========================
  Le dessin de la tablette d'argile : quinze lignes, dont trois sont traduites et se
  touchent. Sur une ligne traduite, on voit trois nombres écrits en clous : la largeur, la
  diagonale, et le numéro de la ligne (les deuxième, troisième et quatrième colonnes de la
  vraie tablette ; voir histoire.js).

  C'est un SCHÉMA, et l'accroche le dit dans son bloc « ce qu'on admet » : les clous sont
  redessinés à partir des nombres, ce n'est pas une copie de l'argile.

  Utilisation :
    <Tablette choisie={ligne} auChoisir={(l) => { ligne = l; }} />
-->
<script>
  import Clous from "./Clous.svelte";
  import { NOMBRE_DE_LIGNES, LIGNES_LISIBLES } from "./donnees.js";

  let {
    choisie = null,          // la ligne touchée (un objet de LIGNES_LISIBLES), ou null
    auChoisir = () => {}     // appelée avec la ligne que le joueur touche
  } = $props();

  // Où commence la première ligne dans le dessin, et la hauteur d'une ligne.
  const HAUT = 36;
  const PAS = 17;

  // Les numéros des quinze lignes : [1, 2, …, 15].
  const NUMEROS = Array.from({ length: NOMBRE_DE_LIGNES }, (_, i) => i + 1);

  // Rend la ligne traduite qui porte ce numéro, ou null si elle ne l'est pas.
  // "find" parcourt la liste et rend le premier élément qui convient ; "?? null" remplace
  // le « rien trouvé » de JavaScript (undefined) par null.
  function ligneTraduite(numero) {
    return LIGNES_LISIBLES.find((ligne) => ligne.numero === numero) ?? null;
  }

  // Au clavier, la touche Entrée ou la barre d'espace valent un toucher.
  function auClavier(evenement, ligne) {
    if (evenement.key === "Enter" || evenement.key === " ") {
      evenement.preventDefault();      // la barre d'espace ne doit pas faire défiler la page
      auChoisir(ligne);
    }
  }
</script>

<!-- viewBox : les coordonnées du dessin vont de 0 à 340 en largeur, de 0 à 300 en hauteur,
     quelle que soit la taille du téléphone. -->
<svg viewBox="0 0 340 300" class="tablette" role="group" aria-label="Une tablette d'argile de quinze lignes ; trois lignes sont traduites.">
  <!-- La plaque d'argile, aux coins arrondis. -->
  <rect x="10" y="6" width="320" height="288" rx="18" class="argile" />

  <!-- Les en-têtes des trois colonnes, traduits. -->
  <text x="28" y="24" class="entete">largeur</text>
  <text x="150" y="24" class="entete">diagonale</text>
  <text x="288" y="24" class="entete">ligne</text>

  {#each NUMEROS as numero (numero)}
    <!-- @const : un calcul fait une fois pour ce tour de boucle. -->
    {@const ligne = ligneTraduite(numero)}
    {@const y = HAUT + (numero - 1) * PAS}
    {#if ligne === null}
      <!-- Une ligne non traduite : trois traits effacés, un par colonne. -->
      <line x1="28" y1={y + 5} x2="118" y2={y + 5} class="efface" />
      <line x1="150" y1={y + 5} x2="240" y2={y + 5} class="efface" />
      <line x1="288" y1={y + 5} x2="306" y2={y + 5} class="efface" />
    {:else}
      <!-- Une ligne traduite : tout le groupe se touche, comme un bouton. -->
      <g role="button" tabindex="0" aria-label={"Ligne " + numero} aria-pressed={choisie === ligne}
         onclick={() => auChoisir(ligne)} onkeydown={(evenement) => auClavier(evenement, ligne)}>
        <!-- Une zone invisible, bien plus haute que la ligne : le doigt est plus gros qu'elle. -->
        <rect x="10" y={y - 15} width="320" height="45" class="zone" />
        <!-- La bande claire qui signale une ligne traduite ; elle fonce quand on l'a choisie. -->
        <rect x="16" y={y - 3} width="308" height="16" rx="4" class="bande" class:choisie={choisie === ligne} />
        <Clous nombre={ligne.largeur} x={28} y={y} />
        <Clous nombre={ligne.diagonale} x={150} y={y} />
        <Clous nombre={numero} x={288} y={y} />
      </g>
    {/if}
  {/each}
</svg>

<style>
  .tablette {
    display: block;
    width: 100%;
    height: auto;
    user-select: none;             /* le doigt ne sélectionne pas les textes du dessin */
    -webkit-user-select: none;
  }

  .argile { fill: #d9b98c; stroke: #a8845a; stroke-width: 2; }
  .entete { font-size: 10px; font-style: italic; fill: #6b4f2e; }
  /* stroke-dasharray : un trait fait de tirets, pour une ligne à demi effacée. */
  .efface { stroke: #a8845a; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 2 7; opacity: 0.55; }
  .zone { fill: transparent; }
  .bande { fill: #f2dfbf; stroke: #a8845a; stroke-width: 1; }
  .bande.choisie { fill: #ffffff; stroke: var(--action); stroke-width: 2; }
  g[role="button"] { cursor: pointer; }
  /* Le cadre de sélection du clavier est dessiné sur la bande, pas sur la zone invisible. */
  g[role="button"]:focus { outline: none; }
  g[role="button"]:focus-visible .bande { stroke: var(--action); stroke-width: 2; }
</style>
