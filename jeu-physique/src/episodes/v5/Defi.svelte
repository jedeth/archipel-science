<!--
  ÉPISODE V5 — ÉTAPE 8 : « DÉFI »
  ===============================
  LIGNE-ONDES.md, 6, V5 : « accorder une guitare. Une corde donne 440 Hz, l'autre 444 Hz :
  on entend 4 battements par seconde, que l'on fait ralentir puis disparaître. »

  Jusqu'ici, les deux ondes avaient la même fréquence, et le dessin des calmes ne bougeait
  pas. Ici les deux notes diffèrent un peu : leurs flèches ne tournent pas au même rythme.
  La plus rapide rattrape l'autre, encore et encore : le son enfle et s'éteint.

  Deux temps :
    1. PRÉVOIR le nombre de battements par seconde (4), puis ÉCOUTER : le téléphone joue
       vraiment les deux notes ensemble.
    2. ACCORDER : tourner la clé, hertz par hertz, jusqu'à ce que les battements cessent.
  Puis une expérience à faire chez soi.
-->
<script>
  import Question from "../../composants/Question.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Battements from "./Battements.svelte";
  import { jouerDeuxNotes } from "./sons.js";
  import {
    NOTE_DU_DIAPASON, NOTE_DE_DEPART, NOTE_MIN, NOTE_MAX, DUREE_DE_L_ECOUTE, QUESTION_DES_BATTEMENTS, TEXTE_CHEZ_SOI,
    creerNoteDuDiapason, creerNoteDeLaCorde, creerBattements
  } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  const premiere = creerNoteDuDiapason();
  let note = $state(NOTE_DE_DEPART);                          // la fréquence de la corde à accorder
  let seconde = $derived(creerNoteDeLaCorde(note));
  let battements = $derived(creerBattements(premiere, seconde));

  let prevu = $state(false);            // le nombre de battements est-il prévu ?
  let ecoute = $state(false);           // le joueur a-t-il écouté les deux cordes au moins une fois ?
  let enEcoute = $state(false);         // le téléphone est-il en train de jouer ?
  let accordee = $derived(note === NOTE_DU_DIAPASON);

  // Le téléphone joue les deux notes ensemble, trois secondes.
  function ecouter() {
    enEcoute = true;
    ecoute = true;
    jouerDeuxNotes(NOTE_DU_DIAPASON, note, DUREE_DE_L_ECOUTE);
    // setTimeout : « dans tant de millièmes de seconde, fais ceci ». On rend le bouton à la fin du son.
    setTimeout(() => { enEcoute = false; }, DUREE_DE_L_ECOUTE * 1000);
  }

  // Tourne la clé d'un hertz, sans sortir des bornes.
  function tourner(cran) {
    note = Math.min(NOTE_MAX, Math.max(NOTE_MIN, note + cran));
  }
</script>

<div class="ecran defi">
  <h2>Défi : accorder une guitare</h2>

  <div class="ecran-consigne">
    Une corde de guitare est accordée sur un diapason : 440 Hz. Sa voisine devrait donner
    la même note, mais elle est un peu trop tendue : 444 Hz. On les joue ensemble : les deux
    sons se superposent, et leurs flèches ne tournent pas au même rythme.
    <strong>Prévois ce qu'on va entendre, écoute, puis accorde la seconde corde.</strong>
  </div>

  <Battements premiere={NOTE_DU_DIAPASON} seconde={note} />

  <div class="ecran-panneau">
    <div class="valeurs">
      <ValeurAffichee valeur={premiere} />
      <ValeurAffichee valeur={seconde} />
      {#if prevu}<ValeurAffichee valeur={battements} />{/if}
    </div>

    <!-- ================= Premier temps : prévoir, puis écouter ================= -->
    <Question question={QUESTION_DES_BATTEMENTS} auJuste={() => { prevu = true; }} />
    {#if prevu}
      <button class="bouton-principal" onclick={ecouter} disabled={enEcoute}>{enEcoute ? "Écoute…" : "Écouter les deux cordes"}</button>
      <p class="ecran-note">Le dessin montre la force du son pendant une seconde : compte les renflements.</p>
    {/if}

    <!-- ================= Second temps : accorder ================= -->
    {#if ecoute}
      <div class="cle">
        <button onclick={() => tourner(-1)} disabled={note <= NOTE_MIN || enEcoute}>Détendre : − 1 Hz</button>
        <button onclick={() => tourner(1)} disabled={note >= NOTE_MAX || enEcoute}>Tendre : + 1 Hz</button>
      </div>
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. min-height : sa place est réservée. -->
      <p class="ecran-note constat" aria-live="polite">
        {#if accordee}
          Plus aucun battement : les deux cordes donnent la même note.
        {:else}
          Tourne la clé jusqu'à faire disparaître les battements, et écoute à chaque cran.
        {/if}
      </p>
    {/if}

    {#if ecoute && accordee}
      <p class="ecran-encadre">
        Les battements comptent la différence des deux fréquences : 4, puis 3, 2, 1, et
        plus rien. C'était déjà le va-et-vient de l'épisode V1 : deux rythmes qui
        différaient de 0,12 par seconde, et un échange toutes les 8,4 secondes.
      </p>
      <p class="ecran-note">{TEXTE_CHEZ_SOI}</p>
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {/if}
  </div>
</div>

<style>
  .defi h2 { margin: 8px 2px; font-size: 19px; }
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .cle { align-self: stretch; display: flex; gap: 8px; }
  /* flex: 1 : les deux boutons de la clé se partagent la largeur. */
  .cle button {
    flex: 1; min-height: 44px; border: 2px solid var(--action); border-radius: 10px;
    background: var(--carte); color: var(--action); font-size: 14px; font-weight: 700;
  }
  .cle button:disabled { opacity: 0.55; }
  .constat { min-height: 3em; text-align: center; }
</style>
