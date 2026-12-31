<!--
  COMPOSANT « BRIQUE QUI GLISSE » : PARCOURIR LA LIGNÉE DU DOIGT
  ==============================================================
  (16 décembre 2026, MOULE-DE-LA-BRIQUE.md § 2 et § 5, tranche M1.) Une brique dont on peut
  toucher les tenons. La brique voisine GLISSE alors à sa place, en 300 ms, par le bord touché :

      le nom du HAUT (« fournit »)   une brique qui réclame celle-ci entre par le haut ;
      un nom du BAS (« réclame »)    la brique réclamée entre par le bas.

      <BriqueQuiGlisse depart={briqueDeLaNotion("image-antecedent")} {figures} />

  « depart » est ce que rend briqueDeLaNotion (brique.js) : une carte, ou une brique grise
  pour une notion qui n'a pas encore la sienne. On voit ainsi ce qu'on n'a pas encore.

  RIEN NE BOUGE TOUT SEUL : le glissement ne part que d'un toucher. Qui a demandé moins
  d'animations à son appareil (prefers-reduced-motion) voit la brique changer d'un coup.
  Un tenon qui ne mène nulle part le dit en une phrase, sous la brique.
  « Revenir » ramène à la brique d'avant : on ne se perd pas dans la lignée.
-->
<script>
  import { onDestroy } from "svelte";
  import Brique from "./Brique.svelte";
  import { voisine } from "../ocean/brique.js";

  let {
    depart,              // la première brique (ce que rend briqueDeLaNotion)
    figures = null,      // les dessins des cartes (FIGURES de figures.js), ou null s'ils chargent encore
    traversees = [],     // les étapes que le joueur a traversées
    lecture = undefined, // les notions lues et le droit de voir leurs cartes (ocean/carte-de-notion.js)
    auLire = null,       // (cle) => … : le joueur quitte une carte de notion qu'il avait sous les yeux : elle est lue
    taille = "grande",
    retournable = false, // true : la brique qu'on regarde se retourne aussi (l'album, M3)
  } = $props();

  const DUREE = 300;                    // le glissement, en millisecondes (§ 5 du moule)
  let courante = $state(depart);        // la brique qu'on regarde
  let entrante = $state(null);          // pendant un glissement : { brique, sens }
  let historique = $state([]);          // les briques d'avant, pour « Revenir »
  let message = $state("");             // ce qu'on dit quand un tenon ne mène nulle part, ou à l'arrivée

  // Le joueur a-t-il demandé moins d'animations ? Lu au moment du geste : le réglage peut changer.
  const sansMouvement = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  function titreDe(brique) {
    return brique.sorte === "talon" ? brique.talon.titre : brique.carte.titre;
  }

  // UNE CARTE DE NOTION EST LUE QUAND ON LA QUITTE (26 décembre 2026) : on la referme (ce composant
  // disparaît avec la boîte), ou on glisse vers une autre brique. Un seul geste, sans rien demander.
  function quitter(brique) {
    if (brique.sorte === "notion") auLire?.(brique.cle);
  }
  onDestroy(() => quitter(courante));

  // Fait entrer une brique par un bord. « retenir » : garder la brique d'avant pour « Revenir ».
  function faireEntrer(brique, sens, retenir = true) {
    if (entrante !== null) return;                       // un glissement à la fois
    quitter(courante);
    if (retenir) historique = [...historique, courante];
    message = "";
    if (sansMouvement()) { arriver(brique); return; }
    entrante = { brique, sens };
  }

  function arriver(brique) {
    courante = brique;
    entrante = null;
    message = "Tu regardes « " + titreDe(brique) + " ».";
  }

  // Le joueur touche le nom d'un tenon de la brique qu'il regarde.
  function toucher(sens, cle) {
    const suivante = voisine(sens, cle, traversees, lecture);
    if (suivante === null) {
      message = "Aucune brique ne réclame encore celle-ci : rien au-dessus pour l'instant.";
      return;
    }
    faireEntrer(suivante, sens);
  }

  function revenir() {
    if (historique.length === 0 || entrante !== null) return;
    const precedente = historique[historique.length - 1];
    historique = historique.slice(0, -1);
    // On revient par le bord opposé à celui par lequel on était venu : par le bas, faute de le savoir.
    faireEntrer(precedente, "bas", false);
  }
</script>

