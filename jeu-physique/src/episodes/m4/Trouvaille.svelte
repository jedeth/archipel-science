<!--
  ÉPISODE M4 — ÉTAPE 9 : « TROUVAILLE »
  =====================================
  LIGNE-MESURE.md, 6.1, étape 9 : « conique, parabole, ellipse, hyperbole, foyer,
  directrice, sommet. »

  Règle 9 du cadrage : les noms viennent à la fin, quand le joueur sait déjà ce qu'ils
  désignent. Chaque encadré relie un nom à une scène que le joueur vient de jouer.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import { PASTILLES, TROIS_MOTS } from "./histoire.js";

  let { auContinuer } = $props();
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>

  <div class="ecran-encadre nom">
    <p class="mot">Des coniques</p>
    <p>Les courbes que le mur dessine en coupant le cône de lumière s'appellent des <strong>coniques</strong> : des courbes du cône.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Ellipse, parabole, hyperbole</p>
    <p>Avant 65°, les ovales qui se referment sont des <strong>ellipses</strong> ; le rond en est une, toute particulière.</p>
    <p>À 65° tout juste, la courbe à part est une <strong>parabole</strong> : c'est elle que tu as tracée à la ficelle.</p>
    <p>Après 65°, les courbes grandes ouvertes sont des <strong>hyperboles</strong>.</p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Foyer, directrice, sommet</p>
    <p>La punaise est le <strong>foyer</strong> de la parabole ; la droite du bas, sa <strong>directrice</strong> ; le creux, son <strong>sommet</strong>. Chaque point de la parabole est aussi loin du foyer que de la directrice.</p>
    <Formule latex={"y = \\dfrac{x^{2}}{4f}"} bloc />
    <p>Dans la formule, f est la distance du sommet au foyer. C'est au foyer qu'il fallait mettre l'ampoule.</p>
  </div>

  <h3>D'où viennent ces mots ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as pastille (pastille.terme)}
      <div class="pastille"><dt>{pastille.terme}</dt><dd>{pastille.origine}</dd></div>
    {/each}
  </dl>
  <p class="trois-mots">{TROIS_MOTS}</p>
  <p class="source">Étymologie relevée dans le Trésor de la langue française et le dictionnaire de l'Académie.</p>

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
  </div>
</div>

<style>
  .trouvaille { padding: 4px 12px 24px 12px; }
  h2 { margin: 8px 0; font-size: 19px; }
  h3 { margin: 16px 0 6px 0; font-size: 16px; }
  .nom { margin-bottom: 10px; }
  .nom p { margin: 0 0 6px 0; }
  .mot { font-weight: 700; font-size: 16px; }
  .pastilles { margin: 0; }
  .pastille { margin-bottom: 8px; padding: 8px 10px; border-radius: 10px; background: var(--carte); border: 1px solid var(--trait); }
  .pastille dt { font-weight: 700; }
  .pastille dd { margin: 2px 0 0 0; font-size: 14px; }
  .trois-mots { margin: 8px 0; font-size: 14px; }
  .source { font-size: 12px; color: var(--encre-douce); }
</style>
