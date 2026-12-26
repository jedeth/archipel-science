<!--
  COMPOSANT « RANGÉES DE BRIQUES » : L'ALBUM PAR LIGNÉES
  ======================================================
  (16 décembre 2026, MOULE-DE-LA-BRIQUE.md § 9, tranche M3.) Dans l'album d'une île, les cartes
  au moule de la brique se rangent par lignée : une rangée par brique de tête, et dessous,
  emboîtées, tout ce qu'il faut avoir rencontré avant elle dans l'île, de la plus récente en
  haut à la plus ancienne en bas. Le creux de l'une coiffe le tenon de l'autre.

      <RangeesDeBriques rangees={rangeesDeLIle(cartes, traversees).rangees} {figures} {traversees} {ileEnBriques} derniere="boite6" auOuvrir={(etape) => …} />

  CE QU'ON VOIT dans une rangée (brique.js, rangeesDeLIle) :
    - une brique gagnée, entière, étoiles pleines ;
    - une brique pas encore gagnée : « à gagner » (entière, étoiles vides) si son étape se
      joue, en silhouette (le titre seul) sinon ; mais dans une île qui mêle les deux moules,
      son dos, comme ses voisines (CarteDuJeu.svelte, « ileEnBriques ») ;
    - en bout de rangée, quand au moins une brique est gagnée et qu'il en manque au plus une
      (M4c) : le talon qui vient ensuite sur la carte des notions, gris, « tu es à 1 brique ».
      Sinon, pas de talon.
  Les briques entières de l'album sont des VIGNETTES (Brique.svelte, M4c) : une rangée fait
  moins de 240 px de large, la petite brique y serait illisible.

  L'EMBOÎTEMENT. « derniere » est l'étape que l'enfant vient de traverser. Si sa brique est en
  tête d'une rangée qui a quelque chose dessous, elle arrive LEVÉE et descend sur la rangée
  (350 ms), et le téléphone vibre une fois au contact. Une seule fois : ce composant retient
  ce qu'il a déjà emboîté. Rien ne bouge chez qui a demandé moins d'animations.

  Chaque brique est un bouton : « auOuvrir » reçoit le nom de son étape (la fiche d'île l'ouvre
  en grand, avec les tenons à toucher).

  LA RANGÉE REPLIÉE (16/12/2026, 20 h 15, PROCHAINE-TRANCHE.md réponse 3, tranche M4b). Une
  rangée qui a quelque chose sous sa tête est REPLIÉE par défaut : la tête entière, et dessous
  ses ancêtres vus par la tranche (TrancheDeBrique.svelte), une tranche par brique. Le talon de
  bout de rangée est toujours une tranche grise, au-dessus de la tête.
    - Repliée : toucher la tête ou les tranches la DÉPLIE (les briques entières, emboîtées).
    - Dépliée : toucher une brique l'ouvre en grand, comme avant ; le bouton au-dessus de la
      rangée (le titre de sa tête, « aria-expanded ») la REPLIE. Il la déplie aussi, au clavier.
    - Une seule rangée dépliée à la fois (basculerLaRangee, brique.js) ; « depliees » choisit
      celles qui le sont à l'ouverture (la démonstration en déplie deux).
    - La brique fraîchement gagnée arrive dans une rangée dépliée, puis elle descend.
  Le dépliage change la hauteur en 300 ms ; rien d'autre ne bouge ; d'un coup sous
  « prefers-reduced-motion ».
