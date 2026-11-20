<!--
  ÉPISODE 6a — ÉTAPE « DISPOSITIF »
  =================================
  EPISODE-6-PENDULE.md : « une petite bille lourde suspendue à un fil fin de longueur L,
  accroché à un point fixe. On l'écarte un peu de la verticale et on la lâche.
  Idéalisations annoncées. Version à refaire chez soi : une clé au bout d'une ficelle. »
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import PendulePlein from "./PendulePlein.svelte";
  import { ADMIS_DU_MONTAGE } from "./donnees.js";

  let { auContinuer } = $props();
</script>

<div class="ecran dispositif">
  <h2>Le pendule</h2>

  <PendulePlein longueur={25} angle={5} masse={100} />

  <p>
    Une petite bille lourde pend au bout d'un fil fin, accroché à un point fixe. La règle, à
    gauche, mesure la longueur du fil, du point d'attache au centre de la bille. Le petit
    rapporteur, sous le point d'attache, mesure l'écart.
  </p>
  <p>
    On écarte la bille de la verticale, on la lâche : elle va et vient. La verticale est sa
    position de repos ; elle fait demi-tour aux extrémités.
  </p>
  <p class="geste">
    <strong>À refaire chez toi :</strong> une clé au bout d'une ficelle de 25 cm, puis de 1 m.
    Compte dix allers-retours avec le chronomètre du téléphone : environ 10 s avec 25 cm,
    environ 20 s avec 1 m.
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
