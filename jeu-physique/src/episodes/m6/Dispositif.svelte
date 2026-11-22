<!--
  ÉPISODE M6 — ÉTAPE 2 : « DISPOSITIF »
  =====================================
  LIGNE-MESURE.md, 8.2, étape 2 : « un monocorde, une corde tendue sur une planche, un
  chevalet mobile ; la fréquence est mesurée pour le joueur et c'est annoncé (décision 13).
  Ce qu'on néglige : "ici, la corde est parfaitement souple". »

  Le joueur découvre l'instrument : il pince la corde entière, entend la note, et lit sa
  fréquence. Puis il déplace le chevalet une première fois et pince de nouveau : la note
  change. Les mesures en règle viennent à l'étape suivante.

  PRÉCAUTION : la consigne ne change pas pendant que le doigt déplace le chevalet.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Monocorde from "./Monocorde.svelte";
  import { jouerNote } from "./son.js";
  import { LONGUEUR_A_VIDE, ADMIS_DU_DISPOSITIF, placerLeChevalet, mesurerLaFrequence, creerLongueur, creerFrequence } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  // Combien de temps la corde est dessinée en train de vibrer, en millisecondes.
  const DUREE_DE_LA_VIBRATION = 700;

  let longueur = $state(LONGUEUR_A_VIDE);        // la longueur qui vibre, en centimètres
  let vibre = $state(false);                     // la corde est-elle dessinée en train de vibrer ?
  // La dernière fréquence mesurée, avec la longueur à laquelle elle a été mesurée. null : rien encore.
  // $state.raw : on remplace l'objet entier à chaque mesure.
  let mesure = $state.raw(null);
  let pinceeAVide = $state(false);               // la corde entière a-t-elle été pincée ?
  let pinceeRaccourcie = $state(false);          // … et une corde raccourcie ?

  // Les valeurs affichées, avec leur origine.
  let valeurDeLaLongueur = $derived(creerLongueur(longueur));
  // La fréquence n'est affichée que si elle a été mesurée pour la longueur actuelle.
  let frequenceAffichee = $derived(mesure !== null && mesure.longueur === longueur ? creerFrequence(mesure.frequence) : null);

  function glisser(centimetres) {
    longueur = placerLeChevalet(centimetres);
  }

  // Le joueur pince la corde : elle vibre un instant, le téléphone joue la note, et
  // l'application mesure la fréquence.
  function pincer() {
    const frequence = mesurerLaFrequence(longueur);
    jouerNote(frequence);
    mesure = { longueur: longueur, frequence: frequence };
    if (longueur === LONGUEUR_A_VIDE) { pinceeAVide = true; } else { pinceeRaccourcie = true; }
    vibre = true;
    // setTimeout : « dans tant de millisecondes, fais ceci ». Ici : arrêter le dessin de la vibration.
    setTimeout(() => { vibre = false; }, DUREE_DE_LA_VIBRATION);
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Un monocorde : une corde tendue sur une planche, et un chevalet rouge qui glisse dessous.
    Seule vibre la partie de la corde à gauche du chevalet.
    <strong>Pince la corde entière. Puis déplace le chevalet, et pince de nouveau.</strong>
  </div>

  <Monocorde {longueur} {vibre} auGlisser={glisser}
             description="Un monocorde. La partie de la corde qui vibre mesure {String(longueur).replace('.', ',')} centimètres." />

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={pincer}>Pincer la corde</button>
    <div class="valeurs">
      <ValeurAffichee valeur={valeurDeLaLongueur} />
      {#if frequenceAffichee !== null}<ValeurAffichee valeur={frequenceAffichee} />{/if}
    </div>
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
    <p class="ecran-note constat" aria-live="polite">
      {#if !pinceeAVide && !pinceeRaccourcie}
        La corde est au repos.
      {:else if !pinceeRaccourcie}
        110 allers-retours par seconde : la corde entière donne un La grave. Déplace maintenant le chevalet.
      {:else if frequenceAffichee === null}
        Le chevalet a bougé : pince la corde pour mesurer la nouvelle note.
      {:else}
        La fréquence se compte en hertz (Hz) : le nombre d'allers-retours de la corde en une seconde.
      {/if}
    </p>
    {#if pinceeAVide && pinceeRaccourcie}
      <Admis phrases={ADMIS_DU_DISPOSITIF} />
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {/if}
  </div>
</div>

<style>
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; min-height: 44px; }
  /* min-height : la phrase change de longueur ; on lui réserve deux lignes. */
  .constat { min-height: 2.8em; }
</style>
