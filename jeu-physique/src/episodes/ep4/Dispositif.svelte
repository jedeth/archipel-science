<!--
  ÉPISODE 4 — ÉTAPE « DISPOSITIF »
  ================================
  Matrice d'un épisode, étape 2 : « le montage est montré en image et décrit (comment il est
  tenu, dans quel sens il bouge, qui agit dessus). Ce qu'on néglige est annoncé. »
  Le scénario (EPISODES-4-5.md, étape 2) ajoute le geste vécu : la valve d'une roue de vélo
  éclairée de côté. Le montage est montré immobile : rien n'a encore été lâché.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import BancOmbre from "./BancOmbre.svelte";
  import { ADMIS_DU_MONTAGE } from "./donnees.js";

  let { auContinuer } = $props();
</script>

<div class="ecran dispositif">
  <h2>Le montage</h2>

  <BancOmbre t={0} vitesse={1} />

  <p>
    À gauche, le ressort souple des épisodes 2 et 3a et sa masse de 100 g, devant un mur
    clair, avec la règle. À droite, un disque vertical tourne à vitesse constante, entraîné
    par un petit moteur. Un plot rouge est fixé sur son bord, à 4 cm de l'axe.
  </p>
  <p>
    Une lampe, placée loin sur le côté, éclaire le disque à l'horizontale. L'ombre du plot
    tombe sur le mur, juste à côté de la masse.
  </p>
  <p class="geste">
    <strong>À refaire chez toi :</strong> retourne un vélo, fais tourner une roue, et
    éclaire la valve avec une lampe de poche posée loin, sur le côté. Sur le mur, l'ombre
    de la valve ne tourne pas : elle monte et descend.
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
