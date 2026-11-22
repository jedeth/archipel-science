<!--
  ÉPISODE V4 — ÉTAPE 4 : « CANON » (troisième temps de l'enquête)
  ===============================================================
  LIGNE-ONDES.md, 6, V4 : « Paris, 1738 : l'Académie des sciences fait tirer le canon de
  nuit, entre Montmartre et Montlhéry. On voit la flamme, on attend le bruit. Résultat
  ramené à 0 °C : 333 m/s. Il manque 16 % au calcul. Pari : comme les savants du temps.
  Qui a tort, le calcul ou la mesure ? »

  Le joueur tire le canon et regarde LA MÉTHODE : la lueur arrive tout de suite, le bruit
  bien après. L'animation ne donne aucune durée : la distance entre les stations de 1738
  n'a pas pu être vérifiée (voir histoire.js). Le résultat, lui, est donné : 333 m/s.

  Puis vient le pari, qui n'est pas jugé ici : l'étape suivante le rappellera.
-->
<script>
  import { onDestroy } from "svelte";
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Nuit from "./Nuit.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import { jouerCoup } from "./sons.js";
  import { DUREE_DE_L_ANIMATION, REPONSES_DU_PARI, ADMIS_DU_CANON, creerVitesseDeNewton, creerVitesseDe1738, creerManque } from "./donnees.js";

  // carnet : ce que le joueur a noté (la vitesse calculée à l'étape de Newton).
  // auContinuer reçoit une page de carnet : { pari: la réponse choisie }.
  let { carnet, auContinuer } = $props();

  const horloge = creerHorloge();
  onDestroy(() => horloge.arreter());

  let enRoute = $state(false);          // le bruit est-il en train de voyager ?
  let arrive = $state(false);           // le bruit est-il arrivé ?
  let vu = $state(false);               // le joueur a-t-il vu un tir entier ?
  let pari = $state(null);              // son pari, ou null

  // La lueur ne dure qu'un instant : le premier quart de seconde du tir.
  let eclair = $derived(enRoute && horloge.etat.temps < 0.25);
  // Où en est le bruit, de 0 à 1 ; null s'il n'y a pas de bruit en route.
  let part = $derived(enRoute ? horloge.etat.temps / DUREE_DE_L_ANIMATION : null);

  // Les trois valeurs comparées : le calcul, la mesure, et ce qui manque.
  // svelte-ignore state_referenced_locally
  const calcul = creerVitesseDeNewton(carnet.newton);
  const mesure = creerVitesseDe1738();
  const manque = creerManque(calcul, mesure);

  function tirer() {
    enRoute = true;
    arrive = false;
    horloge.demarrer({
      jusqua: DUREE_DE_L_ANIMATION,
      auBout: () => {
        enRoute = false;
        arrive = true;
        vu = true;
        jouerCoup();             // le téléphone joue le coup, à l'instant où le bruit arrive
      }
    });
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Paris, 1738. L'Académie des sciences fait tirer le canon de nuit, entre Montmartre et
    Montlhéry. De loin, on voit la flamme ; puis on attend le bruit, montre en main.
    <strong>Tire le canon, et regarde ce qui arrive en premier.</strong>
  </div>

  <Nuit gauche="Montmartre" droite="Montlhéry" {eclair} {part} {arrive}
        description="La nuit : un canon sur la colline de Montmartre, un observateur sur celle de Montlhéry." />

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={tirer} disabled={enRoute}>{vu ? "Tirer encore" : "Tirer le canon"}</button>
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
    <p class="ecran-note constat" aria-live="polite">
      {#if enRoute}
        La lueur est déjà arrivée. Le bruit, lui, est encore en route.
      {:else if arrive}
        Le bruit arrive enfin, bien après la lueur.
      {:else}
        Le canon est chargé.
      {/if}
    </p>

    {#if vu}
      <p class="ecran-encadre">
        Le temps d'attente, c'est le temps que met le son à venir. On connaît la distance
        entre les deux collines : la vitesse du son est la distance divisée par ce temps.
        Voici le résultat de 1738, à côté du calcul de Newton.
      </p>
      <div class="valeurs">
        <ValeurAffichee valeur={mesure} />
        <ValeurAffichee valeur={calcul} />
      </div>
      <p class="ligne">Il manque au calcul : <ValeurAffichee valeur={manque} avecSymbole={false} /> de la mesure.</p>

      <p class="question">Le calcul et la mesure ne s'accordent pas. À ton avis, qui a tort ?</p>
      <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
      {#if pari !== null}
        <p class="ecran-encadre" aria-live="polite">
          Ton pari est noté. Les savants en ont débattu pendant près de quatre-vingts ans.
        </p>
        <Admis phrases={ADMIS_DU_CANON} />
        <button class="bouton-principal" onclick={() => auContinuer({ pari: pari })}>Suivre Laplace</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .ligne { margin: 0; text-align: center; }
  .question { margin: 0; font-weight: 700; }
  .constat { min-height: 1.5em; text-align: center; }
</style>
