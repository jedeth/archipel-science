<!--
  ÉPISODE C3 — SCÈNE 2, « BRÛLER UN MÉTHANE SUR LA PAILLASSE »
  ============================================================
  LIGNE-CHIMIE-EAU.md, C3 : « le joueur défait un méthane et un dioxygène. Il lui manque de
  l'oxygène : il ajoute une seconde molécule. » But : un dioxyde de carbone, O=C=O, et deux
  molécules d'eau, et plus aucun trou libre.

  LES PHASES (déduites de l'état de la paillasse) :
    1. défaire le méthane (quatre liaisons) et le dioxygène (une double) ;
    2. compter ce qu'il faudrait : un CO₂ (2 oxygènes) et deux H₂O (2 oxygènes) : 4 oxygènes,
       on n'en a que 2 ; ajouter une MOLÉCULE de dioxygène (l'atome seul est refusé) ;
    3. accrocher : chaque oxygène du CO₂ prend deux trous du carbone ;
    4. fini : 1 CO₂ + 2 H₂O.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Paillasse3D from "../../composants/Paillasse3D.svelte";
  import { paillasseVide, ajouterMolecule, decrocher, accrocher, bilan, morceaux, formuleEnTexte } from "../../lib/paillasse.js";
  import { sceneBruleFinie } from "./donnees.js";

  let { auContinuer } = $props();

  let etat = $state.raw(ajouterMolecule(ajouterMolecule(paillasseVide(), "CH4"), "O2"));
  let ajoute = $state(false);
  let refusAtome = $state(false);
  let unDefait = $state(false);       // au moins une liaison de départ décrochée

  let b = $derived(bilan(etat));
  let nO = $derived(b.parElement.O);
  // Fini seulement sans aucun trou libre : un « CO₂ » aux liaisons simples n'est pas fini
  // (relecture du 22/11 : la formule seule ne suffit pas, il faut les liaisons doubles).
  let fini = $derived(sceneBruleFinie(etat));
  let coSimple = $derived(morceaux(etat).some((m) => m.formule === "CO2" && !m.complet));
  let manque = $derived(!ajoute && unDefait && nO < 4);
  let intrus = $derived(morceaux(etat).filter((m) => m.complet && !["CH4", "O2", "CO2", "H2O", "H2"].includes(m.formule)));

  function surDecrocher(id) { etat = decrocher(etat, id); unDefait = true; }
  function surAccrocher(a, c) { const r = accrocher(etat, a, c); etat = r.etat; return r.refus; }
  function ajouterDioxygene() { etat = ajouterMolecule(etat, "O2"); ajoute = true; refusAtome = false; }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if fini}
      Un dioxyde de carbone et deux molécules d'eau : plus aucune boule seule.
    {:else if !unDefait}
      Sur la paillasse, un méthane (le carbone noir et ses quatre hydrogènes) et un dioxygène.
      La flamme les défait : maintiens le doigt sur chaque liaison. Tourne la paillasse pour
      voir la pyramide du méthane.
    {:else}
      Fabrique ce que donne la flamme : de l'eau, H₂O, et du dioxyde de carbone, CO₂ (un
      carbone, deux oxygènes, chacun accroché par deux liaisons). Touche une boule, puis une autre.
    {/if}
  </div>

  <Paillasse3D {etat} peutDecrocher={!fini} peutAccrocher={!fini && unDefait} montrerOrphelins={unDefait}
               auDecrocher={surDecrocher} auAccrocher={surAccrocher} />

  <div class="ecran-panneau">
    <p class="compte">
      Sur la paillasse :
      {#each Object.entries(b.parFormule) as [f, n] (f)}<span class="morceau">{n} {formuleEnTexte(f)}</span>{/each}
    </p>
    {#if intrus.length > 0}
      <p class="ecran-encadre detour">{formuleEnTexte(intrus[0].formule)} n'est ni de l'eau ni du dioxyde de carbone. Décroche-le, et recommence.</p>
    {/if}
    {#if manque}
      <p class="ecran-encadre">
        Compte avant d'accrocher : un CO₂ demande 2 oxygènes, deux H₂O en demandent 2 autres. Il
        en faut 4 ; tu n'en as que {nO}. Que faire ?
      </p>
      <div class="boutons">
        <button class="bouton-secondaire" onclick={() => { refusAtome = true; }}>Ajouter deux atomes d'oxygène</button>
        <button class="bouton-principal" onclick={ajouterDioxygene}>Ajouter une molécule de dioxygène</button>
      </div>
      {#if refusAtome}
        <p class="ecran-encadre detour">Impossible : l'air n'apporte pas d'atomes seuls, seulement des molécules de dioxygène entières.</p>
      {/if}
    {/if}
    {#if coSimple}
      <p class="ecran-encadre">Le carbone et ses oxygènes ont encore des trous libres : ils luisent. Chaque oxygène doit être accroché deux fois au carbone.</p>
    {/if}
    {#if ajoute && !fini}
      <p class="ecran-note">Défais aussi le nouveau dioxygène, puis accroche. Le carbone a quatre trous : chaque oxygène en prend deux.</p>
    {/if}
    {#if fini}
      <p class="ecran-encadre">
        Il a fallu <strong>deux</strong> dioxygènes pour un méthane. Les quatre hydrogènes du
        méthane sont devenus deux molécules d'eau : la buée. Le carbone est parti en dioxyde de
        carbone, un gaz qu'on ne voit pas.
      </p>
      <Admis phrases={["Ce sont les couleurs de la boîte : le carbone noir, l'oxygène rouge, l'hydrogène blanc."]} />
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
