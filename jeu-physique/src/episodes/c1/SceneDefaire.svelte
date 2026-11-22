<!--
  ÉPISODE C1 — SCÈNE 2, « DÉFAIRE UNE MOLÉCULE D'EAU »
  ====================================================
  LIGNE-CHIMIE-EAU.md, C1, manipulation : « sur la paillasse, le joueur défait une molécule
  d'eau et essaie de former des gaz : il lui reste un oxygène orphelin. Il faut une seconde
  molécule d'eau. »

  LES PHASES :
    1. « defaire » : une molécule d'eau ; maintenir le doigt sur chaque liaison pour la
                     décrocher (elle résiste) ;
    2. « former »  : avec les boules libres, former les gaz des tubes : le dihydrogène H₂ et
                     le dioxygène O₂. Avec une seule eau, un oxygène reste seul (il luit) ;
    3. « ajouter » : on n'ajoute qu'une molécule ENTIÈRE (l'atome seul est refusé) ;
    4. « fini »    : deux H₂, un O₂, aucun orphelin.
  Les gestes restent libres : le joueur peut faire HO, se tromper, décrocher à nouveau.
-->
<script>
  import Paillasse3D from "../../composants/Paillasse3D.svelte";
  import Admis from "../../composants/Admis.svelte";
  import {
    paillasseVide, ajouterMolecule, decrocher, accrocher, bilan, orphelins, morceaux, formuleEnTexte
  } from "../../lib/paillasse.js";
  import { ADMIS_DE_LA_PAILLASSE, ADMIS_DE_LA_FORMULE } from "./donnees.js";

  let { auContinuer } = $props();

  let etat = $state.raw(ajouterMolecule(paillasseVide(), "H2O"));
  let refusAtome = $state(false);
  let ajoutee = $state(false);

  let b = $derived(bilan(etat));
  let libres = $derived(orphelins(etat));
  let toutDefait = $derived(etat.liaisons.length === 0);
  let fini = $derived(ajoutee && libres.length === 0 && b.parFormule.H2 === 2 && b.parFormule.O2 === 1 && Object.keys(b.parFormule).length === 2);
  let unSeulOrphelin = $derived(!ajoutee && b.parFormule.H2 === 1 && libres.length === 1 && libres[0].element === "O");
  let intrus = $derived(morceaux(etat).filter((m) => m.atomes.length > 1 && m.formule !== "H2" && m.formule !== "O2" && m.formule !== "H2O"));

  function surDecrocher(id) { etat = decrocher(etat, id); }
  function surAccrocher(a, c) {
    const r = accrocher(etat, a, c);
    etat = r.etat;
    return r.refus;
  }
  function ajouterEau() { etat = ajouterMolecule(etat, "H2O"); ajoutee = true; refusAtome = false; }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if !ajoutee && !toutDefait && etat.liaisons.length === 2}
      Une molécule d'eau. Défais-la : maintiens le doigt sur une liaison (le petit anneau)
      jusqu'à ce qu'elle lâche. Glisse sur le fond pour tourner la paillasse.
    {:else if fini}
      Deux molécules de dihydrogène, une de dioxygène, et plus aucune boule seule.
    {:else if unSeulOrphelin}
      Un dihydrogène, H₂. Mais un oxygène reste seul, avec ses deux trous libres : il luit.
      Avec un seul oxygène, pas de dioxygène, O₂.
    {:else if ajoutee}
      Défais aussi la seconde molécule, puis forme deux H₂ et un O₂. Pour le dioxygène, il faut
      accrocher deux fois les mêmes oxygènes : chacun a deux trous.
    {:else}
      Forme les gaz des tubes avec les boules libres : touche une boule, puis une autre, pour
      les accrocher. Le tube 1 contient du dihydrogène, H₂ ; le tube 2, du dioxygène, O₂.
    {/if}
  </div>

  <Paillasse3D {etat} peutDecrocher={!fini} peutAccrocher={!fini}
               montrerOrphelins={toutDefait || unSeulOrphelin || ajoutee}
               auDecrocher={surDecrocher} auAccrocher={surAccrocher} />

  <div class="ecran-panneau">
    <p class="compte">
      Sur la paillasse :
      {#each Object.entries(b.parFormule) as [f, n] (f)}<span class="morceau">{n} {formuleEnTexte(f)}</span>{/each}
    </p>
    {#if intrus.length > 0}
      <p class="ecran-encadre detour">
        {formuleEnTexte(intrus[0].formule)} n'est pas un des gaz des tubes. Décroche-le et recommence :
        les tubes ne contiennent que du H₂ et du O₂.
      </p>
    {/if}
    {#if unSeulOrphelin}
      <p class="ecran-encadre">Comme la troisième bille de l'échauffement : un oxygène de trop, qu'on ne peut pas casser. Que faire ?</p>
      <div class="boutons">
        <button class="bouton-secondaire" onclick={() => { refusAtome = true; }}>Ajouter un atome d'oxygène</button>
        <button class="bouton-principal" onclick={ajouterEau}>Ajouter une molécule d'eau</button>
      </div>
      {#if refusAtome}
        <p class="ecran-encadre detour">Impossible : dans le verre d'eau, il n'y a pas d'atomes seuls, seulement des molécules d'eau entières. On ne peut ajouter qu'une molécule entière.</p>
      {/if}
    {/if}
    {#if fini}
      <p class="ecran-encadre">Il a fallu <strong>deux</strong> molécules d'eau. Deux dihydrogènes pour un dioxygène : comme les deux tubes, l'un deux fois plus rempli que l'autre, si deux fois plus de molécules prennent deux fois plus de place.</p>
      <Admis phrases={[...ADMIS_DE_LA_PAILLASSE, ...ADMIS_DE_LA_FORMULE]} />
      <button class="bouton-principal" onclick={() => auContinuer({ paillasse: etat })}>Compter</button>
    {/if}
  </div>
</div>

<style>
  .compte { margin: 0; text-align: center; font-size: 15px; }
  .morceau { display: inline-block; margin: 0 6px; font-weight: 700; }
  .boutons { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
