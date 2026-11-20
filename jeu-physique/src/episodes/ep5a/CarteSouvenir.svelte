<!--
  ÉPISODE 5a — ÉTAPE « CARTE SOUVENIR »
  =====================================
  CADRAGE.md : « Émilie du Châtelet et les billes de 's Gravesande ; la profondeur quadruple
  quand la vitesse double. Bonus : le mot « énergie » au sens moderne date de Thomas Young,
  1807. » PROPOSITION DE CLAUDE : le « vrai ou légende ? » porte sur le ½ de Young, lu sur
  la page même de son livre (l'image de la carte).
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { ANNEE, ARGILE, DU_CHATELET, ORFFYREUS, VRAI_OU_LEGENDE, SOURCES } from "./histoire.js";

  let { auContinuer } = $props();

  let avis = $state(null);
  const AVIS = [
    { id: "vrai", texte: "Vrai" },
    { id: "legende", texte: "Légende" }
  ];
</script>

<div class="ecran carte-souvenir">
  <h2>Carte souvenir</h2>

  <div class="carte">
    <p class="date">Leyde, {ANNEE}</p>
    <p>{ARGILE.texte}</p>
    <p>{DU_CHATELET.texte}</p>
  </div>

  <div class="carte">
    <p class="titre-vol">Vrai ou légende ?</p>
    <p class="affirmation">« {VRAI_OU_LEGENDE.affirmation} »</p>
    <Choix reponses={AVIS} choisie={avis} bloque={avis !== null}
           auChoisir={(reponse) => { avis = reponse; }} />
    {#if avis !== null}
      <figure class="planche">
        <img src="images/young-1807-energy.jpg" width="900" height="292"
             alt="Un paragraphe imprimé en anglais, qui commence par « The term energy may be applied »." />
        <figcaption>
          « Le mot énergie peut s'appliquer, avec beaucoup de justesse, au produit de la masse
          d'un corps par le carré du nombre qui exprime sa vitesse. »
          <span class="credit">T. Young, Lectures on Natural Philosophy, Londres, 1807, p. 78. Wellcome Collection, domaine public.</span>
        </figcaption>
      </figure>
      <p class="verdict">
        <strong>{avis.id === VRAI_OU_LEGENDE.reponse ? "Légende, en effet." : "Légende : il manque quelque chose."}</strong>
        {VRAI_OU_LEGENDE.explication}
      </p>
    {/if}
  </div>

  {#if avis !== null}
    <div class="carte">
      <p class="date">Kassel, 1721 : la roue qui tourne toute seule</p>
      <p>{ORFFYREUS.texte}</p>
    </div>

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
  .carte-souvenir { padding: 4px 12px 24px 12px; }
  h2 { margin: 8px 0; font-size: 19px; }
  .carte { margin-bottom: 12px; padding: 12px; border: 2px solid var(--admise); border-radius: 14px; background: var(--carte); font-size: 15px; }
  .carte p { margin: 0 0 8px 0; }
  .date, .titre-vol { font-size: 13px; font-weight: 700; color: var(--admise); }
  .affirmation { font-style: italic; }
  .verdict { margin-top: 10px !important; }
  .planche { margin: 10px 0; text-align: center; }
  .planche img { width: 100%; height: auto; border: 1px solid var(--trait); border-radius: 6px; }
  .planche figcaption { margin-top: 6px; font-size: 13px; color: var(--encre-douce); }
  .planche .credit { display: block; margin-top: 3px; font-size: 11px; }
  .sources { margin-bottom: 12px; padding: 6px 10px; border-radius: 8px; background: var(--carte); font-size: 12px; }
  .sources summary { padding: 7px 0; font-weight: 700; color: var(--encre-douce); cursor: pointer; }
  .sources ul { margin: 4px 0; padding-left: 16px; }
  .sources li { margin-bottom: 6px; }
</style>
