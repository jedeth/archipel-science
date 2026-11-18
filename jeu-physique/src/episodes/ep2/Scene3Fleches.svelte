<!--
  ÉPISODE 2 — SCÈNE 3 « LES FLÈCHES »
  ===================================
  CADRAGE.md : « deux masses côte à côte, l'une tirée deux fois plus loin. Ses flèches de
  force et de vitesse sont doubles à chaque instant : deux fois plus de chemin, deux fois
  plus vite. Variante à tester : le joueur règle lui-même la vitesse de la seconde masse
  jusqu'à la synchronisation. » Jérôme a retenu la variante (18 novembre 2026) : elle
  répond au point fragile « la scène risque d'être assénée plutôt que trouvée ».

  DEUX TEMPS
    "regler"   À droite, la masse n'est pas accrochée à un vrai ressort : c'est une
               MARIONNETTE, dont le joueur règle la vitesse. Elle doit parcourir deux fois
               plus de chemin que la masse de gauche. À quelle vitesse doit-elle aller pour
               rester à l'heure ? Le joueur essaie, et trouve : deux fois plus vite.
    "fleches"  La marionnette est remplacée par une vraie masse au bout d'un vrai ressort.
               Personne ne règle plus rien, et pourtant les deux masses restent ensemble.
               Les flèches montrent pourquoi : à chaque instant, la force de rappel et la
               vitesse sont doubles à droite.

  PIÈGE SIGNALÉ PAR LE PARCOURS : la « flèche de force » est celle de la FORCE DE RAPPEL,
  la somme du poids et de la force du ressort. La force du ressort seule ne double pas
  quand on double l'écart.

  La scène n'affiche AUCUN nombre : les forces et les vitesses n'y sont que des flèches.
