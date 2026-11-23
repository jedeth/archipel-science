<!--
  STATION B3 — ÉTAPE 7 : « ÉPREUVE »
  ==================================
  Deux défis, où la formule sert à PRÉVOIR avant de calculer.

    Défi 1 — une autre huile (0,316 kg/s). Où sera la bosse, et de quelle hauteur ?
             Le tableur est ensuite refait à la cadence prévue : son point tombe, ou non,
             sur la prévision.
    Défi 2 — quel frottement faut-il pour que la masse ne bouge jamais plus que le support ?
             La courbe du frottement choisi est tracée avec la ligne du support : elle la
             dépasse, ou non.

  Une mauvaise prévision n'est pas refusée : on la voit sur le graphique.

  Scénario : PARCOURS-ANALYTIQUE-FIL-NUMERIQUE.md, section 5, étape 7.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import NuageDePoints from "../../composants/NuageDePoints.svelte";
  import Page from "../a1/Page.svelte";
  import { ecrire } from "../analytique/outils.js";
  import {
    FROTTEMENT_DU_DEFI, DEFI_DE_LA_BOSSE, BILAN_DE_LA_BOSSE, DEFI_DU_FROTTEMENT, BILAN_DU_FROTTEMENT,
    amplitudeParLeTableur, courbeDeLaFormule, courbeDeLaMasseLourde, CADRE_DE_LA_COURBE, TEXTES_DU_GRAPHIQUE
  } from "./donnees.js";

  let {
    page,                     // la page de calcul de la station
    auContinuer = () => {}    // appelée quand les deux défis sont faits
  } = $props();

  // Le défi en cours : 1 ou 2. Si la ligne du premier est déjà sur la page, on est au second.
  // svelte-ignore state_referenced_locally
  let defi = $state(page.lignes.some((ligne) => ligne.cle === "defi-bosse") ? 2 : 1);
  let prevision = $state(null);       // la réponse choisie pour le défi en cours

  // ---- Défi 1 ------------------------------------------------------------------------
  // Ce que donne le tableur, refait par l'application à la cadence prévue, avec la nouvelle huile.
  let pointDuTableur = $derived(
    defi === 1 && prevision !== null
      ? { x: prevision.cadence, y: amplitudeParLeTableur(prevision.cadence, FROTTEMENT_DU_DEFI) }
      : null
  );
  const COURBE_DU_DEFI = courbeDeLaFormule(FROTTEMENT_DU_DEFI);

  function prevoirLaBosse(reponse) {
    prevision = reponse;
    page.ajouter({
      cle: "defi-bosse", origine: "toi",
      texte: "Huile à 0,316 kg/s. Ta prévision : " + reponse.texte.toLowerCase() + ". La bosse est à 5,92 rad/s, haute de 2,1 cm.",
    });
  }

  let seriesDuDefi1 = $derived([
    { nom: TEXTES_DU_GRAPHIQUE.formule, couleur: "action", ligne: true, points: COURBE_DU_DEFI },
    { nom: TEXTES_DU_GRAPHIQUE.application, couleur: "calculee", points: pointDuTableur === null ? [] : [pointDuTableur] },
    { nom: TEXTES_DU_GRAPHIQUE.prevision, couleur: "lue", creux: true, rayon: 6,
      points: prevision === null ? [] : [{ x: prevision.cadence, y: prevision.hauteur }] },
  ]);

  // ---- Défi 2 ------------------------------------------------------------------------
  // Un cadre resserré autour de la ligne du support (1 cm), pour voir si la courbe la dépasse.
  const CADRE_DU_DEFI_2 = { xMin: 0, xMax: 12, yMin: 0, yMax: 1.7 };

  function prevoirLeFrottement(reponse) {
    prevision = reponse;
    page.ajouter({
      cle: "defi-frottement", origine: "toi",
      texte: "Masse de 400 g, pour ne jamais dépasser le support. Ta prévision : " + reponse.texte + ". Il faut 1,79 kg/s.",
    });
  }

  let seriesDuDefi2 = $derived([
    { nom: TEXTES_DU_GRAPHIQUE.ligneDuSupport, couleur: "lue", ligne: true, points: [{ x: 0, y: 1 }, { x: 12, y: 1 }] },
    { nom: TEXTES_DU_GRAPHIQUE.formule, couleur: "action", ligne: true,
      points: prevision === null ? [] : courbeDeLaMasseLourde(prevision.frottement) },
  ]);

  function defiSuivant() {
    prevision = null;
    defi = 2;
    window.scrollTo(0, 0);
  }
</script>

<div class="ecran">
  {#if defi === 1}
    <div class="ecran-consigne">
      <strong>Défi 1.</strong> {DEFI_DE_LA_BOSSE.demande}
    </div>
    <div class="ecran-panneau">
      <Choix reponses={DEFI_DE_LA_BOSSE.reponses} choisie={prevision} bloque={prevision !== null} enColonne auChoisir={prevoirLaBosse} />
      {#if prevision !== null}
        <NuageDePoints titreX={TEXTES_DU_GRAPHIQUE.cadence} titreY={TEXTES_DU_GRAPHIQUE.amplitude}
                       bornes={CADRE_DE_LA_COURBE} hauteur={190} series={seriesDuDefi1}
                       description={TEXTES_DU_GRAPHIQUE.descriptionCourbe} />
        <p class="ecran-note" aria-live="polite">
          L'anneau est ta prévision. Le rond plein est le tableur, refait à {ecrire(prevision.cadence, 2)} rad/s
          avec la nouvelle huile : {ecrire(pointDuTableur.y, 2)} cm.
        </p>
        <p class="ecran-encadre" aria-live="polite">{BILAN_DE_LA_BOSSE[prevision.id]}</p>
        <button class="bouton-principal" onclick={defiSuivant}>Défi suivant</button>
      {/if}
      <Page lignes={page.lignes} />
    </div>

  {:else}
    <div class="ecran-consigne">
      <strong>Défi 2.</strong> {DEFI_DU_FROTTEMENT.demande}
    </div>
    <div class="ecran-panneau">
      <Choix reponses={DEFI_DU_FROTTEMENT.reponses} choisie={prevision} bloque={prevision !== null} enColonne auChoisir={prevoirLeFrottement} />
      {#if prevision !== null}
        <NuageDePoints titreX={TEXTES_DU_GRAPHIQUE.cadence} titreY={TEXTES_DU_GRAPHIQUE.amplitude}
                       bornes={CADRE_DU_DEFI_2} hauteur={190} series={seriesDuDefi2}
                       description={TEXTES_DU_GRAPHIQUE.descriptionCourbe} />
        <p class="ecran-encadre" aria-live="polite">{BILAN_DU_FROTTEMENT[prevision.id]}</p>
        <button class="bouton-principal" onclick={auContinuer}>Voir la trouvaille</button>
      {/if}
      <Page lignes={page.lignes} />
    </div>
  {/if}
</div>