-->
<script>
  import { onMount } from "svelte";
  import { slide } from "svelte/transition";
  import CarteDuJeu from "./CarteDuJeu.svelte";
  import Brique from "./Brique.svelte";
  import TrancheDeBrique from "./TrancheDeBrique.svelte";
  import { recouvrementDeLEmboitement, vibrerAuContact, seReplie, rangeesDeplieesAuDepart, basculerLaRangee } from "../ocean/brique.js";

  let {
    rangees,                 // ce que rend rangeesDeLIle (brique.js) : [{ tete, briques, manque, talon, lues }]
    figures = null,          // les dessins des cartes, ou null s'ils chargent encore
    ileEnBriques = false,    // toutes les cartes de l'île sont-elles au moule de la brique ?
    derniere = null,         // l'étape que l'enfant vient de traverser, ou null
    auOuvrir = null,         // (etape) => … : ouvrir une brique en grand
    auOuvrirUneNotion = null, // (cle) => … : ouvrir la carte d'une notion (une silhouette à lire, une carte grise)
    auContact = null,        // appelée au contact de l'emboîtement, avec true si le téléphone a vibré (les essais)
    depliees = null,         // les têtes des rangées dépliées à l'ouverture ; null : celle de la brique fraîche
  } = $props();

  const DEPLIAGE = 300;                                // le dépliage, en millisecondes
  // Les rangées dépliées. Lues une fois, à l'ouverture ; puis c'est l'enfant qui décide.
  // svelte-ignore state_referenced_locally
  let ouvertes = $state(depliees ?? rangeesDeplieesAuDepart(rangees, derniere));
  const basculer = (tete) => { ouvertes = basculerLaRangee(ouvertes, tete); };
  // Le dépliage, sans mouvement pour qui en a demandé moins.
  const deplier = (noeud) => slide(noeud, { duration: sansMouvement() ? 0 : DEPLIAGE });

  const DUREE = 350;                                   // la descente, en millisecondes
  const LEVEE = 190;                                   // de combien la brique fraîche est levée, en unités
  const RECOUVREMENT = recouvrementDeLEmboitement() + 8;   // plus les deux bords

  // La brique fraîchement gagnée : celle de « derniere », si elle est en tête d'une rangée qui a
  // quelque chose dessous, et qu'on ne l'a pas déjà emboîtée. « posee » : elle est descendue.
  // Lue une fois, à l'ouverture : ce qui est frais ne change pas pendant la visite de l'album.
  // svelte-ignore state_referenced_locally
  const fraiche = rangees.find((r) => r.briques.length > 1 && r.briques[0].gagnee && r.briques[0].carte.etape === derniere && !dejaEmboitees.has(derniere))?.briques[0].carte.etape ?? null;
  let posee = $state(false);
  let enDescente = false;

  const sansMouvement = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  onMount(() => {
    if (fraiche === null) return;
    dejaEmboitees.add(fraiche);
    if (sansMouvement()) { posee = true; auContact?.(false); return; }
    // Un dessin de l'écran avec la brique levée, puis elle descend : sans ce délai, le
    // navigateur ne verrait que l'arrivée, sans le mouvement.
    requestAnimationFrame(() => requestAnimationFrame(() => { enDescente = true; posee = true; }));
  });

  function finDeLaDescente(evenement) {
    if (evenement.propertyName !== "transform" || !enDescente) return;
    enDescente = false;
    auContact?.(vibrerAuContact(window));
  }
</script>

<script module>
  // Ce qu'on a déjà emboîté dans cette visite : une brique ne descend qu'une fois.
  const dejaEmboitees = new Set();
</script>

