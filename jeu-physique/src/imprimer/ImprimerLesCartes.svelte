<!--
  ÉCRAN « CARTES À IMPRIMER »
  ===========================
  Pour le parent : il choisit UNE île, voit ses cartes rangées sur des feuilles A4 au
  format du Chimiodex (rectos, puis versos en miroir), et les enregistre en PDF par la
  fenêtre d'impression du navigateur (« Enregistrer au format PDF »).

  Pourquoi la fenêtre d'impression, et pas un fichier fabriqué ici ? Parce que le
  navigateur sait déjà écrire un PDF, et qu'il l'écrit en traits et en texte, net à toutes
  les tailles. Fabriquer le fichier dans la page demanderait une grosse bibliothèque, et
  des cartes en images, moins nettes.

  Une île à la fois : chaque jeu garde son unité. La mise en page est calculée dans
  planches.js ; les cartes sont celles du jeu (CarteDeLOcean), au millimètre près.

  « #parts » à la fin de l'adresse ouvre directement le jeu de l'île des parts.
-->
<script>
  import { onMount } from "svelte";
  import CarteDeLOcean from "../composants/CarteDeLOcean.svelte";
  import { ILE, cartesDeLIle, compter } from "../ocean/ocean.js";
  import { CARTE, FEUILLE, jeuxAImprimer, feuillesDuJeu, positionDeLaCase, traitsDeCoupe, nomDuFichier } from "./planches.js";

  const jeux = jeuxAImprimer();
  const traits = traitsDeCoupe();

  // L'île choisie : celle de l'adresse si elle a des cartes, sinon aucune.
  const demandee = window.location.hash.slice(1);
  let ile = $state(jeux.some((a) => a.iles.some((i) => i.cle === demandee)) ? demandee : null);
  let retournement = $state("colonnes");
  let avecTraits = $state(true);

  let feuilles = $derived(ile === null ? [] : feuillesDuJeu(cartesDeLIle(ile), retournement));

  // Les dessins des cartes, chargés à part : ils sont lourds (voir Ocean.svelte).
  let figures = $state(null);
  let degrades = $state("");
  onMount(() => {
    import("../ocean/figures.js").then((module) => {
      figures = module.FIGURES;
      degrades = module.DEGRADES;
    });
  });
  // Ce code vient de figures.js, donc du programme lui-même : on a le droit de le poser tel quel.
  let blocDesDegrades = $derived(`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${degrades}</defs></svg>`);

  function choisir(cle) {
    ile = cle;
    // Un nom tout simple après « # » : l'adresse garde le jeu choisi.
    history.replaceState(null, "", "#" + cle);
  }

  // Le navigateur propose comme nom de fichier le titre de la page : on y met l'île.
  // On attend les polices, sinon le verso pourrait être mesuré avec la mauvaise.
  async function enregistrer() {
    const titre = document.title;
    document.title = nomDuFichier(ile);
    await document.fonts.ready;
    window.print();
    document.title = titre;
  }
</script>

{@html blocDesDegrades}

