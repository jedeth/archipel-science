<!--
  ÉPISODE 2 — SCÈNE 4 « LE CONTRE-EXEMPLE »
  =========================================
  CADRAGE.md : « un pendule lâché à 60° voit sa période s'allonger d'environ 7 %.
  L'isochronisme est la signature de la force proportionnelle. »

  Après le ressort, le joueur pourrait croire que tout ce qui se balance met toujours le
  même temps. Cette scène montre que non : un pendule lâché de loin prend du retard.
  Ce n'est donc pas une propriété de « tout ce qui oscille », mais de la force du ressort,
  proportionnelle à l'écart.

  LES PHASES
    "parier"    le pendule sera-t-il plus lent, lâché de loin ?
    "petit"     lâcher à 10° : l'application chronomètre dix allers-retours ;
    "grand"     lâcher à 60° : même mesure ;
    "diviser"   Giac divise les deux durées par dix, puis calcule l'écart en pour cent ;
    "fin"       la conclusion.

  L'ORIGINE DES VALEURS : les deux durées sont LUES au chronomètre ; les deux périodes et
  le pourcentage sont CALCULÉS par Giac. Les angles de lâcher sont ceux du rapporteur.

  Comme pour le ressort, le monde ne connaît pas de frottement : le pendule ne ralentit pas.
