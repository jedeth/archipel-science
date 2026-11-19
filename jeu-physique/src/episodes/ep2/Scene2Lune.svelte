<!--
  ÉPISODE 2 — SCÈNE 2, BONUS « SUR LA LUNE »
  ===========================================
  La suite de la scène « Terre et Lune » du début de l'épisode. On y avait vu, sans rien
  faire bouger, que la pesanteur ne fait que déplacer la position de repos. Ici, le joueur
  le vérifie chronomètre en main : le même ressort et la même masse, sur la Lune.

  La position de repos est bien plus haute (le ressort n'y est allongé que de 4 cm), mais
  dix allers-retours durent exactement autant que sur la Terre.

  LIMITE : sur la Lune, on ne peut pas lâcher la masse de plus de 3,5 cm. Lâchée de plus
  loin, elle remonterait au-dessus de la position où le ressort n'est plus étiré.
-->
<script>
  import BancDeMesure from "../../composants/BancDeMesure.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Admis from "../../composants/Admis.svelte";
  import { enTexte } from "../../lib/valeurs.js";
  import {
    AMPLITUDE_MAX_SUR_LA_LUNE, ADMIS_TERRE_LUNE,
    creerOscillateurSurLaLune, creerDuree, creerPesanteurLunaire
  } from "./donnees.js";

  // Ce que le composant parent nous donne :
  //   dureeSurLaTerre : une des durées mesurées sur la Terre dans la scène 2, pour comparer ;
  //   auRevenir       : la fonction à appeler pour revenir à la scène 2.
  let { dureeSurLaTerre, auRevenir } = $props();

  const oscillateur = creerOscillateurSurLaLune();
  const pesanteurLunaire = creerPesanteurLunaire();

  // ---- L'état -----------------------------------------------------------------
  let duree = $state(null);           // la durée lue sur la Lune, une fois la mesure faite
  let enMouvement = $state(false);
  let numeroDuBanc = $state(1);

  let consigne = $derived.by(() => {
    if (enMouvement) {
      return "Sur la Lune, la masse oscille autour d'une position de repos bien plus haute " +
        "que sur la Terre. Le chronomètre compte dix allers-retours.";
    }
    if (duree === null) {
      return "Le même ressort et la même masse, sur la Lune. La masse y pèse six fois moins : " +
        "sa position de repos est remontée. Tire-la vers le bas et lâche-la, comme sur la Terre.";
    }
    return "Sur la Lune : " + enTexte(duree) + " pour dix allers-retours. Sur la Terre : " +
      enTexte(dureeSurLaTerre) + ". La pesanteur a changé la position de repos, pas la durée " +
      "des allers-retours : ce qui ramène la masse ne dépend que de son écart à cette position.";
  });

  // La mesure est finie : la durée est une valeur lue au chronomètre.
  function fin(resultat) {
    enMouvement = false;
    duree = creerDuree("L", resultat.duree);
  }

  function refaire() {
    duree = null;
    numeroDuBanc = numeroDuBanc + 1;
  }
</script>

<div class="ecran">
  <p class="ecran-consigne consigne" aria-live="polite">{consigne}</p>

  {#key numeroDuBanc}
    <BancDeMesure {oscillateur}
                  amplitudeMax={AMPLITUDE_MAX_SUR_LA_LUNE}
                  peutTirer={duree === null}
                  auDepart={() => { enMouvement = true; }}
                  auBout={fin}>
      <p class="lieu">Sur la Lune</p>
      <ValeurAffichee valeur={pesanteurLunaire} />
      {#if duree !== null}
        <ValeurAffichee valeur={duree} />
        <ValeurAffichee valeur={dureeSurLaTerre} />
      {/if}
    </BancDeMesure>
  {/key}

  <div class="ecran-panneau">
    {#if duree !== null}
      <button class="bouton-secondaire" onclick={refaire}>Refaire la mesure</button>
    {/if}
    {#if !enMouvement}
      <button class="bouton-principal" onclick={auRevenir}>Revenir aux mesures</button>
    {/if}
    <Admis phrases={ADMIS_TERRE_LUNE} />
  </div>
</div>

<style>
  .consigne {
    min-height: 118px;
  }

  .lieu {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    text-align: center;
  }
</style>
