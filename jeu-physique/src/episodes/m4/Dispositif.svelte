<!--
  ÉPISODE M4 — ÉTAPE 2 : « DISPOSITIF »
  =====================================
  LIGNE-MESURE.md, 6.1, étape 2 : « une lampe de poche éclaire un mur. Le faisceau est un
  cône de lumière, le mur est le plan qui le coupe. Ce qu'on néglige : "ici, le faisceau est
  un cône parfait, au bord net". »

  Le joueur découvre le dessin à deux vues (de profil, et le mur de face), allume la lampe,
  puis l'approche et l'éloigne du mur : la tache reste ronde, mais elle change de taille.
  C'est ce qui montre que le faisceau s'élargit comme un cône.

  La lampe n'est pas encore penchée : ce sera la manipulation.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import VueDeLaLampe from "./VueDeLaLampe.svelte";
  import { DISTANCES, DISTANCE_DE_DEPART, ADMIS_DU_DISPOSITIF, creerDistanceAuMur, creerDiametreDeLaTache } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  let allumee = $state(false);                               // la lampe est-elle allumée ?
  // Le numéro de la distance choisie dans la liste DISTANCES (0 : la plus courte).
  let rang = $state(DISTANCES.indexOf(DISTANCE_DE_DEPART));
  let aBouge = $state(false);                                // le joueur a-t-il déplacé la lampe ?

  // $derived : recalculé tout seul quand « rang » change.
  let distance = $derived(DISTANCES[rang]);
  let valeurDeLaDistance = $derived(creerDistanceAuMur(distance));
  let diametre = $derived(creerDiametreDeLaTache(valeurDeLaDistance));

  // Approche ou éloigne la lampe d'un cran. « sens » vaut −1 (plus près) ou +1 (plus loin).
  function deplacer(sens) {
    const nouveau = rang + sens;
    if (nouveau < 0 || nouveau >= DISTANCES.length) { return; }
    rang = nouveau;
    aBouge = true;
  }
</script>

<div class="ecran">
  <!-- La consigne ne change pas de hauteur quand on touche les boutons : le dessin ne saute pas. -->
  <div class="ecran-consigne">
    Une pièce sombre, une lampe de poche, un mur. À gauche, la scène vue de profil ; à
    droite, le mur vu de face.
    <strong>Allume la lampe, puis approche-la et éloigne-la du mur.</strong>
  </div>

  <!-- Le dessin : à deux vues ou en volume, au choix du joueur (essai du 22 novembre 2026). -->
  <VueDeLaLampe inclinaison={0} {distance} {allumee} />

  <div class="ecran-panneau">
    {#if !allumee}
      <button class="bouton-principal" onclick={() => { allumee = true; }}>Allumer la lampe</button>
    {:else}
      <div class="boutons">
        <button class="bouton-secondaire" disabled={rang === 0} onclick={() => deplacer(-1)}>Plus près</button>
        <button class="bouton-secondaire" disabled={rang === DISTANCES.length - 1} onclick={() => deplacer(1)}>Plus loin</button>
      </div>
      <div class="valeurs">
        <ValeurAffichee valeur={valeurDeLaDistance} />
        <ValeurAffichee valeur={diametre} />
      </div>
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
      <p class="ecran-encadre" aria-live="polite">
        {#if !aBouge}
          La tache est ronde : la lampe vise le mur bien en face.
        {:else}
          La tache reste ronde, mais plus le mur est loin, plus elle est grande. Le faisceau
          s'élargit en s'éloignant de la lampe : c'est un cône de lumière, et le mur le coupe.
        {/if}
      </p>
      {#if aBouge}
        <Admis phrases={ADMIS_DU_DISPOSITIF} />
        <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .boutons { display: flex; gap: 10px; justify-content: center; }
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
</style>
