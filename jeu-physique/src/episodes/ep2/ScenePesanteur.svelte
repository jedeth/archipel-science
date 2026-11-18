<!--
  ÉPISODE 2 — SCÈNE « TERRE ET LUNE »
  ===================================
  CADRAGE.md : « La pesanteur ne fait que déplacer la position de repos, l'oscillation est
  la même ; une scène doit le montrer. » Décision de Jérôme (18 novembre 2026) : cette scène
  est placée au début de l'épisode, juste après le dispositif, sous la forme « Terre et Lune ».

  Elle est STATIQUE : rien n'y oscille encore. Elle montre deux choses.
    1. Sur la Lune, où tout pèse six fois moins, la masse immobile pend plus haut : la
       position de repos s'est déplacée.
    2. Mais si l'on écarte la masse de la même distance de sa position de repos, la somme
       des forces est la même sur la Terre et sur la Lune.
  Conclusion : pour la suite, seul compte l'écart à la position de repos.

  LES PHASES
    "parier"    où pendra la masse sur la Lune ?
    "voir"      le joueur passe de la Terre à la Lune : la masse remonte ;
    "ecarter"   la masse est écartée de 3 cm : les flèches des forces sont comparées ;
    "fin"       la conclusion.
-->
<script>
  import Montage from "../../composants/Montage.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { positionDeRepos, forceDeRappel } from "../../lib/oscillateur.js";
  import { forceDuRessort } from "../../lib/ressort.js";
  import {
    MASSE, ECHELLE_TERRE_LUNE, ECART_TERRE_LUNE, ADMIS_TERRE_LUNE,
    creerOscillateurDeLEpisode, creerOscillateurSurLaLune, creerPesanteurLunaire
  } from "./donnees.js";

  // auContinuer : la fonction à appeler pour passer à l'étape suivante.
  let { auContinuer } = $props();

  // ---- Les deux mondes ----------------------------------------------------------
  const surLaTerre = creerOscillateurDeLEpisode();
  const surLaLune = creerOscillateurSurLaLune();
  const pesanteurLunaire = creerPesanteurLunaire();

  // ---- L'état -----------------------------------------------------------------
  let phase = $state("parier");
  let pari = $state(null);              // la réponse à la question de départ
  let lieu = $state("terre");           // "terre" ou "lune" : le monde montré
  let luneVue = $state(false);          // le joueur est-il déjà allé voir sur la Lune ?
  let terreRevue = $state(false);       // dans la phase "ecarter" : a-t-il comparé les deux ?

  const PARIS = [
    { id: "haut", texte: "Plus haut" },
    { id: "meme", texte: "Au même endroit" },
    { id: "bas", texte: "Plus bas" }
  ];
  const LIEUX = [
    { id: "terre", texte: "Sur la Terre" },
    { id: "lune", texte: "Sur la Lune" }
  ];

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  let monde = $derived(lieu === "terre" ? surLaTerre : surLaLune);
  let repos = $derived(positionDeRepos(monde));

  // La masse est-elle écartée de sa position de repos ? (phases "ecarter" et "fin")
  let ecartee = $derived(phase === "ecarter" || phase === "fin");
  let position = $derived(ecartee ? repos + ECART_TERRE_LUNE : repos);

  // Les trois forces, en newtons (positif = vers le bas), puis leurs flèches.
  //   - le poids : la masse, multipliée par la pesanteur du lieu ;
  //   - la force du ressort : elle ne dépend que de son allongement ;
  //   - leur somme, la force de rappel : elle ne dépend que de l'écart au repos.
  let fleches = $derived.by(() => {
    if (!ecartee) { return null; }
    const poids = (MASSE / 1000) * monde.pesanteur;
    const ressort = forceDuRessort({ raideur: monde.raideur, positionAVide: monde.positionAVide }, position);
    const somme = forceDeRappel(monde, ECART_TERRE_LUNE);
    return {
      poids: poids * ECHELLE_TERRE_LUNE,
      ressort: ressort * ECHELLE_TERRE_LUNE,
      somme: somme * ECHELLE_TERRE_LUNE,
      proposition: false
    };
  });

  // La consigne, selon la phase. Elle énonce d'abord la situation.
  let consigne = $derived.by(() => {
    if (phase === "parier") {
      return "La masse pend au ressort, immobile, à sa position de repos. On emporte le même " +
        "ressort et la même masse sur la Lune, où tout pèse environ six fois moins. " +
        "Là-bas, la masse immobile pendra…";
    }
    if (phase === "voir" && !luneVue) {
      return "Ton pari : « " + pari.texte + " ». Va voir : touche « Sur la Lune ».";
    }
    if (phase === "voir") {
      return "Sur la Lune, le poids de la masse est six fois plus petit : le ressort a moins " +
        "à retenir, il s'allonge six fois moins. La position de repos est remontée. " +
        "Passe d'un lieu à l'autre pour comparer.";
    }
    if (phase === "ecarter" && !terreRevue) {
      return "Maintenant, on tient la masse " + ECART_TERRE_LUNE + " cm plus bas que sa position de " +
        "repos, ici sur la Terre. Regarde la flèche orange : c'est la somme du poids et de la " +
        "force du ressort. Puis va comparer sur la Lune.";
    }
    if (phase === "ecarter") {
      return "Le poids et la force du ressort ne sont pas les mêmes sur la Terre et sur la " +
        "Lune. Mais leur somme, la flèche orange, a exactement la même longueur : à écart " +
        "égal, la masse est ramenée avec la même force.";
    }
    return "La pesanteur n'a fait que déplacer la position de repos. Une fois la masse écartée, " +
      "ce qui la ramène ne dépend que de son écart à cette position. Dans tout l'épisode, " +
      "on ne mesurera donc que cet écart.";
  });

  // ---- Les actions du joueur --------------------------------------------------
  function parier(reponse) {
    pari = reponse;
    phase = "voir";
  }

  function changerDeLieu(reponse) {
    lieu = reponse.id;
    if (phase === "voir" && lieu === "lune") { luneVue = true; }
    // Dans la phase "ecarter", on commence sur la Terre : la comparaison est faite
    // quand le joueur est allé voir sur la Lune.
    if (phase === "ecarter" && lieu === "lune") { terreRevue = true; }
  }

  function ecarter() {
    lieu = "terre";
    phase = "ecarter";
  }