<div class="ecran-seulement reglages">
  <h1 class="bd">Cartes à imprimer</h1>
  <p class="chapeau">
    Choisis une île : ses cartes se rangent sur une feuille A4, au format du Chimiodex
    (70 × 98 mm, huit par feuille). La feuille des rectos est suivie de celle des versos.
  </p>

  {#each jeux as archipel (archipel.cle)}
    <section class="archipel">
      <h2 style="--k: {archipel.couleur};">{archipel.nom}</h2>
      <div class="iles">
        {#each archipel.iles as choix (choix.cle)}
          <button
            type="button"
            class="ile"
            class:choisie={ile === choix.cle}
            aria-pressed={ile === choix.cle}
            style="--k: {choix.couleur};"
            onclick={() => choisir(choix.cle)}
          >
            {choix.nom} <span class="compte">{compter(choix.cartes, "carte")}</span>
          </button>
        {/each}
      </div>
    </section>
  {/each}

  {#if ile !== null}
    <div class="options">
      <fieldset>
        <legend>Ton imprimante retourne la feuille</legend>
        <label><input type="radio" bind:group={retournement} value="colonnes" /> comme une page de livre (bord court)</label>
        <label><input type="radio" bind:group={retournement} value="lignes" /> comme un bloc-notes (bord long)</label>
      </fieldset>
      <label><input type="checkbox" bind:checked={avecTraits} /> traits de coupe dans les marges</label>
    </div>

    <div class="action">
      <button type="button" class="enregistrer" onclick={enregistrer} disabled={figures === null}>
        {figures === null ? "Les dessins arrivent…" : "Enregistrer « " + ILE[ile].nom + " » en PDF"}
      </button>
      <p class="aide">
        Dans la fenêtre qui s'ouvre, choisis « Enregistrer au format PDF » comme imprimante.
        Pour imprimer sur papier : recto verso, échelle 100 %. Si les versos ne tombent pas
        derrière leurs rectos, choisis l'autre façon de retourner la feuille.
      </p>
    </div>
  {/if}
</div>

{#if ile !== null}
  <div class="feuilles">
    {#each feuilles as feuille (feuille.face + feuille.numero)}
      <p class="ecran-seulement etiquette">
        Feuille {feuille.numero}, {feuille.face === "recto" ? "les rectos" : "les versos, en miroir"}
      </p>
      <div class="feuille" style="width: {FEUILLE.largeur}mm; height: {FEUILLE.hauteur}mm;">
        {#each feuille.cases as place (place.carte.etape)}
          {@const { x, y } = positionDeLaCase(place)}
          <div
            class="case"
            class:tournee={place.tournee}
            style="left: {x}mm; top: {y}mm; width: {CARTE.largeur}mm; height: {CARTE.hauteur}mm;"
          >
            {#if feuille.face === "recto"}
              <CarteDeLOcean carte={place.carte} figure={figures?.[place.carte.etape] ?? null} />
            {:else}
              <CarteDeLOcean carte={place.carte} retournee />
            {/if}
          </div>
        {/each}
        {#if avecTraits}
          <svg class="traits" viewBox="0 0 {FEUILLE.largeur} {FEUILLE.hauteur}" aria-hidden="true">
            {#each traits as t, i (i)}
              <line x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} />
            {/each}
          </svg>
        {/if}
      </div>
    {/each}
  </div>
{/if}

<style>
  .reglages {
    display: flex;
    flex-direction: column;
    gap: 14px;
    max-width: 900px;
    margin: 0 auto;
    padding: 20px 16px;
  }
  .bd {
    font-family: "Bangers", Impact, sans-serif;
    font-weight: 400;
    letter-spacing: 1px;
  }
  h1 {
    margin: 0;
    font-size: 38px;
    line-height: 1;
  }
  .chapeau,
  .aide {
    margin: 0;
    color: #4a443c;
    line-height: 1.4;
  }
  .archipel {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  h2 {
    margin: 0;
    font-size: 15px;
    color: color-mix(in srgb, var(--k) 70%, #141210);
  }
  .iles {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .ile {
    padding: 6px 12px;
    border-radius: 999px;
    border: 2px solid var(--k);
    background: #ffffff;
    color: #141210;
    font: inherit;
    cursor: pointer;
  }
  .ile.choisie {
    background: var(--k);
    color: #ffffff;
    border-color: #141210;
  }
  .compte {
    font-size: 12px;
    opacity: 0.8;
  }
  .options {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 24px;
    align-items: flex-start;
  }
  fieldset {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 0;
    border: 2px solid #d8d0c2;
    border-radius: 12px;
  }
  .action {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .enregistrer {
    align-self: flex-start;
    padding: 10px 18px;
    border-radius: 12px;
    border: 3px solid #141210;
    background: #f2b705;
    color: #141210;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
  .enregistrer:disabled {
    opacity: 0.6;
    cursor: wait;
  }
  .feuilles {
    display: flex;
    flex-direction: column;
    align-items: safe center;
    gap: 6px;
    padding: 0 16px 40px 16px;
    overflow-x: auto;
  }
  .etiquette {
    margin: 18px 0 0 0;
    font-weight: 700;
  }
  .feuille {
    position: relative;
    flex: none;
    background: #ffffff;
    box-shadow: 0 2px 10px rgb(20 18 16 / 0.25);
  }
  .case {
    position: absolute;
    overflow: hidden;
  }
  .case.tournee {
    transform: rotate(180deg);
  }
  .traits {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .traits line {
    stroke: #141210;
    stroke-width: 0.2;
  }
</style>
