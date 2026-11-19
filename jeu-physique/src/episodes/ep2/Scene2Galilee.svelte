<!--
  ÉPISODE 2 — SCÈNE 2, BONUS « COMPTER AU POULS »
  ================================================
  CADRAGE.md : « Bonus facultatif : un « mode Galilée » au pouls, sans enjeu. »

  Le joueur refait ce que l'on raconte de l'étudiant de Pise : il n'a pas de chronomètre,
  seulement son pouls. Il pose deux doigts sur son poignet, et touche le bouton à chaque
  battement pendant que la masse fait dix allers-retours. Il le fait pour un petit écart,
  puis pour un grand, et compare les deux comptes.

  SANS ENJEU : rien n'est vérifié, rien n'est comparé à une « bonne » valeur. Le pouls
  n'est pas un instrument précis, et le compte peut différer d'un battement ou deux.
  C'est justement ce que la scène fait remarquer à la fin.
-->
<script>
  import BancDeMesure from "../../composants/BancDeMesure.svelte";
  import { formaterNombre } from "../../lib/valeurs.js";
  import { NOMBRE_D_ALLERS_RETOURS, creerOscillateurDeLEpisode } from "./donnees.js";

  // auRevenir : la fonction à appeler pour revenir à la scène 2.
  let { auRevenir } = $props();

  const oscillateur = creerOscillateurDeLEpisode();

  // ---- L'état -----------------------------------------------------------------
  let comptes = $state([]);           // les essais terminés : { amplitude, battements }
  let battements = $state(0);         // le compte de l'essai en cours
  let enMouvement = $state(false);    // la masse oscille-t-elle ?
  let numeroDuBanc = $state(1);       // change à chaque nouvel essai : le banc repart du repos
  let enAttente = $state(false);      // un essai vient de finir : on attend le bouton « essai suivant »

  // La consigne, selon l'endroit où le joueur en est.
  let consigne = $derived.by(() => {
    if (enMouvement) {
      return "La masse oscille. Touche le bouton à chaque battement de ton pouls, jusqu'à " +
        "ce qu'elle s'arrête.";
    }
    if (comptes.length === 0) {
      return "Pose deux doigts sur ton poignet et cherche ton pouls. Quand tu le sens bien, " +
        "tire un peu la masse vers le bas et lâche-la : pendant ses " + NOMBRE_D_ALLERS_RETOURS +
        " allers-retours, tu toucheras le bouton à chaque battement.";
    }
    if (comptes.length === 1) {
      return "Tu as compté " + comptes[0].battements + " battements. Recommence en lâchant la " +
        "masse de bien plus loin, et compte de nouveau.";
    }
    const ecart = Math.abs(comptes[1].battements - comptes[0].battements);
    return "Lâchée à " + formaterNombre(comptes[0].amplitude, 1) + " cm : " + comptes[0].battements +
      " battements. Lâchée à " + formaterNombre(comptes[1].amplitude, 1) + " cm : " +
      comptes[1].battements + " battements. " +
      (ecart <= 1
        ? "Le même compte, ou presque : avec son seul pouls, l'étudiant de Pise pouvait bien remarquer quelque chose."
        : "Les deux comptes diffèrent : un pouls n'est pas régulier comme un chronomètre, et il s'accélère vite. C'est toute la difficulté de mesurer le temps sans instrument.");
  });

  // ---- Les actions du joueur --------------------------------------------------
  function depart() {
    battements = 0;
    enMouvement = true;
  }

  function fin(resultat) {
    enMouvement = false;
    comptes.push({ amplitude: resultat.amplitude, battements: battements });
    enAttente = comptes.length < 2;
  }

  function essaiSuivant() {
    enAttente = false;
    numeroDuBanc = numeroDuBanc + 1;
  }

  function recommencer() {
    comptes = [];
    battements = 0;
    enAttente = false;
    numeroDuBanc = numeroDuBanc + 1;
  }
</script>

<div class="ecran">
  <p class="ecran-consigne consigne" aria-live="polite">{consigne}</p>

  {#key numeroDuBanc}
    <BancDeMesure {oscillateur}
                  peutTirer={!enAttente && comptes.length < 2}
                  auDepart={depart}
                  auBout={fin}>
      <!-- Le compteur de battements, et le gros bouton à toucher en rythme. -->
      <p class="compte">{battements} battement{battements > 1 ? "s" : ""}</p>
      <button class="bouton-principal battement" disabled={!enMouvement}
              onclick={() => { battements = battements + 1; }}>
        Battement
      </button>
    </BancDeMesure>
  {/key}

  <div class="ecran-panneau">
    {#if enAttente}
      <button class="bouton-principal" onclick={essaiSuivant}>Essai suivant</button>
    {/if}
    {#if comptes.length === 2}
      <button class="bouton-secondaire" onclick={recommencer}>Recompter</button>
    {/if}
    {#if !enMouvement}
      <button class="bouton-principal" onclick={auRevenir}>Revenir aux mesures</button>
    {/if}
  </div>
</div>

<style>
  .consigne {
    min-height: 118px;
  }

  .compte {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }

  /* Le bouton des battements : très haut, pour être touché sans le regarder. */
  .battement {
    min-height: 96px;
    border-radius: 16px;
  }
</style>
