<!--
  ÉPISODE C4 — ÉTAPE 3, AVOGADRO (TURIN, 1811)
  ============================================
  L'hypothèse : un même volume de gaz contient toujours le même nombre de molécules (les
  chaises de l'échauffement). Le joueur essaie les comptages, une hypothèse à la fois (le
  tableau entier serait trop dense pour un téléphone) : comment vont les gaz (atomes seuls ou
  par paires) et quelle eau (HO ou H₂O). Calcul : les plus petits nombres de molécules qui
  tombent juste, donc les volumes prévus, face aux volumes mesurés (2, 1, 2).
  Niveau « prouver » : des gaz par quatre, avec une eau H₄O₂, colleraient aussi.
-->
<script>
  import Bandeau from "./Bandeau.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Admis from "../../composants/Admis.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Volumes from "./Volumes.svelte";
  import { equationEnLatex, formuleEnTexte } from "../../lib/paillasse.js";
  import { HYPOTHESES, HYPOTHESE_PAR_QUATRE, VOLUMES_OBSERVES, ajuster, colleAuxVolumes, ADMIS_D_AVOGADRO, ADMIS_DU_COMPTAGE } from "./donnees.js";
  import { AVOGADRO } from "./histoire.js";

  let { auContinuer } = $props();

  const GAZ = [{ id: "seuls", texte: "Les gaz sont faits d'atomes seuls (H, O)" }, { id: "paires", texte: "Les gaz vont par paires (H₂, O₂)" }];
  const EAU = [{ id: "HO", texte: "L'eau est HO" }, { id: "H2O", texte: "L'eau est H₂O" }];
  let gaz = $state(null);
  let eau = $state(null);
  let essayees = $state.raw([]);
  let prouver = $state(false);

  let hypothese = $derived(gaz !== null && eau !== null ? HYPOTHESES.find((h) => h.id === gaz.id + "-" + eau.id) : null);
  let nombres = $derived(hypothese ? ajuster(hypothese) : null);
  let colle = $derived(hypothese ? colleAuxVolumes(hypothese) : false);
  $effect(() => {
    if (hypothese && !essayees.includes(hypothese.id)) { essayees = [...essayees, hypothese.id]; }
  });
  let trouve = $derived(essayees.includes("paires-H2O"));
  const nq = ajuster(HYPOTHESE_PAR_QUATRE);

  function equation(h, n) {
    return equationEnLatex([{ coef: n[0], formule: h.h }, { coef: n[1], formule: h.o }], [{ coef: n[2], formule: h.eau }]);
  }
</script>

<div class="ecran">
  <Bandeau numero={3} lieu="Turin" annee="1811" qui="Amedeo Avogadro, physicien" />
  <div class="ecran-consigne">{AVOGADRO.texte}</div>

  <div class="choix">
    <Choix reponses={GAZ} choisie={gaz} enColonne auChoisir={(r) => { gaz = r; }} />
    <Choix reponses={EAU} choisie={eau} auChoisir={(r) => { eau = r; }} />
  </div>

  {#if hypothese}
    <Formule latex={equation(hypothese, nombres)} bloc />
    <Volumes colonnes={[{ titre: "hydrogène", n: nombres[0], formule: hypothese.h }, { titre: "oxygène", n: nombres[1], formule: hypothese.o }, { titre: "eau", n: nombres[2], formule: hypothese.eau }]} observes={VOLUMES_OBSERVES} />
    <p class="ecran-encadre" class:detour={!colle} aria-live="polite">
      {#if colle}
        Prévu : 2, 1, 2. Mesuré : 2, 1, 2. Ça colle ! Des gaz par paires, et une eau H₂O.
      {:else}
        Prévu : {nombres.join(", ")}. Mesuré : 2, 1, 2. Ça ne colle pas : essaie un autre comptage.
      {/if}
    </p>
  {:else}
    <p class="ecran-note">Choisis comment vont les gaz, et quelle eau : le comptage se fait tout seul.</p>
  {/if}

  <div class="ecran-panneau">
    <p class="ecran-note">Comptages essayés : {essayees.length} sur 4.</p>
    {#if trouve}
      <p class="ecran-encadre">
        Avec l'hypothèse d'Avogadro, les volumes de Gay-Lussac étaient justes, et c'est l'eau de
        Dalton qui était fausse. Mais il fallait accepter une idée étrange : le dihydrogène et le
        dioxygène sont faits de paires d'atomes. Une demi-molécule de dioxygène dans chaque eau.
      </p>
      <Admis phrases={ADMIS_D_AVOGADRO} />
      {#if !prouver}
        <button class="bouton-secondaire" onclick={() => { prouver = true; }}>Prouver (facultatif) : et si les gaz allaient par quatre ?</button>
      {:else}
        <div class="ecran-encadre">
          <p>Des gaz par quatre (H₄, O₄), et une eau {formuleEnTexte(HYPOTHESE_PAR_QUATRE.eau)} :</p>
          <Formule latex={equation(HYPOTHESE_PAR_QUATRE, nq)} bloc />
          <p>Prévu : {nq.join(", ")}. Ça colle aussi ! Le comptage écarte HO, mais ne départage pas les paires et les quatre.</p>
          <Admis phrases={ADMIS_DU_COMPTAGE} />
        </div>
      {/if}
      <button class="bouton-principal" onclick={auContinuer}>Karlsruhe, cinquante ans plus tard</button>
    {/if}
  </div>
</div>

<style>
  .choix { display: grid; gap: 8px; margin: 6px 0; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