<div class="rangees" style="--recouvrement: {RECOUVREMENT}; --levee: {LEVEE}; --duree: {DUREE}ms;">
  {#each rangees as rangee (rangee.tete)}
    {@const pliable = seReplie(rangee)}
    {@const ouverte = pliable && ouvertes.includes(rangee.tete)}
    {@const tete = rangee.briques[0]}
    <!-- Une rangée : de haut en bas, le talon s'il se montre, la tête, puis sa lignée, repliée
         en tranches ou dépliée en briques. Chaque brique passe DEVANT celle du dessous
         (z-index), pour que sa tranche translucide du bas laisse voir les tenons de l'autre. -->
    <div class="rangee" class:ouverte data-rangee={rangee.tete} data-manque={rangee.manque} data-depliee={pliable ? String(ouverte) : undefined}>
      {#if pliable}
        <!-- Le titre de la tête est le bouton qui déplie et replie (le clavier, les lecteurs d'écran). -->
        <button type="button" class="plier" aria-expanded={ouverte} onclick={() => basculer(rangee.tete)}
          aria-label={(ouverte ? "Replier" : "Déplier") + " la rangée de « " + (tete.gagnee || ileEnBriques ? tete.carte.titre : "l'étape " + tete.carte.numero) + " », " + rangee.briques.length + " briques"}>
          <span aria-hidden="true">{ouverte ? "▾ Replier" : "▸ " + rangee.briques.length + " briques"}</span>
        </button>
      {/if}
      {#if rangee.talon}
        <div class="pose talon-de-bout" data-talon={rangee.talon.cle}>
          {#if rangee.talon.aLire && auOuvrirUneNotion}
            <!-- La silhouette d'une notion qui a une carte à lire : elle se touche (26 décembre 2026). -->
            <button type="button" class="case" data-a-lire={rangee.talon.cle} aria-label={"« " + rangee.talon.titre + " » : lire sa carte"} onclick={() => auOuvrirUneNotion(rangee.talon.cle)}>
              <TrancheDeBrique etat="talon" talon={rangee.talon} ile={tete.carte.ile} />
            </button>
          {:else}
            <TrancheDeBrique etat="talon" talon={rangee.talon} ile={tete.carte.ile} />
          {/if}
        </div>
      {/if}
      <!-- Les cartes grises : lues, pas encore jouées. Elles prolongent la lignée, au-dessus de la tête. -->
      {#each rangee.lues ?? [] as lue, i (lue.cle)}
        <div class="pose" data-lue={lue.cle} style="z-index: {rangee.briques.length + 1 + rangee.lues.length - i};">
          <button type="button" class="case" aria-label={"Carte « " + lue.carte.titre + " », lue, pas encore jouée : la relire"} onclick={() => auOuvrirUneNotion?.(lue.cle)}>
            <Brique carte={lue.carte} etat="lue" taille="vignette" creuxOuverts />
          </button>
        </div>
      {/each}
      {@render poser(rangee, tete, 0, ouverte, pliable)}
      {#if pliable && ouverte}
        <div class="dessous" transition:deplier>
          {#each rangee.briques.slice(1) as brique, j (brique.cle)}
            {@render poser(rangee, brique, j + 1, true, true)}
          {/each}
        </div>
      {:else if pliable}
        <!-- Repliée : une tranche par brique ; les toucher déplie la rangée. -->
        <button type="button" class="tranches" transition:deplier onclick={() => basculer(rangee.tete)} tabindex="-1" aria-hidden="true">
          {#each rangee.briques.slice(1) as brique (brique.cle)}
            <div class="tranche-posee" data-etape={brique.carte.etape} data-etat={brique.etat}>
              <TrancheDeBrique carte={brique.carte} etat={brique.etat} cachee={!brique.gagnee && !ileEnBriques} />
            </div>
          {/each}
        </button>
      {/if}
    </div>
  {/each}
</div>

<!-- Une brique entière dans sa rangée. « ouverte » : la rangée est dépliée (ou n'a rien à
     replier) ; repliée, toucher la tête la déplie au lieu de l'ouvrir. -->
{#snippet poser(rangee, brique, i, ouverte, pliable)}
  {@const estFraiche = brique.carte.etape === fraiche && i === 0}
  {@const dessousVisible = ouverte && i < rangee.briques.length - 1}
  <div
    class="pose"
    class:fraiche={estFraiche}
    class:posee={estFraiche && posee}
    class:sur-une-autre={dessousVisible}
    style="z-index: {rangee.briques.length + 1 - i};"
    data-etape={brique.carte.etape}
    data-etat={brique.etat}
    ontransitionend={estFraiche ? finDeLaDescente : undefined}
  >
    <button
      type="button"
      class="case"
      data-etape={brique.carte.etape}
      aria-label={brique.gagnee ? "Brique « " + brique.carte.titre + " » : la voir en grand" : "Brique de l'étape " + brique.carte.numero + ", pas encore gagnée"}
      onclick={() => (pliable && !ouverte ? basculer(rangee.tete) : auOuvrir?.(brique.carte.etape))}
    >
      <CarteDuJeu carte={brique.carte} figure={figures?.[brique.carte.etape] ?? null} cachee={!brique.gagnee} jouable={brique.etat !== "silhouette"} {ileEnBriques} taille="vignette" creuxOuverts={dessousVisible} />
    </button>
  </div>
{/snippet}
<style>
  .rangees {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 18px 14px;
  }
  /* Une rangée est une colonne, large comme une brique : « container-type » fait de sa largeur
     la mesure de l'emboîtement (100cqw / 800 = une unité de brique). */
  .rangee {
    container-type: inline-size;
    /* Deux rangées côte à côte, même sur un téléphone (M4b : l'album doit tenir en moins de
       quatre écrans) ; 230 px au plus sur un grand écran. */
    width: min(calc(50% - 7px), 230px);
    display: flex;
    flex-direction: column;
    /* La place de la brique fraîche, levée, pour qu'elle ne déborde pas de la page. */
    padding-top: 0;
  }
  .pose { --u: calc(100cqw / 800); position: relative; }
  /* Chaque brique sauf la première remonte dans celle du dessus : les creux coiffent les tenons.
     Dépliée, la lignée (« .dessous ») remonte de même sous la tête. Le talon, une tranche, se
     pose juste au-dessus de la tête. */
  .pose:not(.talon-de-bout) + .pose,
  .dessous .pose + .pose { margin-top: calc(-1 * var(--recouvrement) * var(--u)); }
  .dessous { --u: calc(100cqw / 800); position: relative; z-index: 0; margin-top: calc(-1 * var(--recouvrement) * var(--u)); }
  .talon-de-bout { margin-bottom: calc(-6 * var(--u)); z-index: 0; }
  /* Repliée : les tranches s'empilent sous la tête, chacune montrant son tenon. */
  .tranches {
    --u: calc(100cqw / 800);
    display: block;
    width: 100%;
    margin: calc(2 * var(--u)) 0 0;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
  }
  .tranche-posee + .tranche-posee { margin-top: calc(-8 * var(--u)); }
  /* Le bouton de la rangée : petit, au-dessus d'elle. */
  .plier {
    align-self: flex-start;
    margin: 0 0 4px;
    padding: 2px 10px;
    min-height: 32px;
    min-width: 44px;
    border: 1.5px solid var(--bord, #8a8278);
    border-radius: 999px;
    background: var(--fond-carte, #fff);
    color: var(--texte, #1f1d1a);
    font: inherit;
    font-size: 0.8rem;
    font-weight: 600;
    line-height: 1.2;
    cursor: pointer;
  }
  .plier:focus-visible { outline: 3px solid var(--action); outline-offset: 2px; }
  .case {
    display: block;
    width: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
  }
  .case:focus-visible { outline: 3px solid var(--action); outline-offset: 3px; border-radius: 8px; }
  /* La brique fraîche : levée, puis elle descend sur la rangée. */
  .pose.fraiche {
    transform: translateY(calc(-1 * var(--levee) * var(--u)));
    transition: transform var(--duree) cubic-bezier(0.5, 0, 0.9, 0.6);
  }
  .pose.fraiche.posee { transform: translateY(0); }
  @media (prefers-reduced-motion: reduce) {
    .pose.fraiche { transition: none; }
  }
</style>
