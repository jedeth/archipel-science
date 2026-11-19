<!--
  ÉPISODE 3a — SCÈNE 2 « EXPLORER ET REDRESSER »
  ==============================================
  CADRAGE.md : « le joueur ajoute des masses, l'application chronomètre. T en fonction de m
  donne une courbe. Trois boutons : √T, 1/T, T². Avec T², la courbe devient une droite.
  On recommence en changeant de ressort. »

  LE DÉROULEMENT est une suite de PHASES. Aucune ne se termine toute seule : même quand
  le chronomètre s'arrête, c'est le joueur qui décide de continuer.

    "mesurer"    choisir une masse, la tirer, la lâcher : l'application chronomètre cinq
                 allers-retours ;
    "diviser"    (première mesure seulement) diviser la durée par cinq, avec Giac ;
    "suivante"   la mesure est inscrite au carnet : on passe à une autre masse ;
    "courbe"     les quatre points du ressort souple : ils ne sont pas sur une droite ;
    "redresser"  les trois boutons : chacun transforme T, un seul aligne les points ;
    "constat"    le ressort raide est mesuré lui aussi : deux droites, deux pentes.

  Les phases "mesurer", "diviser" et "suivante" sont jouées deux fois : avec le ressort
  souple, puis avec le ressort raide.

  L'ORIGINE DES VALEURS (déclarée dans donnees.js) :
    - la masse suspendue est ADMISE : c'est la valeur gravée ;
    - la durée de cinq allers-retours est LUE au chronomètre ;
    - la durée d'un aller-retour (la période T) est CALCULÉE : une division, faite par Giac ;
    - T², √T et 1/T sont CALCULÉES à partir de T, par Giac.

  PROPOSITIONS DE CLAUDE, à valider par Jérôme :
    - le joueur divise lui-même la première durée ; pour les sept suivantes, l'application
      le fait pour lui, et le dit (règle 8 : « une mesure faite pour le joueur est annoncée
      comme telle ») ;
    - sur le ressort raide, le graphique reste en T² : l'application élève aussi au carré.
