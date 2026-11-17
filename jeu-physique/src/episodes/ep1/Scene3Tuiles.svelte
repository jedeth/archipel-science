<!--
  ÉPISODE 1 — SCÈNE 3, ÉTAPE « TUILES »
  =====================================
  Le joueur traduit une phrase en formule : « la force F du ressort vaut k fois son
  allongement x ». Il pose trois tuiles (F, k, x) dans trois cases :  [ ] = [ ] × [ ].

  POINT FRAGILE relevé par le cadrage : « l'assemblage des tuiles peut tourner au
  tâtonnement ». Pour l'éviter, la formule n'est pas à deviner : elle est la traduction
  d'une phrase affichée. Et quand l'assemblage ne convient pas, la scène le RELIT EN MOTS,
  pour que le joueur compare lui-même avec la phrase de départ.

  C'est Giac qui dit si la formule assemblée est la bonne : il accepte donc aussi
  F = x × k, puisque l'ordre d'une multiplication ne compte pas.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import { sontEgales } from "../../lib/giac.js";

  // auTerminer : la fonction à appeler quand la formule est écrite et que le joueur continue.
  let { auTerminer } = $props();

  // Les trois tuiles disponibles.
  const TUILES = ["F", "k", "x"];

  // Les trois cases, de gauche à droite. Chacune contient une lettre, ou null si elle est vide.
  let cases = $state([null, null, null]);

  // Où en est-on ?
  //   "attente"      il reste des cases vides ;
  //   "verification" Giac est en train de comparer ;
  //   "juste"        F = k × x ;
  //   "autre-ordre"  F = x × k, juste aussi ;
  //   "autre"        une autre formule : on la relit en mots.
  let etat = $state("attente");

  // Une tuile est-elle déjà posée dans une case ?
  function estPosee(lettre) {
    return cases.includes(lettre);
  }

  // Le joueur touche une tuile de la réserve : elle va dans la première case vide.
  async function poser(lettre) {
    if (estPosee(lettre) || etat === "verification") { return; }
    // indexOf(null) rend la position de la première case vide, ou -1 s'il n'y en a pas.
    const libre = cases.indexOf(null);
    if (libre === -1) { return; }
    cases[libre] = lettre;
    // Les trois cases sont pleines : on vérifie.
    if (!cases.includes(null)) {
      await verifier();
    }
  }

  // Le joueur touche une case pleine : la tuile retourne dans la réserve.
  function reprendre(numero) {
    if (etat === "juste" || etat === "autre-ordre" || etat === "verification") { return; }
    cases[numero] = null;
    etat = "attente";
  }

  // Giac compare la formule assemblée à la loi attendue.
  // On écrit chaque égalité « A = B » sous la forme « A − B », puis on demande si les deux
  // différences sont égales :  (case1) − (case2 × case3)  et  F − k × x.
  async function verifier() {
    etat = "verification";
    const assemblee = "(" + cases[0] + ")-((" + cases[1] + ")*(" + cases[2] + "))";
    const attendue = "(F)-((k)*(x))";
    let egales;
    try {
      egales = await sontEgales(assemblee, attendue);
    } catch (erreur) {
      // Giac n'a pas pu répondre : on laisse le joueur réessayer.
      etat = "attente";
      cases = [null, null, null];
      return;
    }
    if (!egales) {
      etat = "autre";
    } else if (cases[1] === "k") {
      etat = "juste";
    } else {
      etat = "autre-ordre";
    }
  }

  // La formule assemblée, relue en mots : « k vaut F fois x ».
  let enMots = $derived(cases[0] + " vaut " + cases[1] + " fois " + cases[2]);
</script>

<p class="ecran-consigne consigne">
  {#if etat === "juste"}
    C'est la loi du ressort : sa force vaut k fois son allongement.
  {:else if etat === "autre-ordre"}
    C'est juste : « {enMots} » dit la même chose que « F vaut k fois x », parce que l'ordre
    d'une multiplication ne compte pas. L'usage est d'écrire k en premier.
  {:else if etat === "autre"}
    Tu as écrit : « {enMots} ». La phrase de départ disait : « F vaut k fois x ». Touche
    une tuile posée pour la reprendre.
  {:else}
    Force double, allongement double : la force F du ressort est proportionnelle à son
    allongement x. Chaque ressort a un nombre à lui, noté k : sa force vaut k fois son
    allongement. Écris cette phrase avec les trois tuiles.
  {/if}
</p>

<!-- La ligne des cases :  [ ] = [ ] × [ ] -->
<div class="ligne">
  {#each cases as lettre, numero (numero)}
    <!-- Avant la deuxième case, le signe « = » ; avant la troisième, le signe « × ». -->
    {#if numero === 1}<span class="signe">=</span>{/if}
    {#if numero === 2}<span class="signe">×</span>{/if}
    <button class="case" class:pleine={lettre !== null}
            aria-label={lettre === null ? "case vide" : "reprendre la tuile " + lettre}
            onclick={() => reprendre(numero)}>
      {#if lettre !== null}<Formule latex={lettre} />{/if}
    </button>
  {/each}
</div>

<!-- La réserve de tuiles. Une tuile posée laisse un emplacement vide, pour que les autres
     ne changent pas de place. -->
<div class="reserve">
  {#each TUILES as lettre (lettre)}
    {#if estPosee(lettre)}
      <span class="emplacement"></span>
    {:else}
      <button class="tuile" aria-label={"tuile " + lettre} onclick={() => poser(lettre)}>
        <Formule latex={lettre} />
      </button>
    {/if}
  {/each}
</div>

<div class="ecran-panneau">
  {#if etat === "juste" || etat === "autre-ordre"}
    <div class="loi"><Formule latex={"F = k \\, x"} bloc /></div>
    <button class="bouton-principal" onclick={auTerminer}>Continuer</button>
  {/if}
</div>

<style>
  .consigne {
    min-height: 150px;        /* la hauteur de la plus longue consigne : l'écran ne saute pas */
  }

  .ligne {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
    margin: 18px 0;
  }

  .signe {
    font-size: 28px;
  }

  /* Une case et une tuile ont la même taille : un carré de 64, facile à toucher. */
  .case, .tuile, .emplacement {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 64px;
    height: 64px;
    border-radius: 12px;
    font-size: 30px;
  }

  .case {
    border: 2px dashed var(--trait);      /* une case vide : un contour en pointillés */
    background: transparent;
  }

  .case.pleine {
    border: 2px solid var(--action);
    background: var(--carte);
  }

  .reserve {
    display: flex;
    justify-content: center;
    gap: 14px;
    min-height: 64px;
  }

  .tuile {
    border: 2px solid var(--action);
    background: #e6eefb;
  }

  .loi {
    font-size: 30px;
  }
</style>
