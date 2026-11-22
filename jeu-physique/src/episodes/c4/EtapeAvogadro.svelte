<!--
  ÉPISODE C4 — ÉTAPE 3, AVOGADRO (VERCEIL, 1811)
  ==============================================
  L'hypothèse : un même volume de gaz contient toujours le même nombre de molécules (les
  chaises de l'échauffement). Avogadro rappelle les deux volumes de vapeur. Le joueur essaie
  les comptages, une hypothèse à la fois : comment vont l'hydrogène et l'oxygène (atomes seuls
  ou par paires) et quelle eau (HO ou H₂O). Calcul : les plus petits nombres de molécules qui
  tombent juste, donc les volumes prévus, face aux volumes mesurés (2, 1, 2).
  Relecture du 22/11 : ce qu'on admet (paires ou quatre ; l'hydrogène et l'oxygène faits de la
  même façon) est dit sur le parcours normal, pas seulement en « prouver » ; Avogadro
  enseignait alors à Verceil, dans le Piémont.
-->
<script>
  import Bandeau from "./Bandeau.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Admis from "../../composants/Admis.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Volumes from "./Volumes.svelte";
  import { equationEnLatex, formuleEnTexte } from "../../lib/paillasse.js";
  import { HYPOTHESES, HYPOTHESE_PAR_QUATRE, VOLUMES_OBSERVES, ajuster, colleAuxVolumes, ADMIS_D_AVOGADRO, ADMIS_DU_COMPTAGE } from "./donnees.js";
  import { AVOGADRO, VAPEUR } from "./histoire.js";

  let { auContinuer } = $props();

  const GAZ = [{ id: "seuls", texte: "En atomes seuls (H, O)" }, { id: "paires", texte: "Par paires (H₂, O₂)" }];
  const EAU = [{ id: "HO", texte: "L'eau est HO" }, { id: "H2O", texte: "L'eau est H₂O" }];
  let gaz = $state(null);
  let eau = $state(null);
  let essayees = $state.raw([]);
  let prouver = $state(false);

  let hypothese = $derived(gaz !== null && eau !== null ? HYPOTHESES.find((h) => h.id === gaz.id + "-" + eau.id) : null);
  let nombres = $derived(hypothese ? ajuster(hypothese) : null);
  let colle = $derived(hypothese ? colleAuxVolumes(hypothese) : false);
  let trouve = $derived(essayees.includes("paires-H2O"));
  const nq = ajuster(HYPOTHESE_PAR_QUATRE);

  // On note chaque comptage essayé, au moment où le joueur choisit (pas d'effet qui réécrit).
  function noter(g, e) {
    if (g !== null && e !== null) {
      const id = g.id + "-" + e.id;
      if (!essayees.includes(id)) { essayees = [...essayees, id]; }
    }
  }
  function equation(h, n) {
    return equationEnLatex([{ coef: n[0], formule: h.h }, { coef: n[1], formule: h.o }], [{ coef: n[2], formule: h.eau }]);
  }
</script>

<div class="ecran">
  <Bandeau numero={3} lieu="Verceil, Piémont" annee="1811" qui="Amedeo Avogadro, professeur de physique" />
  <div class="ecran-consigne">
    <p class="premier">{VAPEUR}</p>
    <p>{AVOGADRO.texte}</p>
  </div>

  <div class="choix">
    <p class="etiquette">L'hydrogène et l'oxygène vont…</p>
    <Choix reponses={GAZ} choisie={gaz} enColonne auChoisir={(r) => { gaz = r; noter(r, eau); }} />
    <Choix reponses={EAU} choisie={eau} auChoisir={(r) => { eau = r; noter(gaz, r); }} />
  </div>

  {#if hypothese}
    <Formule latex={equation(hypothese, nombres)} bloc />
    <Volumes colonnes={[{ titre: "hydrogène", n: nombres[0], formule: hypothese.h }, { titre: "oxygène", n: nombres[1], formule: hypothese.o }, { titre: "vapeur d'eau", n: nombres[2], formule: hypothese.eau }]} observes={VOLUMES_OBSERVES} />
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
        Avec l'hypothèse d'Avogadro, les volumes de Gay-Lussac s'expliquent, et c'est l'eau de
        Dalton qui ne colle plus. Mais il faut accepter une idée étrange : l'hydrogène et
        l'oxygène sont faits de paires d'atomes. Une « demi-molécule » d'oxygène dans chaque eau.
      </p>
      <Admis phrases={[...ADMIS_D_AVOGADRO, ...ADMIS_DU_COMPTAGE]} />
      {#if !prouver}
        <button class="bouton-secondaire" onclick={() => { prouver = true; }}>Prouver (facultatif) : et si les gaz allaient par quatre ?</button>
      {:else}
        <div class="ecran-encadre">
          <p>Des gaz par quatre (H₄, O₄), et une eau {formuleEnTexte(HYPOTHESE_PAR_QUATRE.eau)} :</p>
          <Formule latex={equation(HYPOTHESE_PAR_QUATRE, nq)} bloc />
          <p>Prévu : {nq.join(", ")}. Ça colle aussi ! Les volumes de l'eau seuls ne départagent pas les paires et les quatre.</p>
        </div>
      {/if}
      <button class="bouton-principal" onclick={auContinuer}>Un autre gaz : l'ammoniac</button>
    {/if}
  </div>
</div>

<style>
  .premier { margin: 0 0 6px 0; }
  .ecran-consigne p:last-child { margin: 0; }
  .choix { display: grid; gap: 8px; margin: 6px 0; }
  .etiquette { margin: 0; font-weight: 700; font-size: 14px; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