-->
<script>
  // onDestroy : une fonction de Svelte appelée quand le composant disparaît de l'écran.
  import { onDestroy } from "svelte";
  import Montage from "../../composants/Montage.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Admis from "../../composants/Admis.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import {
    positionDeRepos, periode, pulsation, ecartALInstant, vitesseALInstant, forceDeRappel
  } from "../../lib/oscillateur.js";
  import { allersRetoursFaits } from "../../lib/temps.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import {
    MASSE, PETITE_AMPLITUDE, GRANDE_AMPLITUDE, ECHELLE_DES_FORCES, ECHELLE_DES_VITESSES,
    FACTEURS_DE_VITESSE, ALLERS_RETOURS_DE_L_ESSAI, ADMIS_DES_FLECHES,
    creerOscillateurDeLEpisode
  } from "./donnees.js";

  // auContinuer : la fonction à appeler pour passer à la formule.
  let { auContinuer = null } = $props();

  // ---- Le monde ---------------------------------------------------------------
  const oscillateur = creerOscillateurDeLEpisode();
  const repos = positionDeRepos(oscillateur);
  const T = periode(oscillateur);
  const omega = pulsation(oscillateur);
  const REPERES = [{ cm: repos, nom: "repos" }];

  // Les réglages de vitesse, présentés comme un choix : « 2 fois plus vite ».
  const REGLAGES = FACTEURS_DE_VITESSE.map((facteur) => ({
    id: String(facteur),
    facteur: facteur,
    texte: facteur === 1 ? "Aussi vite" : formaterNombre(facteur, facteur === 1.5 ? 1 : 0) + " fois plus vite"
  }));

  // ---- L'état de la scène -----------------------------------------------------
  let phase = $state("regler");
  let reglage = $state(null);           // le réglage de vitesse choisi, ou null
  let essaiFait = $state(false);        // un essai de réglage vient-il de se terminer ?
  let trouve = $state(false);           // le bon réglage a-t-il été essayé ?
  let lancees = $state(false);          // phase "fleches" : les masses ont-elles été lâchées ?
  let arretSurImage = $state(false);    // phase "fleches" : le mouvement est-il figé ?
  const horloge = creerHorloge();

  // Quand la scène disparaît, on arrête l'horloge.
  onDestroy(() => horloge.arreter());

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  let t = $derived(horloge.etat.temps);

  // La masse de gauche : toujours une vraie masse, lâchée à la petite amplitude.
  let ecartGauche = $derived(ecartALInstant(oscillateur, PETITE_AMPLITUDE, t));

  // La masse de droite, lâchée deux fois plus loin.
  //   - dans la phase "fleches", c'est une vraie masse : même formule, amplitude double ;
  //   - dans la phase "regler", c'est la marionnette. Elle fait un aller-retour deux fois
  //     plus long à la vitesse choisie : sa durée est celle de la masse de gauche, multipliée
  //     par 2 (le chemin) et divisée par le facteur de vitesse.
  let cadenceDroite = $derived(
    phase === "fleches" || reglage === null ? omega : omega * (reglage.facteur / 2)
  );
  let ecartDroite = $derived(GRANDE_AMPLITUDE * Math.cos(cadenceDroite * t));

  // Combien d'allers-retours chacune a faits (affiché pendant le réglage).
  let toursGauche = $derived(allersRetoursFaits(t, T));
  let toursDroite = $derived(allersRetoursFaits(t, (2 * Math.PI) / cadenceDroite));

  // Les flèches (phase "fleches" seulement) : la force de rappel et la vitesse.
  // Chaque valeur est multipliée par son échelle pour devenir une longueur en cm de règle.
  function flechesPour(amplitude) {
    if (phase !== "fleches") { return null; }
    const ecart = ecartALInstant(oscillateur, amplitude, t);
    return {
      poids: null,
      ressort: null,
      somme: forceDeRappel(oscillateur, ecart) * ECHELLE_DES_FORCES,
      nomSomme: "rappel",
      vitesse: vitesseALInstant(oscillateur, amplitude, t) * ECHELLE_DES_VITESSES,
      proposition: false
    };
  }
  let flechesGauche = $derived(flechesPour(PETITE_AMPLITUDE));
  let flechesDroite = $derived(flechesPour(GRANDE_AMPLITUDE));

  // La consigne, selon la phase.
  let consigne = $derived.by(() => {
    if (phase === "regler") {
      if (horloge.etat.enMarche) {
        return "À gauche, la masse oscille au bout de son ressort. À droite, la marionnette " +
          "parcourt deux fois plus de chemin, à la vitesse que tu as choisie. Restent-elles ensemble ?";
      }
      if (essaiFait && trouve && reglage.facteur === 2) {
        return "Elles sont restées ensemble du début à la fin : " + ALLERS_RETOURS_DE_L_ESSAI +
          " allers-retours chacune. Pour faire deux fois plus de chemin dans le même temps, " +
          "il faut aller deux fois plus vite, à chaque instant. Ce sont les deux coureurs de l'échauffement.";
      }
      if (essaiFait) {
        const tours = ALLERS_RETOURS_DE_L_ESSAI * reglage.facteur / 2;
        return "Pendant que la masse de gauche faisait " + ALLERS_RETOURS_DE_L_ESSAI +
          " allers-retours, la marionnette en a fait " + formaterNombre(tours, tours % 1 === 0 ? 0 : 1) +
          " : elle va " + (reglage.facteur < 2 ? "trop lentement" : "trop vite") +
          ". Choisis un autre réglage et réessaie.";
      }
      return "À gauche, une masse lâchée à " + PETITE_AMPLITUDE + " cm de sa position de repos. " +
        "À droite, une marionnette lâchée deux fois plus loin, à " + GRANDE_AMPLITUDE + " cm : elle a " +
        "deux fois plus de chemin à faire. Règle sa vitesse pour qu'elle reste à l'heure avec " +
        "celle de gauche, puis lâche les deux.";
    }

    // Phase "fleches".
    if (!lancees) {
      return "La marionnette est partie. À droite, c'est maintenant une vraie masse, au bout " +
        "d'un vrai ressort, lâchée deux fois plus loin. Personne ne règle plus sa vitesse. " +
        "Deux flèches sont dessinées : en orange, la force qui la ramène ; en bleu, sa vitesse.";
    }
    if (arretSurImage) {
      return "Image arrêtée. Compare les deux montages : à droite, la masse est deux fois plus " +
        "loin de sa position de repos, la flèche orange est deux fois plus longue, et la " +
        "flèche bleue aussi. C'est vrai à n'importe quel instant.";
    }
    return "Les deux masses restent ensemble, toutes seules. À droite, la masse est toujours " +
      "deux fois plus loin de sa position de repos : la force qui la ramène est double, et " +
      "sa vitesse aussi. Arrête l'image pour comparer les flèches.";
  });

  // ---- Les actions du joueur --------------------------------------------------

  // Phase "regler" : le joueur choisit un réglage de vitesse.
  function choisirLeReglage(reponse) {
    if (horloge.etat.enMarche) { return; }
    reglage = reponse;
    essaiFait = false;
    horloge.remettreAZero();
  }

  // Phase "regler" : les deux masses sont lâchées pour quelques allers-retours.
  function lancerLEssai() {
    essaiFait = false;
    horloge.demarrer({
      jusqua: ALLERS_RETOURS_DE_L_ESSAI * T,
      auBout: () => {
        essaiFait = true;
        if (reglage.facteur === 2) { trouve = true; }
      }
    });
  }

  // On passe au vrai ressort.
  function passerAuxFleches() {
    horloge.remettreAZero();
    phase = "fleches";
    window.scrollTo(0, 0);
  }

  // Phase "fleches" : les masses sont lâchées, et oscillent jusqu'à ce qu'on les arrête.
  function lancerLesMasses() {
    lancees = true;
    arretSurImage = false;
    horloge.demarrer();
  }

  // Phase "fleches" : arrêter l'image, ou reprendre là où l'on s'était arrêté.
  function basculerLArret() {
    if (arretSurImage) {
      arretSurImage = false;
      horloge.demarrer({ depuis: horloge.etat.temps });
    } else {
      arretSurImage = true;
      horloge.arreter();
    }
  }
