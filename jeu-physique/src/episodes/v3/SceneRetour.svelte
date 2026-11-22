<!--
  ÉPISODE V3 — ÉTAPE 6 : « RETOUR »
  =================================
  La porte fermée de l'épisode V2 : « Que fait la secousse quand elle arrive au bout ? »

  On reprend la file de V2, cette fois avec son bout : la dernière masse est fixée à un mur.
  Le joueur parie, puis le poussoir envoie une bosse. Elle revient, À L'ENVERS.

  POURQUOI CETTE ÉTAPE. Une corde est fixée à ses deux bouts : une secousse y fait donc des
  allers-retours sans fin. C'est ce va-et-vient qui donnera, à l'étape de la formule, la
  cadence de la corde pincée : un aller-retour de 2 m, à la vitesse de la secousse.

  Le calcul est celui de V2 (src/lib/file.js) : rien n'a été ajouté pour le mur. Dans ce
  calcul, la dernière masse ne bouge jamais ; il suffisait de la montrer.
-->
<script>
  import { onDestroy } from "svelte";
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import File from "../v2/File.svelte";
  import { creerSimulation } from "../v2/simulation.svelte.js";
  // La file est celle de l'épisode V2 : mêmes ressorts, mêmes masses.
  import { RAIDEUR, MASSE } from "../v2/donnees.js";
  import {
    MASSES_JUSQU_AU_MUR, HAUTEUR_DE_LA_BOSSE, DUREE_DU_GESTE, DUREE_JUSQU_AU_RETOUR,
    REPONSES_DU_PARI_DU_MUR, RAPPEL_DU_PARI_DU_MUR, ADMIS_DU_MUR
  } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  // Toutes les masses sont visibles : la dernière est celle du mur.
  const simulation = creerSimulation(MASSES_JUSQU_AU_MUR, MASSES_JUSQU_AU_MUR);
  onDestroy(() => simulation.arreter());

  let pari = $state(null);              // le pari du joueur, ou null
  let vu = $state(false);               // la bosse est-elle revenue au moins une fois ?

  function pousser() {
    simulation.pousser({
      raideur: RAIDEUR, masse: MASSE, dureeDuGeste: DUREE_DU_GESTE, hauteur: HAUTEUR_DE_LA_BOSSE,
      // On arrête quand la bosse retournée est presque revenue au départ.
      jusqua: DUREE_JUSQU_AU_RETOUR,
      auBout: () => { vu = true; }
    });
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Voici de nouveau la file de l'épisode V2. Cette fois, tu vois son bout : la dernière
    masse est fixée à un mur. Le poussoir va envoyer une bosse vers le mur.
    <strong>Parie d'abord : que fera la bosse en arrivant au mur ?</strong>
  </div>

  <File positions={simulation.vue.positions} mur
        description="Une file de masses et de ressorts, dont la dernière masse est fixée à un mur." />

  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DU_PARI_DU_MUR} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <button class="bouton-principal" onclick={pousser} disabled={simulation.vue.enMarche}>{vu ? "Pousser encore" : "Pousser"}</button>
    {/if}
    {#if vu}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">
        {RAPPEL_DU_PARI_DU_MUR[pari.id]} Le mur ne cède pas : quand la bosse le tire vers
        le haut, il tire la file vers le bas, aussi fort. C'est lui qui renvoie la bosse,
        retournée.
      </p>
      <p class="ecran-encadre">
        Une corde est fixée à ses deux bouts. Une secousse y fait donc des allers-retours
        sans fin : un bout, l'autre bout, et de nouveau le premier. Garde cette image pour
        la suite.
      </p>
      <Admis phrases={ADMIS_DU_MUR} />
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {/if}
  </div>
</div>