-->
<script>
  // onDestroy : une fonction de Svelte appelée quand le composant disparaît de l'écran.
  import { onDestroy } from "svelte";
  import Pendule from "../../composants/Pendule.svelte";
  import Chronometre from "../../composants/Chronometre.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import { tableDuPendule, angleALInstant } from "../../lib/pendule.js";
  import { allersRetoursFaits, lireChronometre } from "../../lib/temps.js";
  import { calculerEnUnite, demanderAGiac, enEcritureGiac } from "../../lib/giac.js";
  import { enTexte, formaterNombre } from "../../lib/valeurs.js";
  import {
    NOMBRE_D_ALLERS_RETOURS, LONGUEUR_DU_PENDULE, PETIT_ANGLE, GRAND_ANGLE, ADMIS_DU_PENDULE,
    creerPenduleDeLEpisode, creerDuree, creerPeriode
  } from "./donnees.js";

  // Ce que le composant parent nous donne :
  //   carnet      : on y lit la période du ressort mesurée dans la scène 2, pour le rappel ;
  //   auContinuer : la fonction à appeler pour passer à la trouvaille.
  let { carnet = null, auContinuer = null } = $props();

  // ---- Le monde ---------------------------------------------------------------
  // Le mouvement du pendule est calculé une fois pour chaque angle de lâcher, puis lu
  // dans une table (voir src/lib/pendule.js).
  const pendule = creerPenduleDeLEpisode();
  const TABLES = {
    petit: tableDuPendule(pendule, PETIT_ANGLE),
    grand: tableDuPendule(pendule, GRAND_ANGLE)
  };

  const PARIS = [
    { id: "plus", texte: "Plus longtemps" },
    { id: "autant", texte: "Aussi longtemps" },
    { id: "moins", texte: "Moins longtemps" }
  ];

  // ---- L'état -----------------------------------------------------------------
  let phase = $state("parier");
  let pari = $state(null);
  let enMouvement = $state(false);
  let durees = $state({ petit: null, grand: null });      // les deux durées lues
  let periodes = $state({ petit: null, grand: null });    // les deux périodes calculées
  let pourCent = $state(null);                            // l'écart en pour cent, calculé
  let occupe = $state(false);
  let erreur = $state("");
  const horloge = creerHorloge();

  onDestroy(() => horloge.arreter());

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  // La mesure en cours : "petit", "grand", ou null en dehors des mesures.
  let mesure = $derived(phase === "petit" || phase === "grand" ? phase : null);

  // L'angle du pendule à cet instant.
  //   - pendant une mesure : celui que donne la table à l'instant du chronomètre ;
  //   - avant le lâcher : l'angle de lâcher de la mesure qui vient ;
  //   - sinon : à la verticale.
  let angle = $derived.by(() => {
    if (mesure !== null) { return angleALInstant(TABLES[mesure], horloge.etat.temps); }
    return 0;
  });

  let allersRetours = $derived(
    mesure === null ? null : allersRetoursFaits(horloge.etat.temps, TABLES[mesure].periode)
  );

  // Le rappel de ce que le ressort avait donné, si le carnet le contient.
  let periodeDuRessort = $derived(
    carnet !== null && carnet.mesures.length > 0 ? carnet.mesures[0].periode : null
  );

  let consigne = $derived.by(() => {
    if (erreur !== "") { return erreur; }
    if (phase === "parier") {
      return "Le ressort met toujours le même temps. Est-ce vrai de tout ce qui se balance ? " +
        "Voici un pendule : une bille au bout d'un fil de " + LONGUEUR_DU_PENDULE + " cm, comme " +
        "le lustre de Pise en plus petit. On le lâche à " + PETIT_ANGLE + "° de la verticale, " +
        "puis à " + GRAND_ANGLE + "°. Lâché de plus loin, un aller-retour dure-t-il plus longtemps ?";
    }
    if (enMouvement) {
      return "Le pendule se balance de part et d'autre de la verticale. Le chronomètre " +
        "s'arrêtera quand la bille sera revenue dix fois à son point de départ.";
    }
    if (phase === "petit" && durees.petit === null) {
      return "Ton pari : « " + pari.texte + " ». Première mesure : la bille est écartée de " +
        PETIT_ANGLE + "°, un petit angle. Lâche-la.";
    }
    if (phase === "petit") {
      return "Lâché à " + PETIT_ANGLE + "° : " + enTexte(durees.petit) + " pour dix allers-retours. " +
        "Maintenant, de bien plus loin.";
    }
    if (phase === "grand" && durees.grand === null) {
      return "Seconde mesure : la bille est écartée de " + GRAND_ANGLE + "°. Lâche-la.";
    }
    if (phase === "grand") {
      return "Lâché à " + GRAND_ANGLE + "° : " + enTexte(durees.grand) + " pour dix allers-retours, " +
        "contre " + enTexte(durees.petit) + " à " + PETIT_ANGLE + "°. Les deux durées ne sont pas les mêmes.";
    }
    if (phase === "diviser") {
      return "Un aller-retour dure " + enTexte(periodes.petit) + " à " + PETIT_ANGLE + "°, et " +
        enTexte(periodes.grand) + " à " + GRAND_ANGLE + "° : environ " +
        formaterNombre(pourCent, 0) + " % de plus. Lâché de loin, le pendule prend du retard.";
    }
    return "Le pendule n'obéit pas à la même loi que le ressort : la force qui ramène la bille " +
      "n'est pas proportionnelle à son écart. Quand l'écart double, elle fait moins que doubler : " +
      "la bille n'est pas ramenée assez fort pour rattraper son retard. Mettre toujours le même " +
      "temps est donc la marque d'une force proportionnelle à l'écart, celle du ressort.";
  });

  // ---- Les actions du joueur --------------------------------------------------

  function parier(reponse) {
    pari = reponse;
    phase = "petit";
  }

  // Lâche le pendule pour la mesure en cours : le chronomètre part.
  function lacher() {
    const laquelle = mesure;
    const dureeDeLaMesure = NOMBRE_D_ALLERS_RETOURS * TABLES[laquelle].periode;
    enMouvement = true;
    erreur = "";
    horloge.demarrer({
      jusqua: dureeDeLaMesure,
      auBout: () => {
        enMouvement = false;
        // La durée est une valeur LUE au chronomètre, au centième de seconde.
        // Les deux mesures du pendule portent les numéros 1 (petit angle) et 2 (grand angle).
        durees[laquelle] = creerDuree(
          laquelle === "petit" ? 1 : 2,
          lireChronometre(dureeDeLaMesure),
          "le pendule"
        );
      }
    });
  }

  // On passe de la première mesure à la seconde : le chronomètre revient à zéro.
  function passerAuGrandAngle() {
    horloge.remettreAZero();
    phase = "grand";
  }

  // Giac divise les deux durées par dix, puis compare les deux périodes.
  async function diviser() {
    occupe = true;
    erreur = "";
    try {
      const petite = await calculerEnUnite("(" + enEcritureGiac(durees.petit) + ")/" + NOMBRE_D_ALLERS_RETOURS, "s");
      const grande = await calculerEnUnite("(" + enEcritureGiac(durees.grand) + ")/" + NOMBRE_D_ALLERS_RETOURS, "s");
      periodes = {
        petit: creerPeriode(1, durees.petit, petite),
        grand: creerPeriode(2, durees.grand, grande)
      };
      // L'écart en pour cent : (grande − petite) ÷ petite × 100. Des secondes divisées par
      // des secondes donnent un nombre sans unité : Giac répond par un nombre seul, que
      // parseFloat change de texte en nombre.
      const reponse = await demanderAGiac(
        "evalf(((" + enEcritureGiac(periodes.grand) + ")-(" + enEcritureGiac(periodes.petit) + "))/(" +
        enEcritureGiac(periodes.petit) + ")*100)"
      );
      const nombreLu = parseFloat(reponse);
      if (Number.isNaN(nombreLu)) { throw new Error("réponse inattendue de Giac : " + reponse); }
      pourCent = nombreLu;
      horloge.remettreAZero();
      phase = "diviser";
    } catch (probleme) {
      erreur = "Le calcul a échoué : " + probleme.message;
    }
    occupe = false;
  }
