<!--
  ÉPISODE 5a — ÉTAPE « DISPOSITIF »
  =================================
  CADRAGE.md, épisode 5 : « un ressort horizontal fixé à un mur, une masse posée sur une
  table parfaitement glissante. Idéalisation annoncée : pas de frottement, et la pesanteur
  n'intervient pas dans le mouvement. » Le geste vécu : le ressort d'un stylo à bille.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import BancHorizontal from "./BancHorizontal.svelte";
  import { ADMIS_DU_MONTAGE } from "./donnees.js";

  let { auContinuer } = $props();
</script>

<div class="ecran dispositif">
  <h2>Le montage</h2>

  <BancHorizontal ecart={0} />

  <p>
    Le ressort souple des épisodes précédents est maintenant couché sur une table, et fixé
    au mur. Au bout, la masse de 100 g. La table est parfaitement glissante : rien ne
    freine la masse. Une règle part du mur ; la position de repos, où le ressort n'est ni
    étiré ni comprimé, se lit à 20 cm.
  </p>
  <p>
    Pourquoi coucher le ressort ? Debout, la pesanteur s'en mêlait. Couché, la table porte
    la masse : la pesanteur ne joue plus aucun rôle dans le va-et-vient.
  </p>
  <p class="geste">
    <strong>Un geste que tu connais :</strong> pousse le ressort d'un stylo à bille entre
    deux doigts. Plus tu l'enfonces, plus il résiste. Garde cette sensation en tête.
  </p>

  <Admis phrases={ADMIS_DU_MONTAGE} />

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
  </div>
</div>

<style>
  .dispositif {
    padding: 4px 14px 24px 14px;
    font-size: 15px;
  }

  h2 {
    margin: 8px 0;
    font-size: 19px;
  }

  .geste {
    padding: 8px 10px;
    border-radius: 8px;
    background: var(--carte);
    border: 1px solid var(--trait);
  }
</style>
