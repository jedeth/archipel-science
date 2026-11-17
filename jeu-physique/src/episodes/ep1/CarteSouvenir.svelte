<!--
  ÉPISODE 1 — ÉTAPE « CARTE SOUVENIR »
  ====================================
  Matrice d'un épisode, étape 10 : « l'anecdote, son image sourcée, parfois un « vrai ou
  légende ? » ». CADRAGE.md : « l'anagramme déchiffrée, ut tensio, sic vis, révélée en
  1678. Image : la planche des ressorts du traité de 1678. Carte « vrai ou légende ? » :
  aucun portrait authentifié de Hooke n'est connu. »

  RÈGLE : « une anecdote porte toujours un calcul ou une idée ». Ici, la phrase latine
  EST la loi que le joueur vient d'établir : telle extension, telle force.

  L'IMAGE n'est pas encore intégrée : son emplacement est réservé, et le registre des
  crédits (CREDITS-IMAGES.md) dit laquelle chercher. Aucune image n'est montrée sans que
  sa licence ait été vérifiée.

  Les faits et leurs sources sont rangés dans histoire.js.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import { ANAGRAMME, SOLUTION, TRADUCTION, SAVANT, VRAI_OU_LEGENDE, SOURCES } from "./histoire.js";

  // auContinuer : la fonction à appeler pour passer à la dernière étape.
  let { auContinuer } = $props();

  // Le message est-il déchiffré ? La réponse au « vrai ou légende ? » est-elle donnée ?
  let dechiffre = $state(false);
  let avis = $state(null);

  const AVIS = [
    { id: "vrai", texte: "Vrai" },
    { id: "legende", texte: "Légende" }
  ];
</script>

<div class="ecran carte-souvenir">
  <h2>Carte souvenir</h2>

  <div class="carte">
    <p class="date">Londres, 1676 — 1678</p>

    <!-- Avant : les lettres mélangées. Après : la phrase latine. -->
    <p class="message" class:dechiffre>{dechiffre ? SOLUTION : ANAGRAMME}</p>

    {#if !dechiffre}
      <p>
        Les quatorze lettres du début. Tu sais maintenant ce qu'elles cachent : tu l'as
        mesuré, puis écrit en formule.
      </p>
      <div class="ecran-panneau">
        <button class="bouton-principal" onclick={() => { dechiffre = true; }}>Remettre les lettres en ordre</button>
      </div>
    {:else}
      <p class="traduction">« {TRADUCTION} »</p>
      <p>
        Deux ans après son message codé, {SAVANT.nom} en donne la clé, dans un livre sur
        les ressorts. Ce sont bien les mêmes lettres : c, e, trois i, n, o, trois s, deux t,
        u et v. Et c'est bien ta loi : quand l'extension double, la force double.
      </p>
      <div class="formule"><Formule latex={"F = k \\, x"} bloc /></div>

      <!-- L'emplacement de l'image, en attendant qu'elle soit intégrée. -->
      <div class="image-a-venir">
        Image à intégrer : la planche des ressorts du livre de 1678
        (voir CREDITS-IMAGES.md).
      </div>
    {/if}
  </div>

  {#if dechiffre}
    <div class="carte">
      <p class="titre-vol">Vrai ou légende ?</p>
      <p class="affirmation">« {VRAI_OU_LEGENDE.affirmation} »</p>
      <!-- Une fois l'avis donné, il est bloqué : on ne répond qu'une fois. -->
      <Choix reponses={AVIS} choisie={avis} bloque={avis !== null}
             auChoisir={(reponse) => { avis = reponse; }} />
      {#if avis !== null}
        <p class="verdict">
          {avis.id === VRAI_OU_LEGENDE.reponse ? "Légende, en effet." : "Légende, plutôt."}
          {VRAI_OU_LEGENDE.explication}
        </p>
      {/if}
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

    {#if avis !== null}
      <div class="ecran-panneau">
        <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
      </div>
    {/if}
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

  .message {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 26px;
    font-style: italic;
    text-align: center;
    letter-spacing: 0.12em;   /* les lettres mélangées sont écartées les unes des autres */
  }

  .message.dechiffre {
    letter-spacing: 0.02em;
    font-weight: 700;
  }

  .traduction {
    text-align: center;
    font-size: 17px;
  }

  .formule {
    margin: 6px 0 10px 0;
    font-size: 24px;
  }

  .image-a-venir {
    padding: 18px 10px;
    border: 2px dashed var(--trait);
    border-radius: 10px;
    font-size: 13px;
    color: var(--encre-douce);
    text-align: center;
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
