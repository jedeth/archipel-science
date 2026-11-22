<!--
  ÉPISODE M1 — ÉTAPE 7, PHASE 7.3 : « LE GESTE : ISOLER c, PUIS ISOLER b »
  ========================================================================
  LIGNE-MESURE.md, 3.4, phase 7.3 :
    - isoler c : prendre la racine des deux membres. L'application demande : « c est une
      longueur : peut-elle être négative ? ». « Non » ajoute au bloc des admis : « une
      longueur est positive ». Si le joueur répond « oui », la conséquence est montrée :
      Giac, à qui on ne dit rien du signe de c, rend deux réponses ;
    - isoler b : retrancher a² des deux membres, puis prendre la racine. La mauvaise
      réponse classique, b = c − a, est essayée sur le triangle 3, 4, 5.

  Les gestes se font par choix, vérifiés par Giac, avec le composant GestesGuides de
  l'épisode 5b (décision de Jérôme du 20 novembre 2026).

  La scène avance en quatre temps : "c", "signe", "b", "fini".
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import GestesGuides from "../ep5b/GestesGuides.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import {
    DEPART_DE_LA_FORMULE, GESTES_POUR_ISOLER_C, GESTES_POUR_ISOLER_B, REPONSES_DU_SIGNE, ADMIS_DE_LA_FORMULE
  } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("c");
  // GestesGuides prévient quand le dernier geste est fait. On laisse alors le joueur lire
  // l'explication de ce geste ; c'est un bouton qui fait passer au temps suivant.
  let gestesFinis = $state(false);
  let signe = $state(null);                 // la réponse à « c peut-elle être négative ? »
  let deuxReponses = $state(false);         // Giac a-t-il bien rendu deux réponses ?
  let occupe = $state(false);

  // Le joueur répond à la question du signe.
  async function repondre(reponse) {
    signe = reponse;
    deuxReponses = false;
    if (reponse.id !== "oui") { return; }
    // « Oui » : on pose la question à Giac sans rien lui dire du signe de c, et on regarde
    // s'il rend bien deux réponses (deux fois le mot « sqrt », la racine carrée).
    occupe = true;
    try {
      const reponseDeGiac = await demanderAGiac("solve(a^2+b^2=c^2,c)");
      // split découpe un texte à chaque « sqrt » : deux « sqrt » donnent trois morceaux.
      deuxReponses = reponseDeGiac.split("sqrt").length >= 3;
    } catch (erreur) {
      deuxReponses = false;
    }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "c"}
      Le scribe connaît les deux petits côtés et cherche le plus long.
      <strong>Isole c : choisis le geste qui le laisse seul.</strong>
    {:else if phase === "signe"}
      Le carré de c vaut a² + b².
      <strong>c est une longueur : peut-elle être négative ?</strong>
    {:else if phase === "b"}
      Parfois, c'est un petit côté qui manque : le scribe connaît c et a.
      <strong>Repars de la formule, et isole b.</strong>
    {:else}
      <strong>Ton carnet a maintenant deux formules</strong>, selon le côté qui manque.
    {/if}
  </div>

  {#if phase === "c"}
    <GestesGuides depart={DEPART_DE_LA_FORMULE} etapes={GESTES_POUR_ISOLER_C} auFinir={() => { gestesFinis = true; }} />
    {#if gestesFinis}
      <div class="ecran-panneau">
        <button class="bouton-principal" onclick={() => { phase = "signe"; gestesFinis = false; }}>Continuer</button>
      </div>
    {/if}

  {:else if phase === "signe"}
    <Formule latex={"c = \\sqrt{a^{2} + b^{2}}"} bloc />
    <div class="ecran-panneau">
      <Choix reponses={REPONSES_DU_SIGNE} choisie={signe} bloque={occupe || (signe !== null && signe.id === "non")} auChoisir={repondre} />
      {#if signe !== null && signe.id === "oui" && !occupe}
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
        <div class="ecran-encadre detour" aria-live="polite">
          <Formule latex={"c = \\sqrt{a^{2} + b^{2}} \\quad \\text{ou} \\quad c = -\\sqrt{a^{2} + b^{2}}"} bloc />
          <p>
            {#if deuxReponses}Giac, à qui on ne dit rien du signe de c, rend deux réponses.{:else}Il y aurait alors deux réponses.{/if}
            Sur le triangle 3, 4, 5 : c = 5 ou c = −5, car (−5) × (−5) fait 25 aussi. Un côté
            de −5 carreaux n'existe pas.
          </p>
        </div>
        <p class="ecran-note">Touche l'autre réponse.</p>
      {:else if signe !== null && signe.id === "non"}
        <p class="ecran-encadre" aria-live="polite">
          Une longueur est positive : on l'admet, et il ne reste qu'une réponse. C'est noté
          dans « ce qu'on admet ».
        </p>
        <button class="bouton-principal" onclick={() => { phase = "b"; }}>Isoler b</button>
      {/if}
    </div>

  {:else if phase === "b"}
    <GestesGuides depart={DEPART_DE_LA_FORMULE} etapes={GESTES_POUR_ISOLER_B} auFinir={() => { gestesFinis = true; }} />
    {#if gestesFinis}
      <div class="ecran-panneau">
        <button class="bouton-principal" onclick={() => { phase = "fini"; gestesFinis = false; }}>Voir le carnet</button>
      </div>
    {/if}

  {:else}
    <div class="carnet">
      <Formule latex={"c = \\sqrt{a^{2} + b^{2}}"} bloc />
      <Formule latex={"b = \\sqrt{c^{2} - a^{2}}"} bloc />
    </div>
    <div class="ecran-panneau">
      <p class="ecran-encadre">
        La première donne le plus long côté. La seconde donne un petit côté quand on connaît
        l'autre et le plus long : c'est celle dont le scribe avait besoin.
      </p>
      <Admis phrases={ADMIS_DE_LA_FORMULE} />
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    </div>
  {/if}
</div>

<style>
  .carnet { margin: 8px 0; padding: 4px 8px; border-radius: 10px; background: var(--carte); border: 1px solid var(--trait); }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
  .detour p { margin: 6px 0 0 0; }
</style>
