<!--
  COMPOSANT « BANC DE MESURE »
  ============================
  Le montage avec son chronomètre : le joueur tire la masse vers le bas, la lâche, et
  l'application chronomètre un certain nombre d'allers-retours (dix dans l'épisode 2,
  cinq dans l'épisode 3a).

  Plusieurs scènes font cette même manipulation (dans l'épisode 2 : la scène 2, le mode
  Galilée, la mesure sur la Lune ; dans l'épisode 3a : la scène 2). Elle est donc écrite
  une seule fois ici. Ce composant ne décide pas de la suite : il prévient son parent
  quand la masse est lâchée et quand la mesure est finie.

  LE GESTE
    1. Le doigt saisit l'anneau sous la masse et la tire vers le bas. La position se cale
       au demi-centimètre (décision de Jérôme). La loupe montre la lecture sur la règle.
    2. Le doigt lâche : le chronomètre part, la masse oscille.
    3. Au dernier retour, le chronomètre s'arrête tout seul. La masse reste là où elle
       avait été lâchée, et le parent reçoit le résultat.

  POUR REFAIRE UNE MESURE, le parent recrée ce composant (avec un bloc {#key}) : tout
  repart alors de la position de repos.
-->
<script>
  // onDestroy : une fonction de Svelte appelée quand le composant disparaît de l'écran.
  import { onDestroy } from "svelte";
  import Montage from "./Montage.svelte";
  import Chronometre from "./Chronometre.svelte";
  import { creerHorloge } from "../lib/horloge.svelte.js";
  import { positionDeRepos, periode, positionALInstant, calerLEcart } from "../lib/oscillateur.js";
  import { allersRetoursFaits, lireChronometre } from "../lib/temps.js";
  import { lireRegle } from "../lib/ressort.js";
  import { formaterNombre } from "../lib/valeurs.js";

  let {
    oscillateur,                      // le monde : ressort, masse, pesanteur (src/lib/oscillateur.js)
    peutTirer = true,                 // le joueur peut-il saisir la masse en ce moment ?
    amplitudeMax = 6,                 // jusqu'où il peut la tirer, en centimètres
    allersRetours = 10,               // combien d'allers-retours l'application chronomètre
    // Faut-il montrer la loupe pendant que le doigt tient la masse ? Oui quand la position
    // de lâcher est une mesure (épisode 2) ; non quand seule la durée compte (épisode 3a).
    loupeAuTirer = true,
    ressortRaide = false,             // true : le ressort est dessiné d'un trait plus épais
    // Le parent peut refuser un lâcher : cette fonction reçoit l'amplitude et rend un
    // message de refus, ou null pour accepter.
    refuser = () => null,
    auRefus = () => {},               // appelée avec le message quand un lâcher est refusé
    auDepart = () => {},              // appelée au lâcher, avec l'amplitude en centimètres
    // appelée à la fin de la mesure, avec { amplitude, lectureDuLacher, duree } :
    // l'amplitude voulue (cm), la position lue sur la règle (cm), la durée lue (s).
    auBout = () => {},
    // Pour lire la position de repos (scène 2) : les réglages sont transmis au montage.
    peutLire = false,
    auLire = () => {},
    lectureDuRepos = null,            // le texte de la lecture du repos, une fois faite
    // children : ce que le parent veut placer dans la colonne de droite, sous le chronomètre.
    children = null
  } = $props();

  // ---- Les positions fixes ----------------------------------------------------
  // $derived : recalculé si l'oscillateur change.
  let repos = $derived(positionDeRepos(oscillateur));
  let dureeDeLaMesure = $derived(allersRetours * periode(oscillateur));

  // ---- L'état -----------------------------------------------------------------
  let tenue = $state(false);          // le doigt tient-il la masse ?
  let amplitude = $state(0);          // l'écart au repos choisi par le joueur, en cm
  let lachee = $state(false);         // la masse a-t-elle été lâchée (mesure en cours ou finie) ?
  const horloge = creerHorloge();

  // Quand ce composant disparaît, on arrête l'horloge : sinon elle tournerait pour rien.
  onDestroy(() => horloge.arreter());

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  // La position du bout du ressort à cet instant, en cm sur la règle :
  //   - masse lâchée : là où le monde la place à l'instant du chronomètre ;
  //   - masse tenue  : là où le doigt l'a amenée ;
  //   - sinon        : à sa position de repos.
  let position = $derived(
    lachee
      ? positionALInstant(oscillateur, amplitude, horloge.etat.temps)
      : repos + amplitude
  );

  let allersRetoursDejaFaits = $derived(allersRetoursFaits(horloge.etat.temps, periode(oscillateur)));

  // Le texte sous la loupe : la lecture de la règle pendant que le doigt tient la masse,
  // ou la lecture du repos quand le parent la demande.
  let loupeVisible = $derived(
    (tenue && loupeAuTirer) || (lectureDuRepos !== null && !lachee && amplitude === 0)
  );
  let texteDeLaLoupe = $derived(
    tenue ? formaterNombre(lireRegle(position), 1) + " cm" : lectureDuRepos
  );

  // ---- Les actions du joueur --------------------------------------------------

  // Le doigt tient la masse et demande à l'amener à "positionDemandee" (en cm).
  // Le montage appelle cette fonction à chaque mouvement du doigt.
  function tirer(positionDemandee) {
    if (!peutTirer || lachee) { return; }
    tenue = true;
    // L'écart voulu, calé au demi-centimètre, vers le bas seulement.
    amplitude = calerLEcart(positionDemandee - repos, amplitudeMax);
  }

  // Le doigt lâche la masse.
  function lacher() {
    if (!tenue) { return; }
    tenue = false;

    // Lâchée à sa position de repos, la masse ne bouge pas : il n'y a rien à mesurer.
    if (amplitude === 0) { return; }

    // Le parent accepte-t-il cette amplitude ?
    const message = refuser(amplitude);
    if (message !== null) {
      amplitude = 0;
      auRefus(message);
      return;
    }

    // On relève la position sur la règle AVANT de lâcher, puis le chronomètre part.
    const lectureDuLacher = lireRegle(repos + amplitude);
    lachee = true;
    auDepart(amplitude);
    horloge.demarrer({
      jusqua: dureeDeLaMesure,
      auBout: () => {
        auBout({
          amplitude: amplitude,
          lectureDuLacher: lectureDuLacher,
          duree: lireChronometre(dureeDeLaMesure)
        });
      }
    });
  }
</script>

<div class="banc">
  <!-- Colonne de gauche : le montage. Il suit la position image par image (immediat). -->
  <div class="colonne-montage">
    <Montage positionCible={position}
             immediat
             nbSuspendues={1}
             masseEnGrammes={oscillateur.masseEnGrammes}
             ressortRaide={ressortRaide}
             peutTirer={peutTirer && !lachee}
             auTirer={tirer}
             auLacher={lacher}
             peutLire={peutLire}
             auLire={auLire}
             loupe={loupeVisible}
             lectureTexte={texteDeLaLoupe}
             reperes={[{ cm: repos, nom: "repos" }]} />
  </div>

  <!-- Colonne de droite : le chronomètre, puis ce que le parent y place. -->
  <div class="colonne-droite">
    <Chronometre temps={horloge.etat.temps} allersRetours={allersRetoursDejaFaits}
                 total={allersRetours} enMarche={horloge.etat.enMarche} />
    {#if children !== null}
      {@render children()}
    {/if}
  </div>
</div>

<style>
  .banc {
    display: flex;
    gap: 8px;
    align-items: flex-start;
  }

  .colonne-montage {
    flex: 0 0 46%;
  }

  .colonne-droite {
    flex: 1;
    min-width: 0;             /* autorise la colonne à rétrécir sans déborder */
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
</style>
