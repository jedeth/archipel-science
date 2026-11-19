<!--
  ÉPISODE 2 — SCÈNE 2 « CHRONOMÉTRER »
  ====================================
  CADRAGE.md : « le joueur choisit l'amplitude et lâche, l'application chronomètre. Les
  points de la période en fonction de l'amplitude s'alignent à l'horizontale. Les courbes
  x(t) superposées s'annulent aux mêmes instants. Bonus facultatif : un « mode Galilée »
  au pouls, sans enjeu. »

  LE DÉROULEMENT est une suite de PHASES. Aucune ne se termine toute seule : même quand
  le chronomètre s'arrête, c'est le joueur qui décide de continuer.

    "repos"     lire sur la règle la position de repos de la masse ;
    "mesurer"   tirer la masse, la lâcher : l'application chronomètre dix allers-retours ;
    "diviser"   diviser la durée par dix (Giac) pour obtenir celle d'un aller-retour ;
    "suivante"  la mesure est inscrite au carnet : on en fait une autre ;
    "constat"   les trois points sont alignés à l'horizontale : retour sur le pari ;
    "courbes"   les trois mouvements superposés ; les bonus sont proposés ici ;
    "galilee"   bonus : compter au pouls (Scene2Galilee.svelte) ;
    "lune"      bonus : la même mesure sur la Lune (Scene2Lune.svelte).

  L'ORIGINE DES VALEURS (déclarée dans donnees.js) :
    - la position de repos et la position de lâcher sont LUES sur la règle ;
    - l'écart au lâcher est CALCULÉ : une soustraction, faite par Giac ;
    - la durée de dix allers-retours est LUE au chronomètre ;
    - la durée d'un aller-retour est CALCULÉE : une division, faite par Giac.
  Les mots « amplitude » et « période » n'arrivent qu'à la trouvaille.
