<!--
  ÉPISODE M5 — ÉTAPE 2 : « DISPOSITIF »
  =====================================
  LIGNE-MESURE.md, 7.1, étape 2 : « un cercle de rayon R, une corde entre deux points du
  cercle, un rapporteur. »

  Le joueur ouvre l'angle entre les deux rayons, du doigt ou avec deux boutons, de 7,5° en
  7,5°. La corde s'allonge. Il doit aller jusqu'au demi-tour (la corde est alors le
  diamètre), puis il peut continuer.

  PRÉCAUTION : la consigne ne change pas pendant que le doigt ouvre l'angle, pour que le
  dessin ne saute pas sous lui.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Cercle from "./Cercle.svelte";
  import { PAS_DE_LA_TABLE, ADMIS_DU_DISPOSITIF, creerRayon, creerAngle, creerCorde } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  let angle = $state(30);                        // l'angle au centre, en degrés
  let demiTourVu = $state(false);                // le joueur a-t-il ouvert l'angle jusqu'à 180° ?

  // Les valeurs affichées, avec leur origine. $derived : recalculées quand l'angle change.
  const rayon = creerRayon();
  let valeurDeLAngle = $derived(creerAngle(angle));
  let valeurDeLaCorde = $derived(creerCorde(valeurDeLAngle, rayon));

  // Règle l'angle, sans sortir de 0° à 180°.
  function regler(degres) {
    angle = Math.min(180, Math.max(0, degres));
    if (angle === 180) { demiTourVu = true; }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Un cercle, deux rayons, et une corde tendue entre leurs bouts. L'arc vert montre l'angle
    entre les deux rayons.
    <strong>Ouvre l'angle jusqu'au demi-tour : tire le point rouge, ou touche les boutons.</strong>
  </div>

  <Cercle {angle} pas={PAS_DE_LA_TABLE} auTourner={regler}
          description="Un cercle, deux rayons qui font un angle de {String(angle).replace('.', ',')} degrés, et la corde qui joint leurs bouts." />

  <div class="ecran-panneau">
    <div class="boutons">
      <button class="bouton-secondaire" disabled={angle <= 0} onclick={() => regler(angle - PAS_DE_LA_TABLE)}>Fermer de 7,5°</button>
      <button class="bouton-secondaire" disabled={angle >= 180} onclick={() => regler(angle + PAS_DE_LA_TABLE)}>Ouvrir de 7,5°</button>
    </div>
    <div class="valeurs">
      <ValeurAffichee valeur={rayon} />
      <ValeurAffichee valeur={valeurDeLAngle} />
      <ValeurAffichee valeur={valeurDeLaCorde} />
    </div>
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
    <p class="ecran-note constat" aria-live="polite">
      {#if angle === 180}
        Au demi-tour, la corde traverse tout le cercle : c'est le diamètre, deux fois le rayon.
      {:else if angle === 0}
        Les deux rayons se touchent : il n'y a plus de corde.
      {:else}
        Plus l'angle s'ouvre, plus la corde est longue.
      {/if}
    </p>
    {#if demiTourVu}
      <Admis phrases={ADMIS_DU_DISPOSITIF} />
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {/if}
  </div>
</div>

<style>
  .boutons { display: flex; gap: 10px; justify-content: center; }
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  /* min-height : la phrase change de longueur ; on lui réserve deux lignes. */
  .constat { min-height: 2.8em; }
</style>
