<!--
  COMPOSANT « BILAN DES ATOMES » (ligne de l'eau)
  ===============================================
  LIGNE-CHIMIE-EAU.md, section 4 : dans les épisodes de chimie, l'étape « flèches » devient le
  BILAN, un tableau des atomes avant et après, élément par élément. C'est le JOUEUR qui compte
  (relecture du 20/11) : il regarde la paillasse « avant » ou « après », règle le nombre de
  chaque case et le fait vérifier ; juste, la case devient une valeur COMPTÉE (exacte).
  Partagé par C1 (hydrogène, oxygène) et C3 (carbone en plus).
-->
<script>
  import ValeurAffichee from "./ValeurAffichee.svelte";
  import Paillasse3D from "./Paillasse3D.svelte";
  import Compteur from "./Compteur.svelte";
  import { ELEMENTS, bilan } from "../lib/paillasse.js";
  import { creerValeurComptee } from "../lib/valeurs.js";

  let {
    avant,                 // l'état de la paillasse avant la réaction
    apres,                 // et après
    elements,              // les éléments à compter, par exemple ["H", "O"]
    max = 12,
    auFini = () => {}      // appelée quand toutes les cases sont justes
  } = $props();

  const COULEURS = { H: "blanches", O: "rouges", C: "noires" };
  // svelte-ignore state_referenced_locally
  const CASES = elements.flatMap((el) => [
    { cle: el + "-avant", element: el, quand: "avant" },
    { cle: el + "-apres", element: el, quand: "apres" }
  ]);
  let vue = $state("avant");
  // svelte-ignore state_referenced_locally
  let saisies = $state(Object.fromEntries(CASES.map((c) => [c.cle, 0])));
  let comptes = $state.raw({});
  let recompter = $state("");
  let annonce = false;

  // « atomes d'hydrogène », « atomes d'oxygène », « atomes de carbone » : on élide devant une voyelle ou un h.
  function nomDe(c) {
    const nom = ELEMENTS[c.element].nom;
    return "atomes " + (/^[aeiouhéè]/.test(nom) ? "d'" : "de ") + nom + " " + (c.quand === "avant" ? "avant" : "après");
  }
  function verifier(c) {
    const n = bilan(c.quand === "avant" ? avant : apres).parElement[c.element];
    if (saisies[c.cle] === n) {
      comptes = {
        ...comptes,
        [c.cle]: creerValeurComptee({
          symbole: "N_{" + c.element + "}", nom: nomDe(c), nombre: n, unite: "atomes", decimales: 0,
          detail: "Comptés un par un sur la paillasse : un nombre exact, sans incertitude."
        })
      };
      recompter = "";
      if (!annonce && CASES.every((x) => comptes[x.cle])) { annonce = true; auFini(); }
    } else {
      vue = c.quand;
      recompter = "Ce n'est pas le compte : regarde la paillasse « " + (c.quand === "avant" ? "avant" : "après") + " », et compte les boules " + COULEURS[c.element] + " une par une.";
    }
  }
</script>

<div class="onglets" role="tablist">
  <button class="bouton-secondaire" role="tab" aria-selected={vue === "avant"} onclick={() => { vue = "avant"; }}>Avant</button>
  <button class="bouton-secondaire" role="tab" aria-selected={vue === "apres"} onclick={() => { vue = "apres"; }}>Après</button>
</div>
{#key vue}
  <Paillasse3D etat={vue === "avant" ? avant : apres} hauteur={190} />
{/key}

<div class="cases">
  {#each CASES as c (c.cle)}
    <div class="case">
      <p class="titre-case">{ELEMENTS[c.element].nom}, {c.quand === "avant" ? "avant" : "après"}</p>
      {#if comptes[c.cle]}
        <ValeurAffichee valeur={comptes[c.cle]} avecSymbole={false} />
      {:else}
        <Compteur nom={nomDe(c)} valeur={saisies[c.cle]} min={0} max={max} auChanger={(v) => { saisies[c.cle] = v; }} />
        <button class="bouton-secondaire petit" onclick={() => verifier(c)}>c'est le compte</button>
      {/if}
    </div>
  {/each}
</div>
{#if recompter !== ""}<p class="ecran-note" aria-live="polite">{recompter}</p>{/if}

<style>
  .onglets { display: flex; gap: 6px; justify-content: center; margin: 4px 0; }
  .onglets [aria-selected="true"] { background: var(--action); color: #ffffff; }
  .cases { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 8px 0; }
  .case { display: grid; justify-items: center; gap: 4px; padding: 6px; border-radius: 10px; background: var(--carte); border: 1px solid var(--trait); }
  .titre-case { margin: 0; font-size: 13px; font-weight: 700; }
  .petit { min-height: 34px; padding: 2px 10px; font-size: 13px; }
</style>
