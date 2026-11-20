<!--
  ÉPISODE 6b — ÉTAPE « DISPOSITIF »
  =================================
  Le mur, le fil de 50 cm, la ligne CD tracée à la hauteur du lâcher, le second clou.
  Le geste vécu : un sac de courses pèse autant du bas jusqu'en haut (EPISODES-6-7.md, 6b).
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import PendulePlein from "../ep6a/PendulePlein.svelte";
  import { LONGUEUR, HAUTEUR_CD, ADMIS_DU_MONTAGE, angleDuLacher } from "./donnees.js";
  let { auContinuer } = $props();
</script>

<div class="ecran dispositif">
  <h2>Le mur de Galilée</h2>
  <PendulePlein longueur={LONGUEUR} angle={angleDuLacher(LONGUEUR, HAUTEUR_CD)} masse={100} ligneCD={HAUTEUR_CD} clou={20} />
  <p>
    Un fil de 50 cm, une petite bille. Sur le mur, une ligne horizontale, à la hauteur d'où
    l'on lâche la bille : Galilée l'appelle CD. Un second clou peut être planté sous le point
    d'attache, sur la verticale.
  </p>
  <p class="geste">
    <strong>Un geste que tu connais :</strong> soulève un sac de courses. Il pèse toujours
    autant, du bas jusqu'en haut. Rien à voir avec un élastique, qui résiste de plus en plus.
  </p>
  <p class="geste">
    <strong>À refaire chez toi :</strong> une clé au bout d'une ficelle de 50 cm, accrochée à
    une punaise sur un cadre de porte ; un crayon tenu à l'horizontale sous la punaise joue le
    clou. Un ruban adhésif collé à la hauteur du lâcher fait la ligne CD.
  </p>
  <Admis phrases={ADMIS_DU_MONTAGE} />
  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
  </div>
</div>

<style>
  .dispositif { padding: 4px 14px 24px 14px; font-size: 15px; }
  h2 { margin: 8px 0; font-size: 19px; }
  .geste { padding: 8px 10px; border-radius: 8px; background: var(--carte); border: 1px solid var(--trait); }
</style>