<!-- Une brique posée : une carte, ou une brique grise. « active » : ses tenons se touchent. -->
{#snippet poser(brique, active)}
  {#if brique.sorte === "carte"}
    <Brique carte={brique.carte} figure={figures?.[brique.carte.etape] ?? null} etat={brique.etat} {taille} auTenon={active ? toucher : null} retournable={retournable && active && brique.etat === "gagnee"} />
  {:else if brique.sorte === "notion"}
    <!-- Son état se relit à chaque passage : « Revenir » sur une carte qu'on vient de lire la montre lue. -->
    <Brique carte={brique.carte} etat={lecture?.lues.includes(brique.cle) ? "lue" : "a-lire"} {taille} auTenon={active ? toucher : null} retournable={retournable && active} joue={active} />
  {:else}
    <Brique etat="talon" talon={brique.talon} {taille} auTenon={active ? toucher : null} />
  {/if}
{/snippet}

{#if courante.sorte === "notion" && !courante.carte.validee}
  <p class="relecture">En relecture</p>
{/if}
<div class="brique-qui-glisse" data-brique-courante={courante.cle} data-glisse={entrante?.sens ?? ""}>
  <div class="fenetre">
    <!-- La brique qu'on regarde. Pendant un glissement, elle sort par le bord opposé. -->
    {#key courante.cle}
      <div class="couche" class:sort-par-le-bas={entrante?.sens === "haut"} class:sort-par-le-haut={entrante?.sens === "bas"} style="--duree: {DUREE}ms;" inert={entrante !== null}>
        {@render poser(courante, entrante === null)}
      </div>
    {/key}
    <!-- La brique qui arrive : par le haut ou par le bas, selon le tenon touché. -->
    {#if entrante !== null}
      <div class="couche dessus" class:entre-par-le-haut={entrante.sens === "haut"} class:entre-par-le-bas={entrante.sens === "bas"} style="--duree: {DUREE}ms;"
        onanimationend={() => arriver(entrante.brique)}>
        {@render poser(entrante.brique, false)}
      </div>
    {/if}
  </div>

  <div class="sous-la-brique">
    <button type="button" class="revenir" onclick={revenir} disabled={historique.length === 0 || entrante !== null}>← Revenir</button>
    <!-- aria-live : un lecteur d'écran lit la phrase dès qu'elle arrive. -->
    <p class="message" aria-live="polite">{message}</p>
  </div>
</div>

<style>
  /* Une carte que Jérôme n'a pas encore relue. */
  .relecture { margin: 0; padding: 3px 12px; border: 2px dashed #6b6f73; border-radius: 999px; font-family: "Bricolage Grotesque", system-ui, sans-serif; font-size: 14px; font-weight: 700; color: var(--encre); }
  .brique-qui-glisse { display: grid; gap: 8px; width: 100%; }
  /* La fenêtre : ce qui glisse ne dépasse pas d'elle. Une marge laisse voir l'ombre de la brique. */
  .fenetre { position: relative; overflow: hidden; padding: 4px 4px 12px; margin: -4px -4px -12px; }
  .couche { will-change: transform; }
  .couche.dessus { position: absolute; inset: 4px 4px 12px; }

  /* Rien ne bouge chez qui a demandé moins d'animations : le composant ne pose alors jamais
     ces classes (voir sansMouvement), et cette règle le garantit une seconde fois. */
  @media (prefers-reduced-motion: no-preference) {
    .entre-par-le-haut { animation: entre-par-le-haut var(--duree) ease-out both; }
    .entre-par-le-bas { animation: entre-par-le-bas var(--duree) ease-out both; }
    .sort-par-le-bas { animation: sort-par-le-bas var(--duree) ease-out both; }
    .sort-par-le-haut { animation: sort-par-le-haut var(--duree) ease-out both; }
  }
  @keyframes entre-par-le-haut { from { transform: translateY(-105%); } to { transform: translateY(0); } }
  @keyframes entre-par-le-bas { from { transform: translateY(105%); } to { transform: translateY(0); } }
  @keyframes sort-par-le-bas { from { transform: translateY(0); } to { transform: translateY(105%); } }
  @keyframes sort-par-le-haut { from { transform: translateY(0); } to { transform: translateY(-105%); } }

  .sous-la-brique { display: flex; align-items: center; gap: 12px; min-height: 44px; }
  .revenir {
    flex: none;
    min-height: 44px;
    padding: 0 14px;
    border: 2px solid var(--action);
    border-radius: 22px;
    background: transparent;
    color: var(--action);
    font: inherit;
    font-size: 15px;
    font-weight: 600;
  }
  .revenir:disabled { opacity: 0.45; }
  .message { margin: 0; font-size: 14px; line-height: 1.35; color: var(--encre-douce); }
</style>
