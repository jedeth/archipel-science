<!--
  ÉPISODE V1 — ÉTAPE 2 : « DISPOSITIF »
  =====================================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 3, étape 2 : « deux masses de 100 g sur la table sans
  frottement de l'épisode 5, chacune tenue à un mur par un ressort de 4 N/m ; un petit
  ressort de 0,5 N/m les relie. Ce qu'on néglige : les frottements. »

  Le joueur découvre le montage en deux temps :
    1. SANS le petit ressort : il lâche une masse, elle oscille seule, l'autre ne bouge pas.
       C'est l'oscillateur des épisodes précédents, en double.
    2. Il accroche le petit ressort. Les trois valeurs du montage s'affichent.
  Ce qui se passe une fois le petit ressort accroché n'est pas montré ici : c'est le pari.

  PRÉCAUTION : la consigne ne change pas pendant que le doigt tire une masse.
-->
<script>
  import { onDestroy } from "svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import DeuxMasses from "./DeuxMasses.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import {
    MONTAGE_SANS_LIEN, DUREE_DU_DISPOSITIF, ADMIS_DU_DISPOSITIF, calerLEcart, situationALInstant,
    creerMasse, creerRaideur, creerLien
  } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  const horloge = creerHorloge();
  onDestroy(() => horloge.arreter());

  // "main" : le doigt place les masses ; "marche" : elles oscillent ; "accroche" : le petit
  // ressort vient d'être accroché (le montage est au repos).
  let phase = $state("main");
  // Les écarts donnés par le doigt. $state.raw : on remplace l'objet entier à chaque geste.
  let depart = $state.raw({ gauche: 0, droite: 0 });
  let aLache = $state(false);           // le joueur a-t-il déjà lâché une masse ?

  let situation = $derived(
    phase === "marche" ? situationALInstant(horloge.etat.temps, depart, MONTAGE_SANS_LIEN) : depart
  );

  // Les trois valeurs du montage, avec leur origine (admises : ce sont les objets du jeu).
  const masse = creerMasse();
  const raideur = creerRaideur();
  const lien = creerLien();

  // Le doigt tire une masse ; l'autre reste où elle est.
  function tirer(cote, centimetres) {
    if (phase !== "main") { return; }
    // « ...depart » recopie les deux écarts ; [cote] remplace celui de la masse tirée.
    depart = { ...depart, [cote]: calerLEcart(centimetres) };
  }

  // Le doigt se lève : si une masse est écartée, les deux partent (celle qui est au repos y reste).
  function lacher() {
    if (phase !== "main") { return; }
    if (depart.gauche === 0 && depart.droite === 0) { return; }
    phase = "marche";
    horloge.demarrer({
      jusqua: DUREE_DU_DISPOSITIF,
      auBout: () => { phase = "main"; depart = { gauche: 0, droite: 0 }; aLache = true; }
    });
  }

  // Le joueur accroche le petit ressort : le montage est complet.
  function accrocher() {
    horloge.arreter();
    depart = { gauche: 0, droite: 0 };
    phase = "accroche";
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase !== "accroche"}
      Deux masses de 100 g sur une table parfaitement lisse. Chacune tient à son mur par le
      ressort de 4 N/m. Le petit ressort n'est pas encore accroché.
      <strong>Écarte une masse et lâche-la. Que fait l'autre ?</strong>
    {:else}
      Le petit ressort est accroché entre les deux masses. Il est huit fois plus souple
      que les grands.
      <strong>Voici le montage de l'épisode.</strong>
    {/if}
  </div>

  <DeuxMasses gauche={situation.gauche} droite={situation.droite} avecLien={phase === "accroche"}
              tirables={phase === "main" ? ["gauche", "droite"] : []} auTirer={tirer} auLacher={lacher}
              description="Deux masses sur une table, chacune tenue à un mur par un ressort." />

  <div class="ecran-panneau">
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
    <p class="ecran-note constat" aria-live="polite">
      {#if phase === "accroche"}
        Touche une valeur pour lire d'où elle vient.
      {:else if phase === "marche"}
        Une masse oscille ; l'autre ne bouge pas.
      {:else if aLache}
        Sans lien entre elles, chaque masse oscille pour son compte : un aller-retour en 0,99 s, comme dans l'épisode 3b. L'autre ne sait rien.
      {:else}
        Les deux masses sont au repos.
      {/if}
    </p>
    {#if phase === "accroche"}
      <div class="valeurs">
        <ValeurAffichee valeur={masse} />
        <ValeurAffichee valeur={raideur} />
        <ValeurAffichee valeur={lien} />
      </div>
      <Admis phrases={ADMIS_DU_DISPOSITIF} />
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {:else if aLache}
      <button class="bouton-principal" onclick={accrocher}>Accrocher le petit ressort</button>
    {/if}
  </div>
</div>

<style>
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  /* min-height : la phrase change de longueur ; on lui réserve trois lignes. */
  .constat { min-height: 4.2em; }
</style>
