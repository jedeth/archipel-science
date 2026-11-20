<!--
  ÉPISODE C2 — SCÈNES 1 ET 2, « LE PARI » ET « REFAIRE L'EAU »
  ============================================================
  LIGNE-CHIMIE-EAU.md, C2 : « on fait entrer 2 molécules de dihydrogène dans la pile à
  combustible. Combien de molécules de dioxygène faut-il pour les accompagner ? » Puis : « il
  faut d'abord défaire les molécules de gaz (un effort), puis les atomes s'accrochent d'un
  coup. » Défaire coûte, refaire rend : l'effort sous le doigt, puis l'éclair.

  LES PHASES :
    1. « pari »    : 1, 2 ou 4 dioxygènes ?
    2. « paillasse » : 2 H₂ et 1 O₂ ; les défaire (la double résiste deux fois plus), puis
                     accrocher deux molécules d'eau ; aucune boule seule à la fin.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Admis from "../../composants/Admis.svelte";
  import Paillasse3D from "../../composants/Paillasse3D.svelte";
  import { paillasseVide, ajouterMolecules, ajouterMolecule, decrocher, accrocher, bilan, orphelins, morceaux, formuleEnTexte } from "../../lib/paillasse.js";
  import { REPONSES_DU_PARI, RELECTURE_DU_PARI, ADMIS_DE_LA_PAILLASSE } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("pari");
  let pari = $state(null);
  let etat = $state.raw(ajouterMolecule(ajouterMolecules(paillasseVide(), "H2", 2), "O2"));
  let accroches = $state(0);

  let b = $derived(bilan(etat));
  let toutDefait = $derived(etat.liaisons.length === 0);
  let fini = $derived(b.parFormule.H2O === 2 && Object.keys(b.parFormule).length === 1);
  let intrus = $derived(morceaux(etat).filter((m) => m.complet && m.formule !== "H2O" && m.formule !== "H2" && m.formule !== "O2"));

  function surDecrocher(id) { etat = decrocher(etat, id); }
  function surAccrocher(a, c) {
    const r = accrocher(etat, a, c);
    if (!r.refus) { accroches = accroches + 1; }
    etat = r.etat;
    return r.refus;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "pari"}
      On fait entrer 2 molécules de dihydrogène dans la pile. Combien de molécules de dioxygène
      faut-il pour les accompagner, sans qu'il reste rien ?
    {:else if fini}
      Deux molécules d'eau, et plus rien d'autre.
    {:else if !toutDefait && accroches === 0}
      D'abord, défais les molécules de gaz : maintiens le doigt sur chaque liaison. Celle du
      dioxygène est double : elle résiste deux fois plus longtemps. Défaire coûte.
    {:else}
      Maintenant, accroche les boules pour faire de l'eau : un oxygène et deux hydrogènes,
      deux fois. Touche une boule, puis une autre. Regarde ce qui se passe à chaque accrochage.
    {/if}
  </div>

  {#if phase === "pari"}
    <div class="ecran-panneau">
      <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} auChoisir={(r) => { pari = r; }} />
      {#if pari !== null}
        <button class="bouton-principal" onclick={() => { phase = "paillasse"; }}>Essayer sur la paillasse</button>
      {/if}
    </div>
  {:else}
    <Paillasse3D {etat} peutDecrocher={!fini} peutAccrocher={!fini} montrerOrphelins={toutDefait || accroches > 0}
                 auDecrocher={surDecrocher} auAccrocher={surAccrocher} />
    <div class="ecran-panneau">
      <p class="compte">
        Sur la paillasse :
        {#each Object.entries(b.parFormule) as [f, n] (f)}<span class="morceau">{n} {formuleEnTexte(f)}</span>{/each}
      </p>
      {#if intrus.length > 0}
        <p class="ecran-encadre detour">{formuleEnTexte(intrus[0].formule)} n'est pas de l'eau. Décroche-le, et recommence.</p>
      {/if}
      {#if accroches === 1}
        <p class="ecran-encadre">Un éclair : l'accrochage se fait d'un coup, sans effort. Refaire rend.</p>
      {/if}
      {#if fini}
        <p class="ecran-encadre">
          {RELECTURE_DU_PARI[pari.id]} Défaire t'a coûté un effort ; chaque accrochage a lâché un
          éclair : de l'énergie est rendue. Dans la pile, elle devient de l'électricité ; dans la
          flamme de Lavoisier, de la chaleur. Mais jamais plus qu'on n'en a dépensé pour défaire
          l'eau : au mieux autant, en vrai un peu moins, car une partie part toujours en chaleur.
        </p>
        <Admis phrases={ADMIS_DE_LA_PAILLASSE} />
        <button class="bouton-principal" onclick={auContinuer}>Combien d'eau ?</button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .compte { margin: 0; text-align: center; font-size: 15px; }
  .morceau { display: inline-block; margin: 0 6px; font-weight: 700; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
