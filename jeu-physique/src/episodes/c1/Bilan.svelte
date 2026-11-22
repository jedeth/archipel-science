<!--
  ÉPISODE C1 — ÉTAPE « BILAN » (à la place des « flèches »)
  =========================================================
  LIGNE-CHIMIE-EAU.md, section 4 : il n'y a pas de force à montrer ; l'étape devient le
  BILAN, un tableau des atomes avant et après, élément par élément.
  Relecture du 20/11 : c'est le JOUEUR qui compte. Il regarde la paillasse (« avant » ou
  « après »), règle le nombre de chaque case ; quand il est juste, la case devient une valeur
  COMPTÉE (nouvelle origine, exacte). Sinon, l'écran dit seulement de recompter.
-->
<script>
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Paillasse3D from "../../composants/Paillasse3D.svelte";
  import Compteur from "../../composants/Compteur.svelte";
  import { paillasseVide, ajouterMolecules, ajouterMolecule, bilan } from "../../lib/paillasse.js";
  import { creerCompte } from "./donnees.js";

  let { auContinuer } = $props();

  const AVANT = ajouterMolecules(paillasseVide(), "H2O", 2);
  const APRES = ajouterMolecule(ajouterMolecules(paillasseVide(), "H2", 2), "O2");
  let vue = $state("avant");
  let saisies = $state({ "H-avant": 0, "O-avant": 0, "H-apres": 0, "O-apres": 0 });
  let comptes = $state.raw({});
  let recompter = $state("");

  const CASES = [
    { cle: "H-avant", element: "H", quand: "avant", etat: AVANT },
    { cle: "O-avant", element: "O", quand: "avant", etat: AVANT },
    { cle: "H-apres", element: "H", quand: "apres", etat: APRES },
    { cle: "O-apres", element: "O", quand: "apres", etat: APRES }
  ];
  function verifier(c) {
    const n = bilan(c.etat).parElement[c.element];
    if (saisies[c.cle] === n) {
      comptes = { ...comptes, [c.cle]: creerCompte(c.element, n, c.quand === "avant" ? "avant la réaction" : "après la réaction") };
      recompter = "";
    } else {
      vue = c.quand;
      recompter = "Ce n'est pas le compte : regarde la paillasse « " + (c.quand === "avant" ? "avant" : "après") + " », et compte les boules " + (c.element === "H" ? "blanches" : "rouges") + " une par une.";
    }
  }
  let tout = $derived(CASES.every((c) => comptes[c.cle]));
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Le bilan : compte les atomes de chaque sorte, avant (deux molécules d'eau) et après (deux
    dihydrogènes et un dioxygène). Choisis la paillasse à regarder, compte, puis règle chaque
    case et touche « c'est le compte ».
  </div>

  <div class="onglets" role="tablist">
    <button class="bouton-secondaire" role="tab" aria-selected={vue === "avant"} onclick={() => { vue = "avant"; }}>Avant</button>
    <button class="bouton-secondaire" role="tab" aria-selected={vue === "apres"} onclick={() => { vue = "apres"; }}>Après</button>
  </div>
  {#key vue}
    <Paillasse3D etat={vue === "avant" ? AVANT : APRES} hauteur={190} />
  {/key}

  <div class="cases">
    {#each CASES as c (c.cle)}
      <div class="case">
        <p class="titre-case">{c.element === "H" ? "hydrogène" : "oxygène"}, {c.quand === "avant" ? "avant" : "après"}</p>
        {#if comptes[c.cle]}
          <ValeurAffichee valeur={comptes[c.cle]} avecSymbole={false} />
        {:else}
          <Compteur nom={"atomes d'" + (c.element === "H" ? "hydrogène" : "oxygène") + " " + (c.quand === "avant" ? "avant" : "après")}
                    valeur={saisies[c.cle]} min={0} max={12} auChanger={(v) => { saisies[c.cle] = v; }} />
          <button class="bouton-secondaire petit" onclick={() => verifier(c)}>c'est le compte</button>
        {/if}
      </div>
    {/each}
  </div>
  {#if recompter !== ""}<p class="ecran-note" aria-live="polite">{recompter}</p>{/if}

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
  .cases { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 8px 0; }
  .case { display: grid; justify-items: center; gap: 4px; padding: 6px; border-radius: 10px; background: var(--carte); border: 1px solid var(--trait); }
  .titre-case { margin: 0; font-size: 13px; font-weight: 700; }
  .petit { min-height: 34px; padding: 2px 10px; font-size: 13px; }
</style>
