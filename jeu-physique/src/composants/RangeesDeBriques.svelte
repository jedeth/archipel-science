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
    - en bout de rangée, quand il manque au plus deux briques : le talon qui vient ensuite
      sur la carte des notions, gris, « tu es à N briques ». Sinon, pas de talon.

  L'EMBOÎTEMENT. « derniere » est l'étape que l'enfant vient de traverser. Si sa brique est en
  tête d'une rangée qui a quelque chose dessous, elle arrive LEVÉE et descend sur la rangée
  (350 ms), et le téléphone vibre une fois au contact. Une seule fois : ce composant retient
  ce qu'il a déjà emboîté. Rien ne bouge chez qui a demandé moins d'animations.

  Chaque brique est un bouton : « auOuvrir » reçoit le nom de son étape (la fiche d'île l'ouvre
  en grand, avec les tenons à toucher).
-->
<script>
  import { onMount } from "svelte";
  import CarteDuJeu from "./CarteDuJeu.svelte";
  import Brique from "./Brique.svelte";
  import { recouvrementDeLEmboitement, vibrerAuContact } from "../ocean/brique.js";

  let {
    rangees,                 // ce que rend rangeesDeLIle (brique.js) : [{ tete, briques, manque, talon }]
    figures = null,          // les dessins des cartes, ou null s'ils chargent encore
    ileEnBriques = false,    // toutes les cartes de l'île sont-elles au moule de la brique ?
    derniere = null,         // l'étape que l'enfant vient de traverser, ou null
    auOuvrir = null,         // (etape) => … : ouvrir une brique en grand
    auContact = null,        // appelée au contact de l'emboîtement, avec true si le téléphone a vibré (les essais)
  } = $props();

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
    <!-- Une rangée : de haut en bas, le talon s'il se montre, la tête, puis sa lignée. Chaque
         brique passe DEVANT celle du dessous (z-index), pour que sa tranche translucide du bas
         laisse voir les tenons de l'autre. -->
    <div class="rangee" data-rangee={rangee.tete} data-manque={rangee.manque}>
      {#if rangee.talon}
        <div class="pose talon-de-bout" style="z-index: {rangee.briques.length + 2};" data-talon={rangee.talon.cle}>
          <Brique etat="talon" talon={rangee.talon} taille="petite" />
        </div>
      {/if}
      {#each rangee.briques as brique, i (brique.cle)}
        {@const estFraiche = brique.carte.etape === fraiche && i === 0}
        <div
          class="pose"
          class:fraiche={estFraiche}
          class:posee={estFraiche && posee}
          class:sur-une-autre={i < rangee.briques.length - 1}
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
            onclick={() => auOuvrir?.(brique.carte.etape)}
          >
            <CarteDuJeu carte={brique.carte} figure={figures?.[brique.carte.etape] ?? null} cachee={!brique.gagnee} jouable={brique.etat !== "silhouette"} {ileEnBriques} taille="petite" creuxOuverts={i < rangee.briques.length - 1} />
          </button>
        </div>
      {/each}
    </div>
  {/each}
</div>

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
    width: min(100%, 230px);
    display: flex;
    flex-direction: column;
    /* La place de la brique fraîche, levée, pour qu'elle ne déborde pas de la page. */
    padding-top: 0;
  }
  .pose { --u: calc(100cqw / 800); position: relative; }
  /* Chaque brique sauf la première remonte dans celle du dessus : les creux coiffent les tenons. */
  .pose + .pose { margin-top: calc(-1 * var(--recouvrement) * var(--u)); }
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
