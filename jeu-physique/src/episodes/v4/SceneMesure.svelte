<!--
  ÉPISODE V4 — ÉTAPE 6 : « MESURE » (quatrième temps de l'enquête, seconde partie)
  ===============================================================================
  LIGNE-ONDES.md, 6, V4 : « Les nuits des 21 et 22 juin 1822, sur la proposition de Laplace,
  on refait la mesure entre Villejuif et Montlhéry : 18 612 m en 54,6 s, soit 340,9 m/s.
  L'air était à 15,9 °C ; pour cette température, la formule réparée donne 340,7 m/s. »

  Le joueur tire le canon. Le chronomètre du jeu part à la lueur et s'arrête au bruit : il
  affiche la durée moyenne relevée en 1822. Le trajet est montré dix fois accéléré (54,6 s
  d'attente, ce serait long). Puis deux calculs, tous deux faits par Giac avec les unités :
    - la MESURE : distance ÷ durée ;
    - le CALCUL : la formule réparée, pour de l'air à 15,9 °C (un peu plus léger qu'à 0 °C).
  Ils s'accordent à moins d'un millième près. Une dernière question porte sur la méthode :
  pourquoi tirer dans les deux sens ?
-->
<script>
  import { onDestroy } from "svelte";
  import Admis from "../../composants/Admis.svelte";
  import Chronometre from "../../composants/Chronometre.svelte";
  import Question from "../../composants/Question.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Nuit from "./Nuit.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { jouerCoup } from "./sons.js";
  import {
    DUREE_DE_1822, TEMPERATURE_DE_1822, ACCELERATION, EXPRESSION_DE_LA_MESURE, EXPRESSION_A_15_9,
    QUESTION_DES_DEUX_SENS, ADMIS_DE_LA_MESURE,
    creerDistanceDe1822, creerTemperatureDe1822, creerDureeLue, creerVitesseMesuree, creerMasseVolumique, creerVitesseDeLaplace
  } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  const horloge = creerHorloge();
  onDestroy(() => horloge.arreter());

  const distance = creerDistanceDe1822();
  const temperature = creerTemperatureDe1822();
  const airDeLaNuit = creerMasseVolumique(TEMPERATURE_DE_1822);

  let enRoute = $state(false);          // le bruit est-il en train de voyager ?
  let duree = $state.raw(null);         // la durée lue au chronomètre (une valeur), ou null
  let enCours = $state(false);          // Giac est-il en train de calculer ?
  let erreur = $state(null);            // un message si Giac n'a pas répondu
  let mesuree = $state.raw(null);       // la vitesse mesurée (une valeur), ou null
  let calculee = $state.raw(null);      // la vitesse calculée par la formule (une valeur), ou null
  let compris = $state(false);          // la question des deux sens est-elle résolue ?

  // Le temps de l'expérience : dix fois le temps de l'écran. Une fois le bruit arrivé, le
  // chronomètre reste sur la durée lue.
  let temps = $derived(duree !== null ? duree.nombre : (enRoute ? horloge.etat.temps * ACCELERATION : 0));
  // La lueur ne dure qu'un instant : le premier quart de seconde d'écran.
  let eclair = $derived(enRoute && horloge.etat.temps < 0.25);
  // Où en est le bruit, de 0 à 1 ; null s'il n'y a pas de bruit en route.
  let part = $derived(enRoute ? horloge.etat.temps * ACCELERATION / DUREE_DE_1822 : null);

  function tirer() {
    duree = null;
    enRoute = true;
    horloge.demarrer({
      jusqua: DUREE_DE_1822 / ACCELERATION,      // 5,46 secondes d'écran
      auBout: () => {
        enRoute = false;
        duree = creerDureeLue(DUREE_DE_1822);
        jouerCoup();
      }
    });
  }

  // Giac fait un calcul de vitesse, avec les unités, et rend le nombre de mètres par seconde.
  // « async » : la fonction attend Giac sans bloquer l'écran.
  async function demander(expression) {
    enCours = true;
    erreur = null;
    try {
      const reponse = await calculerEnUnite(expression, "m/s");
      return Number(reponse.nombre);
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
      return null;
    } finally {
      enCours = false;               // « finally » : fait dans tous les cas
    }
  }
  async function calculerLaMesure() {
    const nombre = await demander(EXPRESSION_DE_LA_MESURE);
    if (nombre !== null) { mesuree = creerVitesseMesuree(nombre, distance, duree); }
  }
  async function calculerLaFormule() {
    const nombre = await demander(EXPRESSION_A_15_9);
    if (nombre !== null) { calculee = creerVitesseDeLaplace(nombre, TEMPERATURE_DE_1822); }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Les nuits des 21 et 22 juin 1822, on refait la mesure entre Villejuif et Montlhéry,
    avec de meilleurs chronomètres. Il fait 15,9 °C.
    <strong>Tire le canon, lis le chronomètre, puis calcule la vitesse du son.</strong>
  </div>

  <Chronometre temps={temps} allersRetours={null} enMarche={enRoute} />
  <Nuit gauche="Montlhéry" droite="Villejuif" distance="18,612 km" {eclair} {part} arrive={duree !== null}
        description="La nuit : un canon à Montlhéry, un observateur à Villejuif, à 18,612 kilomètres." />

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={tirer} disabled={enRoute}>{duree === null ? "Tirer le canon" : "Tirer encore"}</button>
    <p class="ecran-note">Le trajet du son est montré dix fois accéléré.</p>
    <div class="valeurs">
      <ValeurAffichee valeur={distance} />
      <ValeurAffichee valeur={temperature} />
      {#if duree !== null}<ValeurAffichee valeur={duree} />{/if}
    </div>

    <!-- ================= La mesure : distance ÷ durée ================= -->
    {#if duree !== null}
      {#if mesuree === null}
        <button class="bouton-principal" onclick={calculerLaMesure} disabled={enCours || enRoute}>Calculer d ÷ t avec Giac</button>
      {:else}
        <!-- aria-live : un lecteur d'écran annonce ce bloc quand il apparaît. -->
        <p class="ligne" aria-live="polite">La mesure : <ValeurAffichee valeur={mesuree} avecSymbole={false} /></p>
      {/if}
    {/if}

    <!-- ================= Le calcul : la formule réparée, à 15,9 °C ================= -->
    {#if mesuree !== null}
      <p class="ecran-encadre">
        Et le calcul ? Il faut le refaire pour l'air de cette nuit-là. À 15,9 °C, l'air est
        un peu plus léger qu'à 0 °C.
      </p>
      <div class="valeurs"><ValeurAffichee valeur={airDeLaNuit} /></div>
      {#if calculee === null}
        <button class="bouton-principal" onclick={calculerLaFormule} disabled={enCours}>Calculer la formule à 15,9 °C</button>
      {:else}
        <p class="ligne" aria-live="polite">Le calcul : <ValeurAffichee valeur={calculee} avecSymbole={false} /></p>
        <p class="ecran-encadre">
          Mesuré : 340,9 m/s. Calculé : 340,7 m/s. L'écart est de moins d'un millième. Le
          calcul et la mesure s'accordent enfin, cent trente-cinq ans après Newton.
        </p>
        <Question question={QUESTION_DES_DEUX_SENS} enColonne auJuste={() => { compris = true; }} />
      {/if}
    {/if}

    {#if compris}
      <Admis phrases={ADMIS_DE_LA_MESURE} />
      <button class="bouton-principal" onclick={auContinuer}>Passer au défi</button>
    {/if}
    {#if erreur !== null}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
  </div>
</div>

<style>
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .ligne { margin: 0; text-align: center; }
</style>
