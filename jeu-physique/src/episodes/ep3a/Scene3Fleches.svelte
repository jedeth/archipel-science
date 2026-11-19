<!--
  ÉPISODE 3a — SCÈNE 3 « LES FLÈCHES »
  ====================================
  CADRAGE.md : « à force égale, la vitesse d'une masse lourde change plus lentement ; un
  ressort plus raide donne une force plus grande. On nomme ici F = m a comme un constat,
  sans le démontrer. »

  La scène 2 a montré CE QUI change la période. Celle-ci montre POURQUOI, avec deux
  flèches : en orange, la force qui ramène la masse ; en bleu, sa vitesse.

  DEUX COMPARAISONS, chacune avec deux montages côte à côte, lâchés au même instant :
    "masses"    le même ressort, le même écart, une masse légère et une masse lourde :
                la même force au départ, mais la légère prend de la vitesse plus vite ;
    "ressorts"  la même masse, le même écart, le ressort souple et le ressort raide :
                une force quatre fois plus grande à droite.

  Avant la première comparaison, le joueur prévoit ce qui va se passer (PROPOSITION DE
  CLAUDE) : la scène est ainsi trouvée plutôt qu'assénée.

  La scène n'affiche AUCUN nombre : les forces et les vitesses n'y sont que des flèches.
-->
<script>
  // onDestroy : une fonction de Svelte appelée quand le composant disparaît de l'écran.
  import { onDestroy } from "svelte";
  import Montage from "../../composants/Montage.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Admis from "../../composants/Admis.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import {
    positionDeRepos, periode, ecartALInstant, vitesseALInstant, forceDeRappel
  } from "../../lib/oscillateur.js";
  import { allersRetoursFaits } from "../../lib/temps.js";
  import {
    ECART_DES_FLECHES, DUO_DES_MASSES, DUO_DES_RESSORTS, ECHELLE_DES_FORCES,
    ECHELLE_DES_VITESSES, REPONSES_DES_MASSES, BONNE_REPONSE_DES_MASSES, ADMIS_DES_FLECHES,
    creerOscillateurPour, estRaide, nomDuRessort
  } from "./donnees.js";

  // auContinuer : la fonction à appeler pour passer à la trouvaille.
  let { auContinuer = null } = $props();

  // ---- L'état de la scène -----------------------------------------------------
  let phase = $state("masses");         // "masses", puis "ressorts"
  let prevision = $state(null);         // la réponse du joueur avant de lâcher, ou null
  let lancees = $state(false);          // les masses ont-elles été lâchées ?
  let arretSurImage = $state(false);    // le mouvement est-il figé ?
  const horloge = creerHorloge();

  // Quand la scène disparaît, on arrête l'horloge.
  onDestroy(() => horloge.arreter());

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  let t = $derived(horloge.etat.temps);

  // Les deux montages comparés : { gauche, droite }, chacun { raideur, masse }.
  let duo = $derived(phase === "masses" ? DUO_DES_MASSES : DUO_DES_RESSORTS);

  // Tout ce qu'il faut pour dessiner un côté à l'instant t.
  //   cote : { raideur, masse }.
  function etatDe(cote) {
    const monde = creerOscillateurPour(cote.raideur, cote.masse);
    const repos = positionDeRepos(monde);
    const ecart = ecartALInstant(monde, ECART_DES_FLECHES, t);
    return {
      cote: cote,
      repos: repos,
      position: repos + ecart,
      tours: allersRetoursFaits(t, periode(monde)),
      // Chaque valeur est multipliée par son échelle pour devenir une longueur en cm de règle.
      fleches: {
        poids: null,
        ressort: null,
        somme: forceDeRappel(monde, ecart) * ECHELLE_DES_FORCES,
        nomSomme: "rappel",
        vitesse: vitesseALInstant(monde, ECART_DES_FLECHES, t) * ECHELLE_DES_VITESSES,
        proposition: false
      }
    };
  }
  let gauche = $derived(etatDe(duo.gauche));
  let droite = $derived(etatDe(duo.droite));

  // La phrase qui revient sur la prévision du joueur, sans jugement.
  let retourSurLaPrevision = $derived.by(() => {
    if (prevision === null) { return ""; }
    if (prevision.id === BONNE_REPONSE_DES_MASSES) { return "C'était ta prévision. "; }
    return "Ta prévision était : « " + prevision.texte + " ». ";
  });

  // La consigne, selon la phase.
  let consigne = $derived.by(() => {
    if (phase === "masses") {
      if (!lancees && prevision === null) {
        return "Deux fois le même ressort souple. À gauche, la masse de " + duo.gauche.masse +
          " g ; à droite, celle de " + duo.droite.masse + " g. Chacune est retenue " +
          ECART_DES_FLECHES + " cm sous sa position de repos. La flèche orange est la force " +
          "qui la ramène : elle est la même des deux côtés, car elle ne dépend que du ressort " +
          "et de l'écart. On va les lâcher au même instant.";
      }
      if (!lancees) {
        return "Ta prévision est notée : « " + prevision.texte + " ». Lâche les deux masses, " +
          "et regarde la flèche bleue : c'est la vitesse.";
      }
      return "La même force au départ, et pourtant la masse légère s'élance bien plus vite : " +
        "sa flèche bleue grandit plus vite. " + retourSurLaPrevision +
        "À force égale, plus la masse est grande, plus sa vitesse change lentement. La masse " +
        "lourde met deux fois plus de temps pour un aller-retour.";
    }

    // Phase "ressorts".
    if (!lancees) {
      return "Maintenant, la même masse de " + duo.gauche.masse + " g des deux côtés. À gauche, " +
        "le ressort souple ; à droite, le ressort raide. Le même écart : " + ECART_DES_FLECHES +
        " cm. Compare les flèches orange : le ressort raide ramène quatre fois plus fort. " +
        "Lâche les deux masses.";
    }
    return "La même masse, mais une force quatre fois plus grande à droite : la vitesse y " +
      "change plus vite, et l'aller-retour est deux fois plus court. Un ressort plus raide " +
      "donne une force plus grande.";
  });

  // ---- Les actions du joueur --------------------------------------------------

  // Les masses sont lâchées, et oscillent jusqu'à ce qu'on les arrête.
  function lancerLesMasses() {
    lancees = true;
    arretSurImage = false;
    horloge.demarrer();
  }

  // Arrêter l'image, ou reprendre là où l'on s'était arrêté.
  function basculerLArret() {
    if (arretSurImage) {
      arretSurImage = false;
      horloge.demarrer({ depuis: horloge.etat.temps });
    } else {
      arretSurImage = true;
      horloge.arreter();
    }
  }

  // On passe à la seconde comparaison : les masses reviennent à leur point de lâcher.
  function passerAuxRessorts() {
    horloge.arreter();
    horloge.remettreAZero();
    lancees = false;
    arretSurImage = false;
    phase = "ressorts";
    window.scrollTo(0, 0);
  }
