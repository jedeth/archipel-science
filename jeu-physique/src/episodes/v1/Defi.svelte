<!--
  ÉPISODE V1 — ÉTAPE 9 : « DÉFI »
  ===============================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 3, étape 8 :
    « (1) le va-et-vient du mouvement : les deux façons d'osciller ont pour fréquences
      1,007 et 1,125 Hz ; leur écart, 0,119 Hz, est le nombre d'allers-retours du mouvement
      par seconde, soit un tous les 8,4 s.
      (2) Avec un petit ressort de 1 N/m, le mouvement passe-t-il plus vite ? Le joueur
      prévoit (0,811 s ; passage en 2,2 s), puis vérifie. »

  Le défi a trois temps :
    1. COMPRENDRE le va-et-vient : la façon rapide prend chaque seconde un peu d'avance sur
       la lente ; quand elle a un aller-retour entier d'avance, le mouvement est revenu.
    2. PRÉVOIR, par le calcul (Giac), ce qui arrive avec un petit ressort deux fois plus raide.
    3. VÉRIFIER, par l'expérience : on lâche, et on regarde le chronomètre.
  Les fréquences sont écrites avec quatre décimales : il les faut pour que leur différence
  tombe juste (choix de Claude, à valider par Jérôme).
-->
<script>
  import { onDestroy } from "svelte";
  import Choix from "../../composants/Choix.svelte";
  import Chronometre from "../../composants/Chronometre.svelte";
  import Question from "../../composants/Question.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import DeuxMasses from "./DeuxMasses.svelte";
  import JaugeTrois from "./JaugeTrois.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import { calculerEnUnite } from "../../lib/giac.js";
  import {
    LIEN, LIEN_DU_DEFI, MONTAGE_DU_DEFI, ECART_DU_LACHER, DUREE_DU_PASSAGE_DU_DEFI, DUREE_DE_L_ESSAI_DU_DEFI,
    FREQUENCE_ENSEMBLE, FREQUENCE_OPPOSEE, FREQUENCE_OPPOSEE_DU_DEFI,
    QUESTION_DU_RETOUR, REPONSES_DU_PARI_DU_DEFI, RAPPEL_DU_PARI_DU_DEFI, TEXTE_CHEZ_SOI,
    expressionDeLaPeriode, situationALInstant, creerLien,
    creerFrequence, creerEcartDesFrequences, creerDureeDuVaEtVient, creerPeriodeParFormule
  } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  const horloge = creerHorloge();
  onDestroy(() => horloge.arreter());

  // ---- Premier temps : comprendre le va-et-vient ------------------------------------------
  // Les deux nombres d'allers-retours par seconde, leur écart, et la durée qu'on en tire.
  const frequenceLente = creerFrequence("f_1", FREQUENCE_ENSEMBLE, null);
  const frequenceRapide = creerFrequence("f_2", FREQUENCE_OPPOSEE, LIEN);
  const ecart = creerEcartDesFrequences(frequenceRapide, frequenceLente);
  const vaEtVient = creerDureeDuVaEtVient(ecart);
  let compris = $state(false);          // la question du va-et-vient est-elle résolue ?

  // ---- Deuxième temps : prévoir ------------------------------------------------------------
  const lienDuDefi = creerLien(LIEN_DU_DEFI);
  let pari = $state(null);              // le pari du joueur (non jugé), ou null
  let enCours = $state(false);          // Giac est-il en train de calculer ?
  let erreur = $state(null);            // un message si Giac n'a pas répondu
  // Ce que le calcul prévoit : { periode, frequence, ecart, vaEtVient } (des valeurs), ou null.
  let prevision = $state.raw(null);

  // Demande à Giac la durée d'un aller-retour en sens opposés, avec le petit ressort de 1 N/m,
  // puis en tire les mêmes nombres qu'au premier temps.
  async function prevoir() {
    enCours = true;
    erreur = null;
    try {
      const reponse = await calculerEnUnite(expressionDeLaPeriode("(4_(N/m))+2*(1_(N/m))"), "s");
      const periode = creerPeriodeParFormule(Number(reponse.nombre), "k + 2k'", LIEN_DU_DEFI);
      const rapide = creerFrequence("f_2", FREQUENCE_OPPOSEE_DU_DEFI, LIEN_DU_DEFI);
      const nouvelEcart = creerEcartDesFrequences(rapide, frequenceLente);
      prevision = { periode: periode, frequence: rapide, ecart: nouvelEcart, vaEtVient: creerDureeDuVaEtVient(nouvelEcart) };
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    } finally {
      enCours = false;
    }
  }

  // ---- Troisième temps : vérifier ----------------------------------------------------------
  // "attente" : pas encore lâché ; "marche" : l'expérience tourne ; "fini" : elle est finie.
  let essai = $state("attente");
  const DEPART = { gauche: ECART_DU_LACHER, droite: 0 };
  let temps = $derived(essai === "attente" ? 0 : horloge.etat.temps);
  let situation = $derived(situationALInstant(temps, DEPART, MONTAGE_DU_DEFI));

  function verifier() {
    essai = "marche";
    horloge.demarrer({ jusqua: DUREE_DE_L_ESSAI_DU_DEFI, auBout: () => { essai = "fini"; } });
  }
