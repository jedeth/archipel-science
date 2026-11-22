<!--
  ÉPISODE V3 — ÉTAPE 9 : « DÉFI »
  ===============================
  Deux prévisions, chacune suivie de sa vérification :

    1. QUATRE FUSEAUX. Le joueur a trouvé un, deux et trois fuseaux à 50, 100 et 150 Hz ; le
       curseur s'arrêtait à 170. Il prévoit la cadence des quatre fuseaux (200 Hz), puis la
       main est réglée sur cette cadence : la corde se partage bien en quatre.

    2. UN POIDS JAMAIS ESSAYÉ. Quel poids faut-il pour que la corde entière batte à 150 Hz ?
       C'est la formule retournée : F = μ × (2 L f)². Giac calcule avec les unités : 90 N.
       On accroche 90 N, on pince, et le compteur répond.

  Puis une expérience à faire chez soi.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import Question from "../../composants/Question.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import CordeSecouee from "./CordeSecouee.svelte";
  import CordePincee from "./CordePincee.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import {
    CADENCE_DU_DEFI, CADENCE_VOULUE, TENSION, LONGUEUR, PINCEMENT_FORT, FUSEAUX_A_TROUVER,
    QUESTION_DES_QUATRE_FUSEAUX, EXPRESSION_DE_LA_TENSION, TEXTE_CHEZ_SOI,
    frequenceDeLaCorde, ventreEnMillimetres, creerFuseaux, creerVentre, creerTensionCalculee, creerFrequence
  } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  // ---- Premier temps : quatre fuseaux ---------------------------------------------------------
  // La dernière cadence trouvée : trois fuseaux, 150 Hz. C'est elle qu'on montre d'abord.
  const DERNIERE_CADENCE_TROUVEE = FUSEAUX_A_TROUVER.length * frequenceDeLaCorde(TENSION, LONGUEUR);
  let prevu = $state(false);            // la cadence des quatre fuseaux est-elle prévue ?
  let verifie = $state(false);          // la main est-elle réglée sur cette cadence ?
  let cadence = $derived(verifie ? CADENCE_DU_DEFI : DERNIERE_CADENCE_TROUVEE);

  // ---- Second temps : le poids -----------------------------------------------------------------
  let enCours = $state(false);          // Giac est-il en train de calculer ?
  let erreur = $state(null);            // un message si Giac n'a pas répondu
  let poids = $state.raw(null);         // le poids calculé par Giac (une valeur), ou null
  let corde = $state(null);             // le composant CordePincee, rempli par bind:this
  let vibre = $state(false);            // la corde est-elle en train de vibrer ?
  let lue = $state.raw(null);           // la cadence lue au compteur (une valeur), ou null

  // Giac calcule le poids, avec les unités, et le convertit en newtons.
  async function calculerLePoids() {
    enCours = true;
    erreur = null;
    try {
      const reponse = await calculerEnUnite(EXPRESSION_DE_LA_TENSION, "N");
      poids = creerTensionCalculee(Number(reponse.nombre));
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    } finally {
      enCours = false;               // « finally » : fait dans tous les cas
    }
  }

  function pincer() {
    vibre = true;
    lue = null;
    corde.pincer(PINCEMENT_FORT);
  }
</script>

<div class="ecran defi">
  <h2>Défi : prévoir sans essayer</h2>

  <!-- ================= Premier temps : quatre fuseaux ================= -->
  <div class="ecran-consigne">
    Tu as trouvé un, deux et trois fuseaux. Le curseur s'arrêtait à 170 Hz : tu n'as jamais
    vu la corde se partager en quatre.
    <strong>Prévois la cadence des quatre fuseaux, puis vérifie.</strong>
  </div>

  <CordeSecouee {cadence} description="La corde secouée par la main, à la cadence choisie." />

  <div class="ecran-panneau">
    <p class="ligne">Cadence de la main : <strong>{cadence} Hz</strong></p>
    <Question question={QUESTION_DES_QUATRE_FUSEAUX} auJuste={() => { prevu = true; }} />
    {#if prevu && !verifie}
      <button class="bouton-principal" onclick={() => { verifie = true; }}>Régler la main sur 200 Hz</button>
    {/if}
    {#if verifie}
      <!-- aria-live : un lecteur d'écran annonce ce bloc quand il apparaît. -->
      <div class="valeurs" aria-live="polite">
        <ValeurAffichee valeur={creerFuseaux(4)} avecSymbole={false} />
        <ValeurAffichee valeur={creerVentre(ventreEnMillimetres(CADENCE_DU_DEFI))} />
      </div>
      <p class="ecran-encadre">
        Quatre fuseaux, à la cadence prévue. Le ventre est moins haut qu'avec un seul
        fuseau : plus la corde se partage, moins elle s'emballe.
      </p>
    {/if}
  </div>

  <!-- ================= Second temps : un poids jamais essayé ================= -->
  {#if verifie}
    <div class="ecran-consigne">
      On veut maintenant que la corde entière, pincée, batte à {CADENCE_VOULUE} Hz. Tu n'as
      essayé que 10, 20 et 40 N.
      <strong>Calcule le poids qu'il faut, puis accroche-le et pince.</strong>
    </div>
    <div class="ecran-panneau">
      <Formule latex={"f = \\dfrac{1}{2L}\\sqrt{\\dfrac{F}{\\mu}} \\quad\\text{donc}\\quad F = \\mu\\,(2\\,L\\,f)^2"} bloc />
      {#if poids === null}
        <button class="bouton-principal" onclick={calculerLePoids} disabled={enCours}>Calculer F avec Giac</button>
      {:else}
        <p class="ligne" aria-live="polite">Ta prévision : <ValeurAffichee valeur={poids} /></p>
      {/if}
      {#if erreur !== null}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
    </div>

    {#if poids !== null}
      <CordePincee bind:this={corde} tension={poids.nombre}
                   auBout={() => { vibre = false; lue = creerFrequence(frequenceDeLaCorde(poids.nombre, LONGUEUR)); }}
                   description="La corde tendue par le poids calculé." />
      <div class="ecran-panneau">
        <button class="bouton-principal" onclick={pincer} disabled={vibre}>{lue === null ? "Pincer, pour vérifier" : "Pincer encore"}</button>
        <!-- min-height : cette ligne change ; on lui réserve sa place. -->
        <p class="ligne compteur" aria-live="polite">
          {#if vibre}
            Le compteur mesure…
          {:else if lue !== null}
            Le compteur : <ValeurAffichee valeur={lue} avecSymbole={false} />
          {/if}
        </p>
        {#if lue !== null}
          <p class="ecran-encadre">
            Prévu : 150 Hz sous 90 N. Lu : 150 Hz. Tu as choisi un poids que tu n'avais
            jamais essayé, par le calcul. Neuf fois le poids de départ, trois fois la
            cadence : toujours le carré caché.
          </p>
          <p class="ecran-note">{TEXTE_CHEZ_SOI}</p>
          <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
        {/if}
      </div>
    {/if}
  {/if}
</div>

<style>
  .defi h2 { margin: 8px 2px; font-size: 19px; }
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .ligne { margin: 0; text-align: center; }
  .compteur { min-height: 34px; }
</style>