</script>

<div class="ecran">
  <p class="ecran-consigne consigne" aria-live="polite">{consigne}</p>

  <div class="colonnes">
    <div class="colonne-montage">
      <!-- Sans « immediat », le montage anime lui-même le passage d'une position à l'autre. -->
      <Montage positionCible={position} nbSuspendues={1} masseEnGrammes={MASSE}
               reperes={[{ cm: repos, nom: "repos" }]} fleches={fleches} />
    </div>

    <div class="colonne-droite">
      {#if phase !== "parier"}
        <p class="lieu">{lieu === "terre" ? "Sur la Terre" : "Sur la Lune"}</p>
        <Choix reponses={LIEUX} choisie={LIEUX.find((l) => l.id === lieu)} enColonne
               auChoisir={changerDeLieu} />
        <!-- La valeur de la pesanteur lunaire : la toucher dit d'où elle vient. -->
        {#if lieu === "lune"}
          <ValeurAffichee valeur={pesanteurLunaire} />
        {/if}
      {/if}
      <Admis phrases={ADMIS_TERRE_LUNE} />
    </div>
  </div>

  <div class="ecran-panneau">
    {#if phase === "parier"}
      <Choix reponses={PARIS} choisie={pari} auChoisir={parier} />
    {/if}

    {#if phase === "voir" && luneVue}
      <p class="ecran-note">
        {pari.id === "haut" ? "C'était ton pari." : "Ton pari était : « " + pari.texte + " »."}
      </p>
      <button class="bouton-principal" onclick={ecarter}>Écarter la masse de {ECART_TERRE_LUNE} cm</button>
    {/if}

    {#if phase === "ecarter" && terreRevue}
      <button class="bouton-principal" onclick={() => { phase = "fin"; }}>Continuer</button>
    {/if}

    {#if phase === "fin"}
      <button class="bouton-principal" onclick={auContinuer}>Continuer : l'échauffement</button>
    {/if}
  </div>
</div>

<style>
  .consigne {
    min-height: 132px;        /* la hauteur de la plus longue consigne : le montage ne saute pas */
  }

  .colonnes {
    display: flex;
    gap: 8px;
    align-items: flex-start;
  }

  .colonne-montage {
    flex: 0 0 52%;            /* large : les trois flèches ont besoin de place */
  }

  .colonne-droite {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .lieu {
    margin: 0;
    font-size: 17px;
    font-weight: 700;
    text-align: center;
  }
</style>
