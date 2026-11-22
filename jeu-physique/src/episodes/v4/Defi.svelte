<!--
  ÉPISODE V4 — ÉTAPE 7 : « DÉFI »
  ===============================
  LIGNE-ONDES.md, 6, V4 : « Trois secondes séparent l'éclair du tonnerre. À quelle distance
  est tombée la foudre ? (Un kilomètre environ.) »

  Deux temps :
    1. L'ORAGE. Le joueur regarde l'orage : l'éclair, puis le tonnerre. Cette fois le
       chronomètre tourne en temps réel : trois vraies secondes. Il estime la distance, puis
       Giac la calcule avec les unités : 1,02 km.
    2. L'ÉCHO. Une voix revient d'une falaise après 2 secondes. Le piège : le son a fait
       l'aller ET le retour. C'est l'aller-retour de la secousse sur la corde (épisode V3).
  Puis une expérience à faire chez soi.
-->
<script>
  import { onDestroy } from "svelte";
  import Chronometre from "../../composants/Chronometre.svelte";
  import Question from "../../composants/Question.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Nuit from "./Nuit.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { jouerTonnerre } from "./sons.js";
  import {
    RETARD_DU_TONNERRE, QUESTION_DE_L_ORAGE, EXPRESSION_DE_L_ORAGE, QUESTION_DE_L_ECHO, TEXTE_CHEZ_SOI,
    creerRetard, creerVitesseDuDefi, creerDistanceDeLaFoudre
  } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  const horloge = creerHorloge();
  onDestroy(() => horloge.arreter());

  const vitesse = creerVitesseDuDefi();
  let enRoute = $state(false);          // le tonnerre est-il en route ?
  let retard = $state.raw(null);        // le retard lu au chronomètre (une valeur), ou null
  let estime = $state(false);           // la distance est-elle estimée (question résolue) ?
  let enCours = $state(false);          // Giac est-il en train de calculer ?
  let erreur = $state(null);            // un message si Giac n'a pas répondu
  let distance = $state.raw(null);      // la distance calculée par Giac (une valeur), ou null
  let echoCompris = $state(false);      // la question de l'écho est-elle résolue ?

  let temps = $derived(retard !== null ? retard.nombre : (enRoute ? horloge.etat.temps : 0));
  let eclair = $derived(enRoute && horloge.etat.temps < 0.3);
  let part = $derived(enRoute ? horloge.etat.temps / RETARD_DU_TONNERRE : null);

  function regarder() {
    retard = null;
    enRoute = true;
    horloge.demarrer({
      jusqua: RETARD_DU_TONNERRE,         // trois vraies secondes
      auBout: () => {
        enRoute = false;
        retard = creerRetard(RETARD_DU_TONNERRE);
        jouerTonnerre();
      }
    });
  }

  // Giac calcule la distance (vitesse × durée), avec les unités, et la convertit en kilomètres.
  async function verifier() {
    enCours = true;
    erreur = null;
    try {
      const reponse = await calculerEnUnite(EXPRESSION_DE_L_ORAGE, "km");
      distance = creerDistanceDeLaFoudre(Number(reponse.nombre), retard);
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    } finally {
      enCours = false;               // « finally » : fait dans tous les cas
    }
  }
</script>

<div class="ecran defi">
  <h2>Défi : la distance d'un bruit</h2>

  <!-- ================= Premier temps : l'orage ================= -->
  <div class="ecran-consigne">
    Un soir d'orage. La foudre tombe au loin : tu vois l'éclair, puis tu entends le
    tonnerre. La méthode du canon marche à l'envers : on connaît la vitesse, on cherche la
    distance.
    <strong>Regarde l'orage, et lis au chronomètre le retard du tonnerre.</strong>
  </div>

  <Chronometre temps={temps} allersRetours={null} enMarche={enRoute} />
  <Nuit sorte="orage" gauche="la foudre" droite="toi" {eclair} {part} arrive={retard !== null}
        description="La nuit : un nuage d'orage sur une colline, et toi sur l'autre." />

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={regarder} disabled={enRoute}>{retard === null ? "Regarder l'orage" : "Regarder encore"}</button>
    <div class="valeurs">
      <ValeurAffichee valeur={vitesse} />
      {#if retard !== null}<ValeurAffichee valeur={retard} />{/if}
    </div>
    {#if retard !== null}
      <Question question={QUESTION_DE_L_ORAGE} auJuste={() => { estime = true; }} />
    {/if}
    {#if estime}
      {#if distance === null}
        <button class="bouton-principal" onclick={verifier} disabled={enCours}>Calculer v × t avec Giac</button>
      {:else}
        <!-- aria-live : un lecteur d'écran annonce ce bloc quand il apparaît. -->
        <p class="ligne" aria-live="polite">Giac calcule : <ValeurAffichee valeur={distance} /></p>
      {/if}
      {#if erreur !== null}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
    {/if}
  </div>

  <!-- ================= Second temps : l'écho ================= -->
  {#if distance !== null}
    <div class="ecran-panneau">
      <Question question={QUESTION_DE_L_ECHO} auJuste={() => { echoCompris = true; }} />
      {#if echoCompris}
        <p class="ecran-note">{TEXTE_CHEZ_SOI}</p>
        <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .defi h2 { margin: 8px 2px; font-size: 19px; }
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .ligne { margin: 0; text-align: center; }
</style>
