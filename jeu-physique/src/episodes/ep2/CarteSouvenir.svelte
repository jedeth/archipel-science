<!--
  ÉPISODE 2 — ÉTAPE « CARTE SOUVENIR »
  ====================================
  Matrice d'un épisode, étape 10 : « l'anecdote, son image sourcée, parfois un « vrai ou
  légende ? » ». CADRAGE.md : « « vrai ou légende ? », le récit du lustre vient de Viviani,
  des décennies plus tard ; Galilée croyait le pendule parfaitement isochrone, Huygens l'a
  corrigé. Lien : le ressort spiral des montres, dont Hooke et Huygens se sont disputé
  l'invention en 1675. »

  RÈGLE : « une anecdote porte toujours un calcul ou une idée ». Ici, la carte revient sur
  le récit de l'accroche et le relie au contre-exemple que le joueur vient de mesurer :
  le pendule n'est pas vraiment isochrone, le ressort si.

  L'IMAGE n'est pas encore choisie : son emplacement est réservé, et le registre des
  crédits (CREDITS-IMAGES.md) dit ce qu'il faut chercher. Aucune image n'est montrée
  sans que sa licence ait été vérifiée.

  Les faits et leurs sources sont rangés dans histoire.js.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import {
    ANNEE_DU_LUSTRE, VRAI_OU_LEGENDE, CORRECTION_DE_HUYGENS, RESSORT_SPIRAL, SOURCES
  } from "./histoire.js";

  // auContinuer : la fonction à appeler pour passer à la dernière étape.
  let { auContinuer } = $props();

  // La réponse du joueur au « vrai ou légende ? », ou null.
  let avis = $state(null);

  const AVIS = [
    { id: "vrai", texte: "Vrai" },
    { id: "legende", texte: "Légende" }
  ];
</script>

<div class="ecran carte-souvenir">
  <h2>Carte souvenir</h2>

  <div class="carte">
    <p class="date">Pise, {ANNEE_DU_LUSTRE}</p>
    <p class="titre-vol">Vrai ou légende ?</p>
    <p class="affirmation">« {VRAI_OU_LEGENDE.affirmation} »</p>
    <!-- Une fois l'avis donné, il est bloqué : on ne répond qu'une fois. -->
    <Choix reponses={AVIS} choisie={avis} bloque={avis !== null}
           auChoisir={(reponse) => { avis = reponse; }} />
    {#if avis !== null}
      <p class="verdict">
        {avis.id === VRAI_OU_LEGENDE.reponse ? "Légende, sans doute." : "Légende, plutôt."}
        {VRAI_OU_LEGENDE.explication}
      </p>
    {/if}
  </div>

  {#if avis !== null}
    <div class="carte">
      <p class="date">{CORRECTION_DE_HUYGENS.annee} : le pendule corrigé</p>
      <p>{CORRECTION_DE_HUYGENS.texte}</p>

      <!-- L'emplacement de l'image, en attendant qu'elle soit choisie et intégrée. -->
      <div class="image-a-venir">
        Image à choisir pour cette carte (voir CREDITS-IMAGES.md).
      </div>
    </div>

    <div class="carte">
      <p class="date">{RESSORT_SPIRAL.annee} : le ressort entre dans les montres</p>
      <p>{RESSORT_SPIRAL.texte}</p>
    </div>

    <!-- Les sources, dans un bloc repliable. -->
    <details class="sources">
      <summary>Les sources de cette carte</summary>
      <ul>
        {#each SOURCES as source (source.affirmation)}
          <li>{source.affirmation} <em>{source.source}, consulté le {source.consulteLe}.</em></li>
        {/each}
      </ul>
    </details>

    <div class="ecran-panneau">
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    </div>
  {/if}
</div>

<style>
  .carte-souvenir {
    padding: 4px 12px 24px 12px;
  }

  h2 {
    margin: 8px 0;
    font-size: 19px;
  }

  /* Une carte : un cadre épais, comme une carte à collectionner. */
  .carte {
    margin-bottom: 12px;
    padding: 12px;
    border: 2px solid var(--admise);
    border-radius: 14px;
    background: var(--carte);
    font-size: 15px;
  }

  .carte p {
    margin: 0 0 8px 0;
  }

  .date {
    font-size: 13px;
    font-weight: 700;
    color: var(--admise);
  }

  .titre-vol {
    font-weight: 700;
    color: var(--admise);
  }

  .affirmation {
    font-style: italic;
  }

  .verdict {
    margin-top: 10px !important;
  }

  .image-a-venir {
    padding: 18px 10px;
    border: 2px dashed var(--trait);
    border-radius: 10px;
    font-size: 13px;
    color: var(--encre-douce);
    text-align: center;
  }

  .sources {
    margin-bottom: 12px;
    padding: 6px 10px;
    border-radius: 8px;
    background: var(--carte);
    font-size: 12px;
  }

  .sources summary {
    padding: 7px 0;
    font-weight: 700;
    color: var(--encre-douce);
    cursor: pointer;
  }

  .sources ul {
    margin: 4px 0;
    padding-left: 16px;
  }

  .sources li {
    margin-bottom: 6px;
  }
</style>