</script>

<div class="ecran">
  <p class="ecran-consigne consigne" aria-live="polite">{consigne}</p>

  <div class="dessin">
    <!-- Avant le lâcher, la bille est tenue à l'angle de la mesure qui vient. -->
    <Pendule angle={mesure !== null && !enMouvement && durees[mesure] === null
               ? (mesure === "petit" ? PETIT_ANGLE : GRAND_ANGLE)
               : angle}
             marques={[PETIT_ANGLE, GRAND_ANGLE]} />
  </div>

  {#if phase !== "parier"}
    <div class="chrono">
      <Chronometre temps={horloge.etat.temps} allersRetours={allersRetours ?? 0}
                   total={NOMBRE_D_ALLERS_RETOURS} enMarche={horloge.etat.enMarche} />
    </div>
  {/if}

  <!-- Le carnet : les deux durées lues, puis les deux périodes calculées. -->
  {#if durees.petit !== null}
    <table class="ecran-carnet carnet">
      <thead>
        <tr>
          <th>lâché à</th>
          <th>{NOMBRE_D_ALLERS_RETOURS} allers-retours</th>
          <th>un aller-retour</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>{PETIT_ANGLE}°</td>
          <td><ValeurAffichee valeur={durees.petit} avecSymbole={false} /></td>
          <td>{#if periodes.petit !== null}<ValeurAffichee valeur={periodes.petit} avecSymbole={false} />{:else}?{/if}</td>
        </tr>
        {#if durees.grand !== null}
          <tr>
            <td>{GRAND_ANGLE}°</td>
            <td><ValeurAffichee valeur={durees.grand} avecSymbole={false} /></td>
            <td>{#if periodes.grand !== null}<ValeurAffichee valeur={periodes.grand} avecSymbole={false} />{:else}?{/if}</td>
          </tr>
        {/if}
      </tbody>
    </table>
  {/if}

  <div class="ecran-panneau">
    {#if phase === "parier"}
      <Choix reponses={PARIS} choisie={pari} auChoisir={parier} />
    {/if}

    {#if mesure !== null && !enMouvement && durees[mesure] === null}
      <button class="bouton-principal" onclick={lacher}>
        Lâcher à {mesure === "petit" ? PETIT_ANGLE : GRAND_ANGLE}°
      </button>
    {/if}

    {#if phase === "petit" && durees.petit !== null}
      <button class="bouton-principal" onclick={passerAuGrandAngle}>Passer à {GRAND_ANGLE}°</button>
    {/if}

    {#if phase === "grand" && durees.grand !== null}
      <button class="bouton-principal" onclick={diviser} disabled={occupe}>
        Diviser par {NOMBRE_D_ALLERS_RETOURS} et comparer
      </button>
    {/if}

    {#if phase === "diviser"}
      <p class="ecran-note">
        {pari.id === "plus" ? "C'était ton pari." : "Ton pari était : « " + pari.texte + " »."}
        {#if periodeDuRessort !== null}
          Le ressort, lui, donnait {enTexte(periodeDuRessort)} à chaque lâcher.
        {/if}
      </p>
      <button class="bouton-principal" onclick={() => { phase = "fin"; }}>Pourquoi cette différence ?</button>
    {/if}

    {#if phase === "fin" && auContinuer !== null}
      <button class="bouton-principal" onclick={auContinuer}>Continuer : ta trouvaille</button>
    {/if}

    <Admis phrases={ADMIS_DU_PENDULE} />
  </div>
</div>

<style>
  .consigne {
    min-height: 150px;        /* la hauteur de la plus longue consigne : le dessin ne saute pas */
  }

  /* Le dessin n'occupe pas toute la largeur : il resterait sinon trop haut pour l'écran. */
  .dessin {
    width: 88%;
    margin: 0 auto;
  }

  .chrono {
    width: 60%;
    margin: 6px auto 0 auto;
  }

  .carnet {
    margin-top: 10px;
  }

  .carnet :global(.valeur) {
    min-height: 36px;
    padding: 2px 5px;
    border-left-width: 4px;
    font-size: 13px;
  }
</style>