</script>

<div class="ecran defi">
  <h2>Défi : prévoir le va-et-vient</h2>

  <!-- ================= Premier temps ================= -->
  <div class="ecran-consigne">
    Les deux façons d'osciller n'ont pas le même rythme. Du même côté, la masse fait
    1,0066 aller-retour par seconde. En sens opposés, 1,1254. Lancées ensemble, la plus
    rapide prend donc 0,1188 aller-retour d'avance à chaque seconde.
  </div>
  <div class="ecran-panneau">
    <div class="valeurs">
      <ValeurAffichee valeur={frequenceLente} />
      <ValeurAffichee valeur={frequenceRapide} />
      <ValeurAffichee valeur={ecart} />
    </div>
    <Question question={QUESTION_DU_RETOUR} auJuste={() => { compris = true; }} />
    {#if compris}
      <div class="valeurs"><ValeurAffichee valeur={vaEtVient} /></div>
    {/if}
  </div>

  <!-- ================= Deuxième temps ================= -->
  {#if compris}
    <div class="ecran-consigne">
      On remplace le petit ressort par un autre, deux fois plus raide : 1 N/m au lieu de 0,5.
      <strong>Le mouvement passe-t-il d'une masse à l'autre plus vite, aussi vite, ou moins vite ?</strong>
    </div>
    <div class="ecran-panneau">
      <Choix reponses={REPONSES_DU_PARI_DU_DEFI} choisie={pari} bloque={pari !== null} auChoisir={(reponse) => { pari = reponse; }} />
      {#if pari !== null && prevision === null}
        <p class="ecran-note">Ton pari est noté. Prévois d'abord par le calcul : la formule que tu viens d'écrire, avec le nouveau petit ressort.</p>
        <button class="bouton-principal" onclick={prevoir} disabled={enCours}>Calculer avec Giac</button>
      {/if}
      {#if erreur !== null}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
      {#if prevision !== null}
        <!-- aria-live : un lecteur d'écran annonce ce bloc quand il apparaît. -->
        <div class="valeurs" aria-live="polite">
          <ValeurAffichee valeur={lienDuDefi} />
          <ValeurAffichee valeur={prevision.periode} />
          <ValeurAffichee valeur={prevision.frequence} />
          <ValeurAffichee valeur={prevision.ecart} />
          <ValeurAffichee valeur={prevision.vaEtVient} />
        </div>
        <p class="ecran-encadre">
          Le calcul prévoit : le mouvement va à droite et revient en 4,42 s. Il serait donc
          tout entier à droite au bout de la moitié : 2,2 s.
        </p>
      {/if}
    </div>
  {/if}

  <!-- ================= Troisième temps ================= -->
  {#if prevision !== null}
    <div class="ecran-consigne">
      <strong>Vérifie par l'expérience : la masse de gauche est écartée de 2 cm, le petit ressort est celui de 1 N/m.</strong>
    </div>
    <JaugeTrois gauche={situation.energies.gauche} lien={situation.energies.lien} droite={situation.energies.droite} />
    <Chronometre temps={temps} allersRetours={null} enMarche={essai === "marche"} />
    <DeuxMasses gauche={situation.gauche} droite={situation.droite}
                description="Les deux masses reliées par un petit ressort plus raide. La masse de gauche est écartée de 2 centimètres." />
    <div class="ecran-panneau">
      {#if essai === "attente"}
        <button class="bouton-principal" onclick={verifier}>Lâcher la masse</button>
      {/if}
      <!-- Les deux instants prévus sont annoncés quand le chronomètre les atteint. -->
      <p class="ecran-note reperes" aria-live="polite">
        {#if temps >= DUREE_DU_PASSAGE_DU_DEFI}À 2,2 s, toute la barre est du côté droit.{/if}
        {#if temps >= 2 * DUREE_DU_PASSAGE_DU_DEFI} À 4,4 s, elle est revenue à gauche.{/if}
      </p>
      {#if essai === "fini"}
        <p class="ecran-encadre">
          {RAPPEL_DU_PARI_DU_DEFI[pari.id]} Tu avais prévu 4,42 s sans rien mesurer : la
          formule a suffi.
        </p>
        <p class="ecran-note">{TEXTE_CHEZ_SOI}</p>
        <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
        <button class="bouton-secondaire" onclick={verifier}>Revoir l'expérience</button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .defi h2 { margin: 8px 2px; font-size: 19px; }
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  /* min-height : les deux phrases apparaissent l'une après l'autre ; on leur réserve deux lignes. */
  .reperes { min-height: 2.8em; }
</style>