</script>

<div class="ecran">
  <p class="ecran-consigne consigne" aria-live="polite">{consigne}</p>

  <!-- Les deux montages, côte à côte. Rien ne s'y fait glisser : « defilable » laisse
       le doigt faire défiler la page. -->
  <div class="duo">
    {#each [gauche, droite] as etat, i (i)}
      <div class="montage">
        <Montage positionCible={etat.position} immediat defilable
                 nbSuspendues={1} masseEnGrammes={etat.cote.masse}
                 ressortRaide={estRaide(etat.cote.raideur)}
                 reperes={[{ cm: etat.repos, nom: "repos" }]} fleches={etat.fleches} />
        <p class="legende">
          {etat.cote.masse} g, {nomDuRessort(etat.cote.raideur)}
          {#if lancees}<br />{etat.tours} aller{etat.tours > 1 ? "s" : ""}-retour{etat.tours > 1 ? "s" : ""}{/if}
        </p>
      </div>
    {/each}
  </div>

  <div class="ecran-panneau">
    {#if phase === "masses" && !lancees}
      <p class="ecran-note question">Laquelle prendra de la vitesse le plus vite ?</p>
      <!-- Une fois la prévision faite, elle est bloquée : on ne prévoit qu'une fois. -->
      <Choix reponses={REPONSES_DES_MASSES} choisie={prevision} bloque={prevision !== null} enColonne
             auChoisir={(reponse) => { prevision = reponse; }} />
    {/if}

    {#if !lancees && (phase === "ressorts" || prevision !== null)}
      <button class="bouton-principal" onclick={lancerLesMasses}>Lâcher les deux masses</button>
    {/if}

    {#if lancees}
      <button class="bouton-secondaire" onclick={basculerLArret}>
        {arretSurImage ? "Reprendre le mouvement" : "Arrêter l'image"}
      </button>

      {#if phase === "masses"}
        <button class="bouton-principal" onclick={passerAuxRessorts}>Et avec le ressort raide ?</button>
      {:else}
        <!-- Le bilan des deux comparaisons : la relation est nommée, comme un constat. -->
        <div class="ecran-encadre bilan">
          <p>
            Force, masse, changement de vitesse : ces trois grandeurs vont ensemble. On l'écrit
          </p>
          <Formule latex={"F = m\\,a"} bloc />
          <p>
            où <Formule latex="a" /> dit à quelle allure la vitesse change : c'est
            l'accélération. Avec la même force, une masse plus grande change de vitesse plus
            lentement. Avec la même masse, une force plus grande la fait changer plus vite.
          </p>
          <p class="reserve">Ici, c'est un constat : nous ne l'avons pas démontré.</p>
        </div>
        {#if auContinuer !== null}
          <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
        {/if}
      {/if}
    {/if}

    <Admis phrases={ADMIS_DES_FLECHES} />
  </div>
</div>

<style>
  .consigne {
    min-height: 158px;        /* la hauteur de la plus longue consigne : les montages ne sautent pas */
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

  .question {
    font-weight: 700;
  }

  .bilan p {
    margin: 0 0 6px 0;
  }

  .bilan .reserve {
    margin: 0;
    font-size: 13px;
    color: var(--encre-douce);
  }
</style>