-->
<script>
  import BancDeMesure from "../../composants/BancDeMesure.svelte";
  import Scene2Galilee from "./Scene2Galilee.svelte";
  import Scene2Lune from "./Scene2Lune.svelte";
  import Graphique from "../../composants/Graphique.svelte";
  import CourbesTemps from "../../composants/CourbesTemps.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Admis from "../../composants/Admis.svelte";
  import { calculerAvecUnites, calculerEnUnite, enEcritureGiac } from "../../lib/giac.js";
  import { enTexte, formaterNombre } from "../../lib/valeurs.js";
  import { lireRegle } from "../../lib/ressort.js";
  import { positionDeRepos, periode, echantillonner } from "../../lib/oscillateur.js";
  import {
    NOMBRE_D_ALLERS_RETOURS, NOMBRE_DE_MESURES, ADMIS_DU_MONTAGE,
    creerOscillateurDeLEpisode, creerLectureDuRepos, creerLectureDuLacher,
    creerAmplitude, creerDuree, creerPeriode, pointsDesMesures
  } from "./donnees.js";

  // Ce que le composant parent nous donne :
  //   pari        : le pari de la scène 1 ({ id, texte }), ou null ;
  //   auContinuer : la fonction à appeler à la fin, avec { lectureDuRepos, mesures }.
  let { pari = null, auContinuer = null } = $props();

  // ---- Le monde ---------------------------------------------------------------
  const oscillateur = creerOscillateurDeLEpisode();
  const repos = positionDeRepos(oscillateur);

  // ---- L'état de la scène -----------------------------------------------------
  let phase = $state("repos");
  let lectureDuRepos = $state(null);    // la position de repos lue sur la règle
  let mesures = $state([]);             // les lignes du carnet : { amplitude, lectureDuLacher, duree, periode }
  let enCours = $state(null);           // la mesure en attente de division : { amplitude, lectureDuLacher, duree }
  let numeroDuBanc = $state(1);         // change à chaque nouvelle mesure : le banc repart du repos
  let enMouvement = $state(false);      // la masse est-elle en train d'osciller ?
  let occupe = $state(false);           // vrai pendant que Giac calcule
  let message = $state("");             // une remarque ponctuelle (refus, erreur)

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  // Le numéro de la mesure en cours : 1, 2 ou 3.
  let numero = $derived(mesures.length + 1);

  // Les points du graphique : un par ligne du carnet.
  let points = $derived(pointsDesMesures(mesures));

  // Le double de la première amplitude, proposé pour la deuxième mesure s'il est permis.
  let doubleDeLaPremiere = $derived(mesures.length > 0 ? 2 * mesures[0].amplitude.nombre : null);

  // À partir du constat : une ligne horizontale à la hauteur des points.
  let niveaux = $derived(
    (phase === "constat" || phase === "courbes") && mesures.length > 0
      ? [{ y: mesures[0].periode.nombre, nom: enTexte(mesures[0].periode) }]
      : []
  );

  // Les trois mouvements à superposer : l'écart de la masse pendant deux secondes.
  const DUREE_DES_COURBES = 2;
  const SORTES = ["a", "b", "c"];
  let courbes = $derived(mesures.map((m, i) => ({
    points: echantillonner(oscillateur, m.amplitude.nombre, DUREE_DES_COURBES, 120),
    sorte: SORTES[i],
    nom: "lâchée à " + enTexte(m.amplitude)
  })));

  // Les instants où la masse passe par sa position de repos : au quart de l'aller-retour,
  // aux trois quarts, puis de nouveau une demi-période plus tard, et ainsi de suite.
  const T = periode(oscillateur);
  const PASSAGES = [0.25 * T, 0.75 * T, 1.25 * T, 1.75 * T];

  // La consigne affichée en haut de l'écran, selon la phase.
  let consigne = $derived.by(() => {
    if (message !== "") { return message; }

    if (phase === "repos") {
      return "La masse pend au ressort, immobile. Avant de l'écarter, il faut savoir d'où on " +
        "part : touche le repère rouge pour lire sa position de repos sur la règle.";
    }
    if (phase === "mesurer" && enMouvement) {
      return "La masse oscille autour de sa position de repos. Le chronomètre, déclenché au " +
        "lâcher, s'arrêtera tout seul quand elle sera revenue dix fois à son point de départ.";
    }
    if (phase === "mesurer" && numero === 1) {
      return "Saisis l'anneau sous la masse et tire-la vers le bas, de quelques centimètres. " +
        "La loupe te montre sa position sur la règle. Puis lâche : le chronomètre part " +
        "à cet instant.";
    }
    if (phase === "mesurer" && numero === 2) {
      return "La masse est revenue à sa position de repos. Recommence en la lâchant d'ailleurs" +
        (doubleDeLaPremiere !== null && doubleDeLaPremiere <= 6
          ? " : par exemple deux fois plus loin, à " + formaterNombre(doubleDeLaPremiere, 1) + " cm de sa position de repos."
          : ", nettement plus près ou plus loin de sa position de repos.");
    }
    if (phase === "mesurer") {
      return "Une dernière mesure, en lâchant la masse d'un endroit encore différent.";
    }
    if (phase === "diviser") {
      return "La masse est revenue dix fois à son point de départ : le chronomètre s'est arrêté. " +
        "Il te donne la durée de " + NOMBRE_D_ALLERS_RETOURS + " allers-retours. Divise-la par " +
        NOMBRE_D_ALLERS_RETOURS + " pour avoir celle d'un seul.";
    }
    if (phase === "suivante") {
      return "La mesure est inscrite au carnet, et un point est apparu sur le graphique : en " +
        "bas, l'écart au lâcher ; à gauche, la durée d'un aller-retour.";
    }
    if (phase === "constat") {
      return "Trois lâchers différents, et trois fois la même durée : les points sont alignés " +
        "à l'horizontale. Lâchée de plus loin, la masse ne met pas plus de temps pour un " +
        "aller-retour. " + retourSurLePari;
    }
    return "Voici les trois mouvements, superposés : l'écart de la masse au fil du temps. " +
      "Lâchée de plus loin, elle va plus loin… mais elle passe par sa position de repos " +
      "exactement aux mêmes instants (les traits bleus), et revient au même instant.";
  });

  // La phrase qui rappelle le pari de la scène 1, sans jugement.
  let retourSurLePari = $derived.by(() => {
    if (pari === null) { return ""; }
    if (pari.id === "autant") { return "C'était ton pari."; }
    return "Ton pari était : « " + pari.texte + " ». C'est une vraie surprise : la masse a pourtant plus de chemin à faire.";
  });

  // ---- Les actions du joueur --------------------------------------------------

  // Le joueur touche le repère : on relève la position de repos sur la règle.
  function lireLeRepos() {
    lectureDuRepos = creerLectureDuRepos(lireRegle(repos));
    phase = "mesurer";
  }

  // Le banc demande : cette amplitude est-elle acceptée ? On refuse de refaire une mesure
  // déjà faite, qui n'apprendrait rien (et le graphique ne sait pas superposer deux points).
  function refuserLeLacher(amplitudeEnCm) {
    const dejaFaite = mesures.some((m) => m.amplitude.nombre === amplitudeEnCm);
    return dejaFaite
      ? "Tu as déjà fait une mesure en lâchant la masse à " + formaterNombre(amplitudeEnCm, 1) +
        " cm de sa position de repos. Lâche-la d'ailleurs."
      : null;
  }

  // La masse vient d'être lâchée.
  function mesureLancee() {
    message = "";
    enMouvement = true;
  }

  // Le chronomètre s'est arrêté. On fabrique les valeurs de la mesure ; l'écart au lâcher
  // est calculé par Giac. "async" : la fonction attend sa réponse.
  async function mesureFinie(resultat) {
    enMouvement = false;
    occupe = true;
    try {
      const lectureDuLacher = creerLectureDuLacher(numero, resultat.lectureDuLacher);
      const difference = await calculerAvecUnites(lectureDuLacher, "-", lectureDuRepos);
      enCours = {
        lectureDuLacher: lectureDuLacher,
        amplitude: creerAmplitude(numero, lectureDuLacher, lectureDuRepos, difference),
        duree: creerDuree(numero, resultat.duree)
      };
      phase = "diviser";
    } catch (erreur) {
      message = "Le calcul a échoué : " + erreur.message + " Refais la mesure.";
      numeroDuBanc = numeroDuBanc + 1;
    }
    occupe = false;
  }

  // Giac divise la durée de dix allers-retours par dix.
  // Par exemple : "(9.93_s)/10", demandé en secondes.
  async function diviser() {
    occupe = true;
    message = "";
    try {
      const calcul = "(" + enEcritureGiac(enCours.duree) + ")/" + NOMBRE_D_ALLERS_RETOURS;
      const resultat = await calculerEnUnite(calcul, "s");
      mesures.push({ ...enCours, periode: creerPeriode(numero, enCours.duree, resultat) });
      enCours = null;
      phase = mesures.length < NOMBRE_DE_MESURES ? "suivante" : "constat";
    } catch (erreur) {
      message = "Le calcul a échoué : " + erreur.message;
    }
    occupe = false;
  }

  // Le joueur passe à la mesure suivante : le banc est recréé, la masse revient au repos.
  function mesureSuivante() {
    numeroDuBanc = numeroDuBanc + 1;
    message = "";
    phase = "mesurer";
  }

  // Fin de la scène : on transmet au parent une copie de ce qui a été établi.
  function terminer() {
    if (auContinuer !== null) {
      auContinuer($state.snapshot({ lectureDuRepos: lectureDuRepos, mesures: mesures }));
    }
  }