</script>

<div class="ecran">
  <p class="ecran-consigne consigne" aria-live="polite">{consigne}</p>

  <!-- Les deux montages, côte à côte. Rien ne s'y fait glisser : « defilable » laisse
       le doigt faire défiler la page. -->
  <div class="duo">
    <div class="montage">
      <Montage positionCible={repos + ecartGauche} immediat defilable
               nbSuspendues={1} masseEnGrammes={MASSE}
               reperes={REPERES} fleches={flechesGauche} />
      <p class="legende">
        Lâchée à {PETITE_AMPLITUDE} cm
        {#if phase === "regler"}<br />{toursGauche} aller{toursGauche > 1 ? "s" : ""}-retour{toursGauche > 1 ? "s" : ""}{/if}
      </p>
    </div>
    <div class="montage">
      <Montage positionCible={repos + ecartDroite} immediat defilable
               nbSuspendues={1} masseEnGrammes={MASSE}
               gravure={phase === "regler" ? "?" : null}
               reperes={REPERES} fleches={flechesDroite} />
      <p class="legende">
        {phase === "regler" ? "Marionnette" : "Lâchée"} à {GRANDE_AMPLITUDE} cm
        {#if phase === "regler"}<br />{toursDroite} aller{toursDroite > 1 ? "s" : ""}-retour{toursDroite > 1 ? "s" : ""}{/if}
      </p>
    </div>
  </div>

  <div class="ecran-panneau">
    {#if phase === "regler"}
      <p class="ecran-note">Par rapport à la masse de gauche, la marionnette va :</p>
      <Choix reponses={REGLAGES} choisie={reglage} enColonne
             bloque={horloge.etat.enMarche} auChoisir={choisirLeReglage} />
      {#if reglage !== null && !horloge.etat.enMarche}
        <button class="bouton-principal" onclick={lancerLEssai}>Lâcher les deux</button>
      {/if}
      {#if trouve && !horloge.etat.enMarche}
        <button class="bouton-principal" onclick={passerAuxFleches}>Et avec un vrai ressort ?</button>
      {/if}
    {:else}
      {#if !lancees}
        <button class="bouton-principal" onclick={lancerLesMasses}>Lâcher les deux masses</button>
      {:else}
        <button class="bouton-secondaire" onclick={basculerLArret}>
          {arretSurImage ? "Reprendre le mouvement" : "Arrêter l'image"}
        </button>
        {#if auContinuer !== null}
          <button class="bouton-principal" onclick={auContinuer}>Continuer : la formule</button>
        {/if}
      {/if}
    {/if}

    <Admis phrases={ADMIS_DES_FLECHES} />
  </div>
</div>

<style>
  .consigne {
    min-height: 132px;        /* la hauteur de la plus longue consigne : les montages ne sautent pas */
  }

  /* Les deux montages côte à côte, à parts égales. */
  .duo {
    display: flex;
    gap: 4px;
  }

  .montage {
    flex: 1;
    min-width: 0;             /* autorise la colonne à rétrécir sans déborder */
  }

  .legende {
    margin: 2px 0 0 0;
    font-size: 12px;
    text-align: center;
    color: var(--encre-douce);
    font-variant-numeric: tabular-nums;   /* les chiffres gardent la même largeur */
  }
</style>