-->
<script>
  import BancDeMesure from "../../composants/BancDeMesure.svelte";
  import Graphique from "../../composants/Graphique.svelte";
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Admis from "../../composants/Admis.svelte";
  import { calculerEnUnite, enEcritureGiac } from "../../lib/giac.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import {
    RAIDEUR_SOUPLE, RAIDEUR_RAIDE, MASSES, NOMBRE_D_ALLERS_RETOURS,
    REDRESSEMENTS, REDRESSEMENT_DROIT, AXE_DE_LA_PERIODE, AXE_DE_LA_MASSE,
    ADMIS_DU_MONTAGE, ADMIS_DU_REDRESSEMENT, BONNE_REPONSE_DU_PARI,
    creerOscillateurPour, amplitudeMaxPour, estRaide, nomDuRessort, mesuresDuRessort,
    creerMasse, creerDuree, creerPeriode, creerRedressee
  } from "./donnees.js";

  // Ce que le composant parent nous donne :
  //   pari        : le pari de la scène 1 ({ id, texte }), ou null ;
  //   auContinuer : la fonction à appeler à la fin, avec { mesures }.
  let { pari = null, auContinuer = null } = $props();

  // ---- L'état de la scène -----------------------------------------------------
  let phase = $state("mesurer");
  let raideur = $state(RAIDEUR_SOUPLE);   // le ressort en place : 4 puis 16 N/m
  let masseChoisie = $state(MASSES[0]);   // la masse suspendue, en grammes
  // Les lignes du carnet : { raideur, masse, duree, periode, carre }.
  // "carre" n'est rempli que pour le ressort raide (T² calculé à chaque mesure).
  let mesures = $state([]);
  let enCours = $state(null);             // la mesure en attente de division : { raideur, masse, duree }
  let numeroDuBanc = $state(1);           // change à chaque nouvelle mesure : le banc repart du repos
  let enMouvement = $state(false);        // la masse est-elle en train d'osciller ?
  let occupe = $state(false);             // vrai pendant que Giac calcule
  let message = $state("");               // une remarque ponctuelle (erreur de calcul)

  // Le redressement affiché sur le graphique, ou null pour la période elle-même.
  let redressement = $state(null);
  // Les valeurs déjà calculées pour le ressort souple, rangées par redressement :
  //   { carre: [quatre valeurs], racine: […] }. Un redressement absent n'a pas été essayé.
  let redressees = $state({});

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  // Le monde : le ressort en place et la masse choisie.
  let oscillateur = $derived(creerOscillateurPour(raideur, masseChoisie));

  // Les mesures de chaque ressort, de la masse la plus légère à la plus lourde.
  let mesuresSouples = $derived(mesuresDuRessort(mesures, RAIDEUR_SOUPLE));
  let mesuresRaides = $derived(mesuresDuRessort(mesures, RAIDEUR_RAIDE));
  let mesuresDuRessortEnPlace = $derived(estRaide(raideur) ? mesuresRaides : mesuresSouples);

  // Les masses qui restent à mesurer sur le ressort en place.
  let massesRestantes = $derived(
    MASSES.filter((m) => !mesuresDuRessortEnPlace.some((mesure) => mesure.masse.nombre === m))
  );

  // Les boutons du choix de la masse : « 25 g », « 50 g »…
  let boutonsDesMasses = $derived(massesRestantes.map((m) => ({ id: String(m), texte: m + " g" })));

  // Le joueur a-t-il trouvé le redressement qui aligne les points ?
  let courbeRedressee = $derived(REDRESSEMENT_DROIT.id in redressees);

  // ---- Le graphique -------------------------------------------------------------
  // L'axe vertical : celui du redressement affiché, ou celui de la période.
  let axeVertical = $derived(redressement ?? AXE_DE_LA_PERIODE);

  // Les points du ressort souple : la masse en bas, la période (ou sa transformée) à gauche.
  let points = $derived.by(() => {
    if (redressement === null) {
      return mesuresSouples.map((m) => ({ x: m.masse.nombre, y: m.periode.nombre }));
    }
    const valeurs = redressees[redressement.id] ?? [];
    return valeurs.map((valeur, i) => ({ x: mesuresSouples[i].masse.nombre, y: valeur.nombre }));
  });

  // Les points du ressort raide, toujours en T² : des carrés orange.
  let pointsRaides = $derived(mesuresRaides.map((m) => ({ x: m.masse.nombre, y: m.carre.nombre })));

  // La pente de la droite qui part de l'origine et passe par le premier point d'une série.
  function penteParLePremier(serie) {
    return serie.length > 0 ? serie[0].y / serie[0].x : null;
  }

  // Les droites : celle du ressort souple dès que ses quatre points sont là ; celle du
  // ressort raide au constat final.
  let droites = $derived.by(() => {
    const liste = [];
    const montrerLaPremiere = phase === "courbe" || phase === "redresser" || estRaide(raideur);
    if (montrerLaPremiere && points.length > 0) {
      liste.push({ pente: penteParLePremier(points), sorte: "principale" });
    }
    if (phase === "constat" && pointsRaides.length > 0) {
      liste.push({ pente: penteParLePremier(pointsRaides), sorte: "secondaire" });
    }
    return liste;
  });

  // Le graphique est-il affiché en grand, à la place du banc de mesure ?
  let graphiqueEnGrand = $derived(phase === "courbe" || phase === "redresser" || phase === "constat");

  // ---- Les phrases --------------------------------------------------------------

  // Trouve une mesure par sa masse dans une série, ou null.
  function mesureDe(serie, masseEnGrammes) {
    return serie.find((m) => m.masse.nombre === masseEnGrammes) ?? null;
  }

  // Écrit un nombre de secondes en texte : « 0,496 s ».
  function secondes(valeur) {
    return formaterNombre(valeur.nombre, 3) + " s";
  }

  // La phrase qui rappelle le pari de la scène 1, sans jugement.
  let retourSurLePari = $derived.by(() => {
    if (pari === null) { return ""; }
    if (pari.id === BONNE_REPONSE_DU_PARI) { return "C'était ton pari."; }
    return "Ton pari était : « " + pari.texte + " ».";
  });

  // La consigne affichée en haut de l'écran, selon la phase.
  let consigne = $derived.by(() => {
    if (message !== "") { return message; }

    if (phase === "mesurer" && enMouvement) {
      return "La masse oscille autour de sa position de repos. Le chronomètre, déclenché au " +
        "lâcher, s'arrêtera tout seul quand elle sera revenue cinq fois à son point de départ.";
    }
    if (phase === "mesurer" && mesures.length === 0) {
      return "Le ressort souple porte la masse de " + masseChoisie + " g. Saisis l'anneau sous " +
        "la masse, tire-la vers le bas, puis lâche : le chronomètre part à cet instant. " +
        "Tu peux aussi commencer par une autre masse.";
    }
    if (phase === "mesurer" && estRaide(raideur) && mesuresRaides.length === 0) {
      return "Voici le ressort raide, au fil plus épais, avec la masse de " + masseChoisie +
        " g. Il s'allonge peu : tu ne peux la tirer que d'un petit écart. Tire, puis lâche.";
    }
    if (phase === "mesurer") {
      return "Le " + nomDuRessort(raideur) + " porte maintenant la masse de " + masseChoisie +
        " g. Tire-la vers le bas, puis lâche.";
    }
    if (phase === "diviser") {
      return "La masse est revenue cinq fois à son point de départ : le chronomètre s'est " +
        "arrêté. Il te donne la durée de " + NOMBRE_D_ALLERS_RETOURS + " allers-retours. " +
        "Divise-la par " + NOMBRE_D_ALLERS_RETOURS + " pour avoir celle d'un seul : la période, notée T.";
    }
    if (phase === "suivante" && estRaide(raideur)) {
      return "La mesure est inscrite au carnet. L'application a divisé la durée par " +
        NOMBRE_D_ALLERS_RETOURS + ", puis élevé T au carré, comme tu l'as fait : un carré " +
        "orange est apparu sur le graphique.";
    }
    if (phase === "suivante" && mesures.length === 1) {
      return "La mesure est inscrite au carnet, et un point est apparu sur le graphique : en " +
        "bas, la masse ; à gauche, la période T. Pour les mesures suivantes, l'application " +
        "divisera par " + NOMBRE_D_ALLERS_RETOURS + " à ta place.";
    }
    if (phase === "suivante") {
      return "La mesure est inscrite au carnet. L'application a divisé la durée par " +
        NOMBRE_D_ALLERS_RETOURS + " pour toi : un nouveau point est apparu sur le graphique.";
    }
    if (phase === "courbe") {
      const legere = mesureDe(mesuresSouples, MASSES[0]);
      const lourde = mesureDe(mesuresSouples, MASSES[MASSES.length - 1]);
      return "Plus la masse est lourde, plus la période est longue. De " + MASSES[0] + " g à " +
        MASSES[MASSES.length - 1] + " g, quatre fois plus, elle passe de " + secondes(legere.periode) +
        " à " + secondes(lourde.periode) + " : elle double. " +
        (retourSurLePari === "" ? "" : retourSurLePari + " ") +
        "Mais regarde la droite, qui part de l'origine et passe par le premier point : si T " +
        "était proportionnelle à la masse, les quatre points seraient dessus. Ils passent en " +
        "dessous : c'est une courbe.";
    }
    if (phase === "redresser" && redressement === null) {
      return "Une courbe se lit mal. On cherche à la redresser : au lieu de porter T sur le " +
        "graphique, on porte un nombre calculé à partir de T. Trois essais possibles : sa " +
        "racine carrée, son inverse, son carré. Touche un bouton.";
    }
    if (phase === "redresser") {
      return redressement.constat;
    }
    // Le constat final : les deux droites.
    const souple = mesureDe(mesuresSouples, MASSES[MASSES.length - 1]);
    const raide = mesureDe(mesuresRaides, MASSES[MASSES.length - 1]);
    return "Le ressort raide donne lui aussi une droite qui part de l'origine, moins inclinée. " +
      "Pour " + MASSES[MASSES.length - 1] + " g, T² vaut " + formaterNombre(raide.carre.nombre, 3) +
      " s² au lieu de " + formaterNombre(redressees[REDRESSEMENT_DROIT.id][MASSES.length - 1].nombre, 3) +
      " s² : quatre fois moins. Et la période passe de " + secondes(souple.periode) + " à " +
      secondes(raide.periode) + " : deux fois moins. Un ressort quatre fois plus raide, une " +
      "période deux fois plus courte : encore un carré caché.";
  });

  // ---- Les actions du joueur --------------------------------------------------

  // Le joueur choisit une autre masse : le banc est recréé avec elle.
  function choisirLaMasse(bouton) {
    masseChoisie = Number(bouton.id);
    numeroDuBanc = numeroDuBanc + 1;
    message = "";
  }

  // La masse vient d'être lâchée.
  function mesureLancee() {
    message = "";
    enMouvement = true;
  }

  // Le chronomètre s'est arrêté : on fabrique la durée lue. Le joueur divise lui-même la
  // toute première ; ensuite, l'application le fait pour lui.
  async function mesureFinie(resultat) {
    enMouvement = false;
    enCours = {
      raideur: raideur,
      masse: creerMasse(masseChoisie),
      duree: creerDuree(raideur, masseChoisie, resultat.duree)
    };
    if (mesures.length === 0) {
      phase = "diviser";
    } else {
      await diviser();
    }
  }

  // Giac divise la durée de cinq allers-retours par cinq : par exemple "(2.48_s)/5",
  // demandé en secondes. Sur le ressort raide, il élève aussi la période au carré.
  // "async" : la fonction attend la réponse de Giac.
  async function diviser() {
    occupe = true;
    message = "";
    try {
      const calcul = "(" + enEcritureGiac(enCours.duree) + ")/" + NOMBRE_D_ALLERS_RETOURS;
      const quotient = await calculerEnUnite(calcul, "s");
      const laPeriode = creerPeriode(enCours.raideur, enCours.masse.nombre, enCours.duree, quotient);
      const carre = estRaide(enCours.raideur) ? await redresser(REDRESSEMENT_DROIT, laPeriode) : null;
      mesures.push({ ...enCours, periode: laPeriode, carre: carre });
      enCours = null;
      phase = "suivante";
    } catch (erreur) {
      // On recommence cette mesure : le banc est recréé, la masse revient au repos.
      message = "Le calcul a échoué : " + erreur.message + " Refais la mesure.";
      enCours = null;
      numeroDuBanc = numeroDuBanc + 1;
      phase = "mesurer";
    }
    occupe = false;
  }

  // Giac transforme une période : par exemple "(0.994_s)^2", demandé en secondes carrées.
  // Rend la valeur calculée.
  async function redresser(unRedressement, laPeriode) {
    const resultat = await calculerEnUnite(
      unRedressement.enGiac(enEcritureGiac(laPeriode)), unRedressement.uniteGiac
    );
    return creerRedressee(unRedressement, laPeriode, resultat);
  }

  // Après une mesure : une autre masse, ou la suite de la scène s'il n'en reste plus.
  function apresLaMesure() {
    message = "";
    if (massesRestantes.length > 0) {
      masseChoisie = massesRestantes[0];
      numeroDuBanc = numeroDuBanc + 1;
      phase = "mesurer";
    } else {
      phase = estRaide(raideur) ? "constat" : "courbe";
    }
  }

  // Le joueur touche un des trois boutons de redressement. La première fois, Giac calcule
  // les quatre valeurs ; ensuite, on les retrouve dans "redressees".
  async function essayer(bouton) {
    const choisi = REDRESSEMENTS.find((r) => r.id === bouton.id);
    message = "";
    if (!(choisi.id in redressees)) {
      occupe = true;
      try {
        const valeurs = [];
        for (const mesure of mesuresSouples) {
          valeurs.push(await redresser(choisi, mesure.periode));
        }
        redressees[choisi.id] = valeurs;
      } catch (erreur) {
        message = "Le calcul a échoué : " + erreur.message;
        occupe = false;
        return;
      }
      occupe = false;
    }
    redressement = choisi;
  }

  // On décroche le ressort souple et on accroche le ressort raide. Le graphique reste en T².
  function changerDeRessort() {
    redressement = REDRESSEMENT_DROIT;
    raideur = RAIDEUR_RAIDE;
    masseChoisie = MASSES[0];
    numeroDuBanc = numeroDuBanc + 1;
    message = "";
    phase = "mesurer";
  }

  // Fin de la scène : on transmet au parent une copie de ce qui a été établi. Chaque mesure
  // du ressort souple reçoit le carré de sa période, calculé pendant le redressement.
  function terminer() {
    if (auContinuer === null) { return; }
    const carres = redressees[REDRESSEMENT_DROIT.id];
    const completes = [
      ...mesuresSouples.map((m, i) => ({ ...m, carre: carres[i] })),
      ...mesuresRaides
    ];
    auContinuer($state.snapshot({ mesures: completes }));
  }