</script>

{#if phase === "galilee"}
  <Scene2Galilee auRevenir={() => { phase = "courbes"; }} />
{:else if phase === "lune"}
  <Scene2Lune dureeSurLaTerre={mesures[0].duree} auRevenir={() => { phase = "courbes"; }} />
{:else}
  <div class="ecran">
    <!-- La consigne. aria-live : un lecteur d'écran l'annonce quand elle change. -->
    <p class="ecran-consigne consigne" aria-live="polite">{consigne}</p>

    {#if phase !== "courbes"}
      <!-- {#key} : quand le numéro change, le banc est détruit et recréé, à son état de départ. -->
      {#key numeroDuBanc}
        <BancDeMesure {oscillateur}
                      peutTirer={phase === "mesurer" && !occupe}
                      refuser={refuserLeLacher}
                      auRefus={(texte) => { message = texte; }}
                      auDepart={mesureLancee}
                      auBout={mesureFinie}
                      peutLire={phase === "repos"}
                      auLire={lireLeRepos}
                      lectureDuRepos={lectureDuRepos === null ? null : enTexte(lectureDuRepos)}>
          <Graphique {points} {niveaux}
                     titreX="écart au lâcher (cm)" titreY="un aller-retour (s)"
                     xMax={7} pasX={1} yMax={1.5} pasY={0.5} />
        </BancDeMesure>
      {/key}
    {:else}
      <CourbesTemps {courbes} tMax={DUREE_DES_COURBES} xMax={6} instants={PASSAGES} />
    {/if}

    <!-- Le carnet. Ses lignes apparaissent au fil des mesures. -->
    {#if lectureDuRepos !== null}
      <table class="ecran-carnet carnet">
        <thead>
          <tr>
            <th>écart au lâcher</th>
            <th>{NOMBRE_D_ALLERS_RETOURS} allers-retours</th>
            <th>un aller-retour</th>
          </tr>
        </thead>
        <tbody>
          {#each mesures as m (m.periode.id)}
            <tr>
              <td><ValeurAffichee valeur={m.amplitude} avecSymbole={false} /></td>
              <td><ValeurAffichee valeur={m.duree} avecSymbole={false} /></td>
              <td><ValeurAffichee valeur={m.periode} avecSymbole={false} /></td>
            </tr>
          {/each}
          {#if enCours !== null}
            <tr>
              <td><ValeurAffichee valeur={enCours.amplitude} avecSymbole={false} /></td>
              <td><ValeurAffichee valeur={enCours.duree} avecSymbole={false} /></td>
              <td class="vide">?</td>
            </tr>
          {/if}
        </tbody>
      </table>
      <p class="astuce">
        Position de repos : <ValeurAffichee valeur={lectureDuRepos} avecSymbole={false} />
        Touche un nombre pour savoir d'où il vient.
      </p>
    {/if}

    <div class="ecran-panneau">
      {#if phase === "diviser"}
        <button class="bouton-principal" onclick={diviser} disabled={occupe}>
          Diviser par {NOMBRE_D_ALLERS_RETOURS}
        </button>
      {/if}

      {#if phase === "suivante"}
        <button class="bouton-principal" onclick={mesureSuivante}>Mesure suivante</button>
      {/if}

      {#if phase === "constat"}
        <button class="bouton-principal" onclick={() => { phase = "courbes"; }}>Superposer les trois mouvements</button>
      {/if}

      {#if phase === "courbes"}
        {#if auContinuer !== null}
          <button class="bouton-principal" onclick={terminer}>Continuer : les flèches</button>
        {/if}
        <p class="ecran-note">Deux détours facultatifs, sans enjeu :</p>
        <button class="bouton-secondaire" onclick={() => { phase = "galilee"; }}>Compter au pouls, comme à Pise</button>
        <button class="bouton-secondaire" onclick={() => { phase = "lune"; }}>Refaire la mesure sur la Lune</button>
      {/if}

      <Admis phrases={ADMIS_DU_MONTAGE} />
    </div>
  </div>
{/if}

<style>
  .consigne {
    /* Une hauteur fixe, celle de la plus longue consigne : le montage ne se décale pas
       sous le doigt quand la consigne change. */
    min-height: 118px;
  }

  .carnet {
    margin-top: 10px;
  }

  /* Dans le carnet, les étiquettes de valeur sont resserrées pour tenir à trois par ligne.
     :global(…) vise un élément dessiné par un AUTRE composant (ValeurAffichee). */
  .carnet :global(.valeur) {
    min-height: 36px;
    padding: 2px 5px;
    border-left-width: 4px;
    font-size: 13px;
  }

  .carnet .vide {
    color: var(--encre-douce);
    font-weight: 700;
  }

  .astuce {
    display: flex;
    flex-wrap: wrap;            /* le texte passe à la ligne s'il manque de place */
    align-items: center;
    justify-content: center;
    gap: 6px;
    margin: 6px 0 0 0;
    font-size: 12px;
    color: var(--encre-douce);
  }

  .astuce :global(.valeur) {
    min-height: 32px;
    padding: 2px 5px;
    border-left-width: 4px;
    font-size: 12px;
  }
</style>
