<!--
  COMPOSANT « CHRONOMÈTRE »
  =========================
  Affiche le temps d'une mesure, au centième de seconde, et le nombre d'allers-retours
  déjà faits. Il ne mesure rien lui-même : il montre ce qu'on lui donne.
  (C'est l'horloge de la scène qui fait avancer le temps, voir src/lib/horloge.svelte.js.)

  CADRAGE.md : « c'est l'application qui chronomètre ; le joueur choisit, parie et lit
  la mesure ».

  Utilisation :
    <Chronometre temps={horloge.etat.temps} allersRetours={3} total={10} />
-->
<script>
  import { formaterNombre } from "../lib/valeurs.js";
  import { lireChronometre } from "../lib/temps.js";

  let {
    temps = 0,              // le temps à afficher, en secondes
    allersRetours = null,   // combien d'allers-retours sont faits ; null : on ne l'affiche pas
    total = 10,             // combien il en faut pour finir la mesure
    enMarche = false        // le chronomètre tourne-t-il ? (change seulement sa couleur)
  } = $props();
</script>

<!-- Pas d'aria-live ici : le temps change 60 fois par seconde, un lecteur d'écran
     ne doit pas essayer de l'annoncer à chaque fois. -->
<div class="chronometre" class:en-marche={enMarche}>
  <span class="temps">{formaterNombre(lireChronometre(temps), 2)}<span class="unite"> s</span></span>
  {#if allersRetours !== null}
    <span class="compte">aller-retour {Math.min(allersRetours, total)} sur {total}</span>
  {/if}
</div>

<style>
  .chronometre {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 6px 10px;
    border: 2px solid var(--trait);
    border-radius: 10px;
    background: var(--carte);
  }

  /* Pendant la mesure, le cadre prend la couleur des valeurs lues : on est en train de lire. */
  .chronometre.en-marche {
    border-color: var(--lue);
  }

  .temps {
    font-size: 26px;
    font-weight: 700;
    /* tabular-nums : tous les chiffres ont la même largeur. Sans cela, le nombre
       « tremblerait » de gauche à droite à chaque centième. */
    font-variant-numeric: tabular-nums;
  }

  .unite {
    font-size: 16px;
    font-weight: 600;
  }

  .compte {
    font-size: 12px;
    color: var(--encre-douce);
    font-variant-numeric: tabular-nums;
  }
</style>
