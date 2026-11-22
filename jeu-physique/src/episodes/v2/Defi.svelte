<!--
  ÉPISODE V2 — ÉTAPE 8 : « DÉFI »
  ===============================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 4, étape 8 :
    « (1) prévoir : en combien de temps la secousse franchit-elle trente intervalles (60 cm) ?
      4,74 s par la formule ; le chronomètre donne 4,80 s.
      (2) Quel ressort faut-il pour aller deux fois plus vite ? 16 N/m. »

  Le défi a deux temps :
    1. PRÉVOIR une durée jamais mesurée, par le calcul (Giac), puis la VÉRIFIER : les repères
       sont déplacés, à 60 cm l'un de l'autre.
       L'écart de 1 % entre 4,74 et 4,80 s n'est pas caché : sur un long trajet, la bosse
       s'étale un peu, et son sommet prend du retard. C'est la limite de la formule, dite
       dans « ce qu'on admet » à l'étape précédente.
    2. RETOURNER la formule dans sa tête : quel ressort pour une vitesse double ?
  Puis une expérience à faire chez soi.
-->
<script>
  import { onDestroy } from "svelte";
  import Chronometre from "../../composants/Chronometre.svelte";
  import Question from "../../composants/Question.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import File from "./File.svelte";
  import { creerSimulation } from "./simulation.svelte.js";
  import { calculerEnUnite } from "../../lib/giac.js";
  import {
    RAIDEUR, MASSE, NOMBRE_DE_MASSES, MASSES_VISIBLES, DUREE_DU_GESTE, HAUTEUR_DOUCE, REPERES_DU_DEFI, APRES_LE_SECOND_REPERE,
    EXPRESSION_DE_LA_DUREE_DU_DEFI, QUESTION_DU_RESSORT, TEXTE_CHEZ_SOI,
    tempsDuChronometre, creerDistance, creerDureePrevue, creerDuree
  } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  const simulation = creerSimulation(NOMBRE_DE_MASSES, MASSES_VISIBLES);
  onDestroy(() => simulation.arreter());

  const distance = creerDistance(REPERES_DU_DEFI);
  let enCours = $state(false);          // Giac est-il en train de calculer ?
  let erreur = $state(null);            // un message si Giac n'a pas répondu
  let prevue = $state.raw(null);        // la durée prévue par le calcul (une valeur), ou null
  let lue = $state.raw(null);           // la durée lue au chronomètre (une valeur), ou null
  let ressortTrouve = $state(false);    // la question du ressort est-elle résolue ?

  let temps = $derived(tempsDuChronometre(simulation.vue, REPERES_DU_DEFI));
  let chronoEnMarche = $derived(simulation.vue.sommets[REPERES_DU_DEFI[0]] !== undefined && simulation.vue.sommets[REPERES_DU_DEFI[1]] === undefined);

  // Premier temps : la prévision, par Giac (distance ÷ vitesse de la formule, avec les unités).
  async function prevoir() {
    enCours = true;
    erreur = null;
    try {
      const reponse = await calculerEnUnite(EXPRESSION_DE_LA_DUREE_DU_DEFI, "s");
      prevue = creerDureePrevue(Number(reponse.nombre));
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    } finally {
      enCours = false;
    }
  }

  // … puis la vérification, au chronomètre.
  function verifier() {
    lue = null;
    simulation.pousser({
      raideur: RAIDEUR, masse: MASSE, dureeDuGeste: DUREE_DU_GESTE, hauteur: HAUTEUR_DOUCE,
      reperes: REPERES_DU_DEFI, apresLeSecond: APRES_LE_SECOND_REPERE,
      auBout: () => { lue = creerDuree(tempsDuChronometre(simulation.vue, REPERES_DU_DEFI)); }
    });
  }
</script>

<div class="ecran defi">
  <h2>Défi : prévoir sans mesurer</h2>

  <!-- ================= Premier temps : prévoir, puis vérifier ================= -->
  <div class="ecran-consigne">
    Les deux repères ont été déplacés : ils sont maintenant à trente intervalles l'un de
    l'autre, soit 60 cm. Tu n'as jamais mesuré ce trajet.
    <strong>Prévois sa durée avec ta formule, puis vérifie.</strong>
  </div>

  <Chronometre temps={temps} allersRetours={null} enMarche={chronoEnMarche} />
  <File positions={simulation.vue.positions} reperes={REPERES_DU_DEFI} sommets={simulation.vue.sommets}
        description="La file de masses, avec deux repères éloignés de trente intervalles." />

  <div class="ecran-panneau">
    <div class="valeurs"><ValeurAffichee valeur={distance} /></div>
    {#if prevue === null}
      <button class="bouton-principal" onclick={prevoir} disabled={enCours}>Calculer d ÷ v avec Giac</button>
    {:else}
      <!-- aria-live : un lecteur d'écran annonce ce bloc quand il apparaît. -->
      <p class="ligne" aria-live="polite">Ta prévision : <ValeurAffichee valeur={prevue} avecSymbole={false} /></p>
      <button class="bouton-principal" onclick={verifier} disabled={simulation.vue.enMarche}>{lue === null ? "Pousser, pour vérifier" : "Pousser encore"}</button>
    {/if}
    {#if erreur !== null}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
    {#if lue !== null}
      <p class="ligne" aria-live="polite">Le chronomètre : <ValeurAffichee valeur={lue} avecSymbole={false} /></p>
      <p class="ecran-encadre">
        Prévu : 4,74 s. Lu : 4,80 s. L'écart est d'un centième de la durée. Tu as prévu
        un trajet que tu n'avais jamais mesuré. Le petit retard a une cause : sur une
        longue distance, la bosse s'étale un peu, et son sommet traîne. La formule serait
        exacte pour une bosse très longue.
      </p>
    {/if}
  </div>

  <!-- ================= Second temps : retourner la formule ================= -->
  {#if lue !== null}
    <div class="ecran-panneau">
      <Question question={QUESTION_DU_RESSORT} auJuste={() => { ressortTrouve = true; }} />
      {#if ressortTrouve}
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
