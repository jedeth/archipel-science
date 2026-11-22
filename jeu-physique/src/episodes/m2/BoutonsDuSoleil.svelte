<!--
  ÉPISODE M2 — LES DEUX BOUTONS DU SOLEIL
  =======================================
  « Soleil plus haut » et « Soleil plus bas » : pour qui préfère toucher un bouton plutôt
  que faire glisser le Soleil avec le doigt. Chaque toucher fait un saut de 20 cm d'ombre
  du bâton (règle : sautDuSoleil, dans donnees.js).

  Utilisation :
    <BoutonsDuSoleil ombre={ombre} auRegler={(nouvelle) => { ombre = nouvelle; }} />
-->
<script>
  import { OMBRE_MIN, OMBRE_MAX, sautDuSoleil } from "./donnees.js";

  let {
    ombre,                 // la longueur de l'ombre du bâton, en mètres : elle dit où est le Soleil
    auRegler = () => {}    // appelée avec la nouvelle longueur d'ombre
  } = $props();
</script>

<div class="boutons">
  <span class="nom">Le Soleil :</span>
  <!-- disabled : le bouton est grisé quand le Soleil est déjà au bout de sa course.
       Monter le Soleil RACCOURCIT l'ombre : le sens est −1.
       aria-label : le nom complet du bouton, pour un lecteur d'écran ; à l'écran, le mot
       « Soleil » est écrit une seule fois, devant les deux boutons. -->
  <button class="bouton-secondaire" aria-label="Soleil plus haut" disabled={ombre <= OMBRE_MIN} onclick={() => auRegler(sautDuSoleil(ombre, -1))}>Plus haut</button>
  <button class="bouton-secondaire" aria-label="Soleil plus bas" disabled={ombre >= OMBRE_MAX} onclick={() => auRegler(sautDuSoleil(ombre, +1))}>Plus bas</button>
</div>

<style>
  /* Le nom, puis les deux boutons côte à côte, de même largeur. */
  .boutons { display: flex; align-items: center; gap: 10px; align-self: stretch; }
  .nom { flex: none; font-size: 14px; font-weight: 700; }
  .boutons button { flex: 1; }
</style>