</script>

<div class="ecran">
  <!-- La consigne. aria-live : un lecteur d'écran l'annonce quand elle change. -->
  <p class="ecran-consigne consigne" class:longue={graphiqueEnGrand} aria-live="polite">{consigne}</p>

  {#if graphiqueEnGrand}
    <!-- Le graphique seul, en grand : c'est lui qu'on regarde. -->
    <Graphique {points} autresPoints={pointsRaides} {droites}
               titreX={AXE_DE_LA_MASSE.titreX} xMax={AXE_DE_LA_MASSE.xMax} pasX={AXE_DE_LA_MASSE.pasX}
               titreY={axeVertical.titreY} yMax={axeVertical.yMax} pasY={axeVertical.pasY} />
    {#if phase === "constat"}
      <p class="legende">
        <span class="rond"></span> ressort souple
        <span class="carre"></span> ressort raide
      </p>
    {/if}
  {:else}
    <!-- Le choix de la masse, tant que rien ne bouge. -->
    {#if phase === "mesurer" && !enMouvement && massesRestantes.length > 1}
      <div class="masses">
        <span class="titre-masses">Masse suspendue :</span>
        <Choix reponses={boutonsDesMasses}
               choisie={boutonsDesMasses.find((b) => b.id === String(masseChoisie)) ?? null}
               auChoisir={choisirLaMasse} />
      </div>
    {/if}

    <!-- {#key} : quand le numéro change, le banc est détruit et recréé, à son état de départ. -->
    {#key numeroDuBanc}
      <BancDeMesure {oscillateur}
                    allersRetours={NOMBRE_D_ALLERS_RETOURS}
                    amplitudeMax={amplitudeMaxPour(raideur, masseChoisie)}
                    loupeAuTirer={false}
                    ressortRaide={estRaide(raideur)}
                    peutTirer={phase === "mesurer" && !occupe}
                    auDepart={mesureLancee}
                    auBout={mesureFinie}>
        <Graphique {points} autresPoints={pointsRaides} {droites}
                   titreX={AXE_DE_LA_MASSE.titreX} xMax={AXE_DE_LA_MASSE.xMax} pasX={AXE_DE_LA_MASSE.pasX}
                   titreY={axeVertical.titreY} yMax={axeVertical.yMax} pasY={axeVertical.pasY} />
      </BancDeMesure>
    {/key}
  {/if}

  <!-- Les trois boutons de redressement. -->
  {#if phase === "redresser"}
    <div class="redressements">
      <Choix reponses={REDRESSEMENTS.map((r) => ({ id: r.id, texte: r.bouton }))}
             choisie={redressement === null ? null : { id: redressement.id }}
             bloque={occupe}
             auChoisir={essayer} />
    </div>
  {/if}

  <!-- Le carnet du ressort en place. Ses lignes apparaissent au fil des mesures. -->
  {#if mesuresDuRessortEnPlace.length > 0 || enCours !== null}
    <table class="ecran-carnet carnet">
      <thead>
        <tr>
          <th>masse</th>
          <th>{NOMBRE_D_ALLERS_RETOURS} allers-retours</th>
          <th>période T</th>
          {#if estRaide(raideur)}
            <th>T²</th>
          {:else if redressement !== null}
            <th>{redressement.bouton}</th>
          {/if}
        </tr>
      </thead>
      <tbody>
        {#each mesuresDuRessortEnPlace as m, i (m.periode.id)}
          <tr>
            <td><ValeurAffichee valeur={m.masse} avecSymbole={false} /></td>
            <td><ValeurAffichee valeur={m.duree} avecSymbole={false} /></td>
            <td><ValeurAffichee valeur={m.periode} avecSymbole={false} /></td>
            {#if estRaide(raideur)}
              <td><ValeurAffichee valeur={m.carre} avecSymbole={false} /></td>
            {:else if redressement !== null}
              <td><ValeurAffichee valeur={redressees[redressement.id][i]} avecSymbole={false} /></td>
            {/if}
          </tr>
        {/each}
        {#if enCours !== null}
          <tr>
            <td><ValeurAffichee valeur={enCours.masse} avecSymbole={false} /></td>
            <td><ValeurAffichee valeur={enCours.duree} avecSymbole={false} /></td>
            <td class="vide">?</td>
          </tr>
        {/if}
      </tbody>
    </table>
    <p class="astuce">
      Carnet du {nomDuRessort(raideur)}. Touche un nombre pour savoir d'où il vient.
    </p>
  {/if}

  <div class="ecran-panneau">
    {#if phase === "diviser"}
      <button class="bouton-principal" onclick={diviser} disabled={occupe}>
        Diviser par {NOMBRE_D_ALLERS_RETOURS}
      </button>
    {/if}

    {#if phase === "suivante"}
      <button class="bouton-principal" onclick={apresLaMesure}>
        {#if massesRestantes.length > 0}
          Masse suivante
        {:else if estRaide(raideur)}
          Comparer les deux ressorts
        {:else}
          Regarder les quatre points
        {/if}
      </button>
    {/if}

    {#if phase === "courbe"}
      <button class="bouton-principal" onclick={() => { phase = "redresser"; }}>
        Chercher à redresser la courbe
      </button>
    {/if}

    {#if phase === "redresser" && courbeRedressee && redressement !== null && redressement.droite}
      <button class="bouton-principal" onclick={changerDeRessort}>Changer de ressort</button>
    {/if}

    {#if phase === "constat" && auContinuer !== null}
      <button class="bouton-principal" onclick={terminer}>Continuer : les flèches</button>
    {/if}

    <Admis phrases={graphiqueEnGrand ? ADMIS_DU_REDRESSEMENT : ADMIS_DU_MONTAGE} />
  </div>
</div>

<style>
  .consigne {
    /* Une hauteur fixe, celle de la plus longue consigne des mesures : le montage ne se
       décale pas sous le doigt quand la consigne change. */
    min-height: 118px;
  }

  /* Devant le graphique en grand, la consigne est plus longue et rien ne se fait glisser :
     elle prend la place qu'il lui faut. */
  .consigne.longue {
    min-height: 0;
  }

  /* Le choix de la masse : un titre, puis les boutons sur une ligne. */
  .masses {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }

  .titre-masses {
    flex: 0 0 auto;
    font-size: 13px;
    font-weight: 700;
    color: var(--encre-douce);
  }

  /* Dans cette rangée, les boutons sont plus petits que ceux d'une question. */
  .masses :global(.reponse) {
    min-height: 40px;
    padding: 4px 2px;
    font-size: 14px;
  }

  .redressements {
    margin-top: 10px;
  }

  /* La légende des deux séries de points, sous le graphique. */
  .legende {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    margin: 6px 0 0 0;
    font-size: 13px;
  }

  .rond, .carre {
    display: inline-block;
    width: 11px;
    height: 11px;
  }

  .rond {
    border-radius: 50%;
    background: var(--calculee);
  }

  .carre {
    margin-left: 12px;
    background: #d97706;
  }

  .carnet {
    margin-top: 10px;
  }

  /* Dans le carnet, les étiquettes de valeur sont resserrées pour tenir à quatre par ligne.
     :global(…) vise un élément dessiné par un AUTRE composant (ValeurAffichee). */
  .carnet :global(.valeur) {
    min-height: 36px;
    padding: 2px 4px;
    border-left-width: 4px;
    font-size: 12px;
  }

  .carnet .vide {
    color: var(--encre-douce);
    font-weight: 700;
  }

  .astuce {
    margin: 6px 0 0 0;
    font-size: 12px;
    text-align: center;
    color: var(--encre-douce);
  }
</style>
