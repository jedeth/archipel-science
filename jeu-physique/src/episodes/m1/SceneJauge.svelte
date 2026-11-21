<!--
  ÉPISODE M1 — MANIPULATION, PHASES « LA JAUGE » (5.2) ET « OUVRIR L'ANGLE » (5.3)
  ==============================================================================
  LIGNE-MESURE.md, 3.4 :
    5.2 — une jauge compare « deux petits carrés » et « grand carré » : 9 + 16 = 25. Le
          pari est rappelé, sans commentaire.
    5.3 — « Pousse le sommet de l'angle droit. Les deux côtés gardent leur longueur, 3 et 4.
          Regarde la jauge. » L'angle varie de 60° à 120°. À 80°, le grand carré vaut 20,8
          carreaux ; à 90°, 25 ; à 100°, 29,2. Ces valeurs sont CALCULÉES PAR L'APPLICATION,
          et c'est annoncé : « je compte pour toi, les carreaux ne sont plus entiers ».
          C'est la phase la plus importante : l'égalité ne tient qu'à un seul angle.

  La jauge est faite de deux barres couchées (le scénario parle de deux colonnes) : sur un
  téléphone, elles laissent plus de place au dessin. À VALIDER par Jérôme.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import TroisCarres from "./TroisCarres.svelte";
  import { formaterNombre } from "../../lib/valeurs.js";
  import {
    ANGLE_MIN, ANGLE_MAX, RAPPEL_DU_PARI, ADMIS_DE_LA_JAUGE,
    creerPetitCarre, creerSomme, creerAngle, creerCotes, creerGrandCarreSousAngle
  } from "./donnees.js";

  // carnet : ce que l'épisode a noté jusqu'ici (le pari, le grand carré compté à 90°).
  // auContinuer : appelée à la fin de la scène.
  let { carnet, auContinuer } = $props();

  // ---- Les valeurs fixes de la scène ---------------------------------------------------------
  const carreA = creerPetitCarre("a");
  const carreB = creerPetitCarre("b");
  const somme = creerSomme(carreA, carreB);
  const cotes = creerCotes();

  // ---- Où en est le joueur -------------------------------------------------------------------
  // "jauge" : on compare à 90° ;  "angle" : le joueur pousse le sommet.
  let phase = $state("jauge");
  let angle = $state(90);
  let vuFerme = $state(false);      // le joueur a-t-il fermé l'angle jusqu'à 80° ou moins ?
  let vuOuvert = $state(false);     // l'a-t-il ouvert jusqu'à 100° ou plus ?
  let conclusion = $state(null);    // sa réponse à la question finale

  // Le grand carré pour l'angle en cours. À 90°, c'est la valeur du carnet, comptée par
  // le joueur ; ailleurs, une valeur calculée par l'application.
  let grandCarre = $derived(
    angle === 90 ? carnet.grandCarre : creerGrandCarreSousAngle(creerAngle(angle), cotes)
  );

  // Ce qu'on écrit dans le grand carré du dessin : « 25 » ou « 20,8 ».
  let etiquette = $derived(formaterNombre(grandCarre.nombre, grandCarre.decimales));

  // La longueur des barres, en pour cent de la place disponible. 40 carreaux remplissent
  // toute la largeur : à 120°, le grand carré en vaut 37.
  const PLEIN = 40;
  let longueurSomme = $derived((somme.nombre / PLEIN) * 100);
  let longueurGrand = $derived((grandCarre.nombre / PLEIN) * 100);

  // Le joueur change l'angle, avec le doigt ou avec les boutons.
  function tourner(nouvel) {
    angle = Math.min(ANGLE_MAX, Math.max(ANGLE_MIN, nouvel));
    if (angle <= 80) { vuFerme = true; }
    if (angle >= 100) { vuOuvert = true; }
  }

  // ---- La question finale --------------------------------------------------------------------
  const REPONSES = [
    { id: "tous", texte: "Pour tous les angles", commentaire: "Ouvre l'angle à 100° : le grand carré vaut 29,2 carreaux, les deux petits toujours 25. Les barres ne sont plus égales." },
    { id: "droit", texte: "Seulement pour l'angle droit", commentaire: "Oui. Angle plus fermé : grand carré plus petit. Angle plus ouvert : grand carré plus grand. L'égalité ne tient qu'à 90°." },
    { id: "aucun", texte: "Pour aucun angle", commentaire: "Reviens à 90° : 25 d'un côté, 25 de l'autre. Il y a bien un angle où les barres sont égales." }
  ];
  let trouve = $derived(conclusion !== null && conclusion.id === "droit");
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "jauge"}
      Deux barres : les deux petits carrés réunis, et le grand carré.
      <strong>Elles ont la même longueur. Était-ce ton pari ?</strong>
    {:else}
      <strong>Pousse le point rouge.</strong> Les deux côtés gardent leur longueur, 3 et 4
      carreaux ; seul l'angle change. Regarde les barres.
    {/if}
  </div>

  <TroisCarres {angle} etiquetteC={etiquette} saisissable={phase === "angle"} auTourner={tourner} />

  <!-- La jauge : deux barres couchées, l'une sous l'autre. -->
  <div class="jauge" aria-live="polite">
    <div class="ligne">
      <span class="nom">Les deux petits</span>
      <!-- style="width: …%" : la longueur de la barre suit le nombre de carreaux. -->
      <span class="glissiere"><span class="barre petits" style="width: {longueurSomme}%;"></span></span>
      <ValeurAffichee valeur={somme} avecSymbole={false} />
    </div>
    <div class="ligne">
      <span class="nom">Le grand</span>
      <span class="glissiere"><span class="barre grand" style="width: {longueurGrand}%;"></span></span>
      <ValeurAffichee valeur={grandCarre} avecSymbole={false} />
    </div>
  </div>

  <div class="ecran-panneau">
    {#if phase === "jauge"}
      <p class="ecran-encadre">
        9 + 16 = 25, et le grand carré contient 25 carreaux.
        {RAPPEL_DU_PARI[carnet.pari.id]}
      </p>
      <button class="bouton-principal" onclick={() => { phase = "angle"; }}>Et si l'angle change ?</button>
    {:else}
      <!-- Deux boutons, pour qui préfère ne pas glisser le doigt : 5° à chaque toucher. -->
      <div class="pas-a-pas">
        <button class="bouton-secondaire" disabled={angle <= ANGLE_MIN} onclick={() => tourner(angle - 5)}>Fermer de 5°</button>
        <button class="bouton-secondaire" disabled={angle >= ANGLE_MAX} onclick={() => tourner(angle + 5)}>Ouvrir de 5°</button>
      </div>
      {#if angle !== 90}
        <p class="ecran-note">Je compte pour toi : les carreaux du grand carré ne sont plus entiers.</p>
      {/if}

      {#if vuFerme && vuOuvert}
        <p class="question">Pour quel angle les deux barres ont-elles la même longueur ?</p>
        <Choix reponses={REPONSES} choisie={conclusion} bloque={trouve} enColonne auChoisir={(reponse) => { conclusion = reponse; }} />
        {#if conclusion !== null}
          <p class="ecran-encadre" class:detour={!trouve} aria-live="polite">{conclusion.commentaire}</p>
        {/if}
        {#if trouve}
          <Admis phrases={ADMIS_DE_LA_JAUGE} />
          <button class="bouton-principal" onclick={() => auContinuer()}>Continuer</button>
        {/if}
      {:else}
        <p class="ecran-note">Ferme l'angle jusqu'à 80°, puis ouvre-le jusqu'à 100°.</p>
      {/if}
    {/if}
  </div>
</div>

<style>
  .jauge { margin: 6px 2px 0 2px; }
  /* Une ligne de la jauge : le nom, la barre qui prend la place libre, le nombre. */
  .ligne { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
  .nom { flex: none; width: 94px; font-size: 13px; font-weight: 600; }
  .glissiere { flex: 1; height: 16px; border-radius: 8px; background: #e9e5da; overflow: hidden; }
  .barre { display: block; height: 100%; border-radius: 8px; }
  .barre.petits { background: linear-gradient(90deg, #0b6e4f 0%, #0b6e4f 36%, #1565a8 36%, #1565a8 100%); }
  .barre.grand { background: #e65100; }

  .pas-a-pas { display: flex; gap: 10px; }
  .question { margin: 6px 0 0 0; font-weight: 700; text-align: center; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
