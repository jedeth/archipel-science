<!--
  ÉPISODE C1 — ÉTAPE « BILAN » (à la place des « flèches »)
  =========================================================
  LIGNE-CHIMIE-EAU.md, section 4 : il n'y a pas de force à montrer ; l'étape devient le
  BILAN, un tableau des atomes avant et après, élément par élément. Chaque case se compte en
  la touchant : une valeur COMPTÉE (nouvelle origine, exacte).
-->
<script>
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Paillasse3D from "../../composants/Paillasse3D.svelte";
  import { paillasseVide, ajouterMolecules, ajouterMolecule, bilan } from "../../lib/paillasse.js";
  import { creerCompte } from "./donnees.js";

  let { auContinuer } = $props();

  const AVANT = ajouterMolecules(paillasseVide(), "H2O", 2);
  const APRES = ajouterMolecule(ajouterMolecules(paillasseVide(), "H2", 2), "O2");
  let vue = $state("avant");
  let comptes = $state.raw({});

  const CASES = [
    { cle: "H-avant", element: "H", quand: "avant", etat: AVANT },
    { cle: "O-avant", element: "O", quand: "avant", etat: AVANT },
    { cle: "H-apres", element: "H", quand: "apres", etat: APRES },
    { cle: "O-apres", element: "O", quand: "apres", etat: APRES }
  ];
  function compter(c) {
    vue = c.quand;
    const n = bilan(c.etat).parElement[c.element];
    comptes = { ...comptes, [c.cle]: creerCompte(c.element, n, c.quand === "avant" ? "avant la réaction" : "après la réaction") };
  }
  let tout = $derived(CASES.every((c) => comptes[c.cle]));
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Le bilan : compte les atomes de chaque sorte, avant (deux molécules d'eau) et après (deux
    dihydrogènes et un dioxygène). Touche chaque case.
  </div>

  <div class="onglets" role="tablist">
    <button class="bouton-secondaire" role="tab" aria-selected={vue === "avant"} onclick={() => { vue = "avant"; }}>Avant</button>
    <button class="bouton-secondaire" role="tab" aria-selected={vue === "apres"} onclick={() => { vue = "apres"; }}>Après</button>
  </div>
  {#key vue}
    <Paillasse3D etat={vue === "avant" ? AVANT : APRES} hauteur={190} />
  {/key}

  <table class="ecran-carnet bilan">
    <thead><tr><th>atomes</th><th>avant</th><th>après</th></tr></thead>
    <tbody>
      {#each ["H", "O"] as el (el)}
        <tr>
          <td>{el === "H" ? "hydrogène" : "oxygène"}</td>
          {#each CASES.filter((c) => c.element === el) as c (c.cle)}
            <td>
              {#if comptes[c.cle]}<ValeurAffichee valeur={comptes[c.cle]} avecSymbole={false} />
              {:else}<button class="bouton-secondaire petit" onclick={() => compter(c)}>compter</button>{/if}
            </td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>

  <div class="ecran-panneau">
    {#if tout}
      <p class="ecran-encadre">
        Autant d'atomes de chaque sorte avant et après : 4 hydrogènes, 2 oxygènes. Aucun atome
        n'a été créé, aucun n'a disparu : ils ont seulement changé de voisins. Une réaction
        chimique redistribue les atomes.
      </p>
      <button class="bouton-principal" onclick={auContinuer}>L'écrire</button>
    {/if}
  </div>
</div>

<style>
  .onglets { display: flex; gap: 6px; justify-content: center; margin: 4px 0; }
  .onglets [aria-selected="true"] { background: var(--action); color: #ffffff; }
  .bilan { margin: 8px auto; }
  .petit { min-height: 32px; padding: 2px 10px; font-size: 13px; }
</style>
