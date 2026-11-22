<!--
  ÉPISODE V6 — ÉTAPE 7 : « FRESNEL » (troisième temps de l'enquête)
  =================================================================
  LIGNE-ONDES.md, 6, V6 : « Paris, 1819 : Fresnel remporte le prix de l'Académie. Poisson
  avait tiré de sa théorie une conséquence qu'il jugeait absurde ; elle s'est trouvée vraie. »

  Le joueur est mis à la place des juges. Poisson a calculé qu'au centre de l'ombre d'un
  petit disque, la théorie de Fresnel prévoit un point BRILLANT. Absurde ? Le joueur donne
  son avis, puis fait l'expérience, comme Arago : le point est là.

  CE QUE L'ÉTAPE ENSEIGNE. Une théorie se juge à ses prévisions, surtout aux plus
  surprenantes. Celle-ci avait été tirée par un adversaire, pour la réfuter.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import OmbreDuDisque from "./OmbreDuDisque.svelte";
  import { REPONSES_SUR_POISSON, RAPPEL_SUR_POISSON, ADMIS_DE_FRESNEL } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  let avis = $state(null);              // l'avis du joueur sur la prévision de Poisson, ou null
  let fait = $state(false);             // l'expérience est-elle faite ?
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Paris, 1819. L'Académie des sciences met au concours l'étude de la lumière qui s'étale
    au bord des objets. Augustin Fresnel envoie un mémoire où tout se calcule en traitant la
    lumière comme une onde. L'un des juges, Siméon Denis Poisson, pousse le calcul jusqu'au
    bout : au centre de l'ombre d'un petit disque, la théorie prévoit un point brillant.
    <strong>Un point de lumière au milieu d'une ombre : qu'en penses-tu ?</strong>
  </div>

  <OmbreDuDisque tache={fait} />

  <div class="ecran-panneau">
    <Choix reponses={REPONSES_SUR_POISSON} choisie={avis} bloque={avis !== null} enColonne auChoisir={(reponse) => { avis = reponse; }} />
    {#if avis !== null && !fait}
      <button class="bouton-principal" onclick={() => { fait = true; }}>Faire l'expérience, comme Arago</button>
    {/if}
    {#if fait}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">
        {RAPPEL_SUR_POISSON[avis.id]} François Arago, qui préside les juges, éclaire un
        petit disque : au centre de l'ombre, le point brillant est là. Fresnel reçoit le
        prix.
      </p>
      <p class="ecran-encadre">
        Pourquoi ce point ? Du bord du disque au centre de l'ombre, tous les chemins ont
        la même longueur. Toutes les flèches y arrivent alignées : elles s'ajoutent. Une
        prévision que l'on croyait absurde, tirée par un adversaire, et qui se vérifie :
        c'est la meilleure preuve qu'une théorie puisse recevoir.
      </p>
      <Admis phrases={ADMIS_DE_FRESNEL} />
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {/if}
  </div>
</div>
