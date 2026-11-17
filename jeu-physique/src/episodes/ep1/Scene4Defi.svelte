<!--
  ÉPISODE 1 — SCÈNE 4 « LE DÉFI »
  ===============================
  Matrice d'un épisode, étape 8 : « la connaissance neuve sert à résoudre un problème concret ».
  CADRAGE.md : « peser un objet inconnu avec le ressort. En surcharge, les points quittent
  la droite : la loi a un domaine de validité. »

  PREMIÈRE PARTIE : PESER. Le ressort, dont on connaît maintenant le nombre k, devient un
  instrument de mesure. La chaîne des valeurs est celle que le cadrage annonçait
  (« dans le défi de l'épisode 1, la masse est calculée à partir d'un allongement ») :

      position lue  →  allongement (calculé)  →  force (calculée, par F = k x)
                    →  masse (calculée, la force divisée par g)

  Puis une balance donne la masse par une autre voie, et on compare.

  SECONDE PARTIE : LA SURCHARGE. On charge le ressort au-delà des mesures de la scène 1 :
  les nouveaux points quittent la droite. La loi n'est vraie que dans un domaine.
  Ces mesures-là sont faites pour le joueur (la règle du montage est trop courte), et la
  scène le lui dit.

  Les PHASES :
    "pari"        estimer la masse de l'objet, avant toute mesure ;
    "lire"        lire la position du bout du ressort ;
    "allongement" calculer l'allongement ;
    "force"       calculer la force par F = k x ;
    "masse"       choisir l'opération qui donne la masse, puis la calculer ;
    "balance"     poser l'objet sur une balance et comparer ;
    "surcharge"   parier, puis charger le ressort au-delà de ses limites.
-->
<script>
  import Montage from "../../composants/Montage.svelte";
  import Graphique from "../../composants/Graphique.svelte";
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { creerRessort, positionDuBout, lireRegle, allongementEnSurcharge } from "../../lib/ressort.js";
  import { calculerAvecUnites, calculerEnUnite, enEcritureGiac } from "../../lib/giac.js";
  import { enTexte } from "../../lib/valeurs.js";
  import {
    MASSE_DE_L_OBJET, CHARGES_EN_SURCHARGE, pointsDuCarnet,
    creerLectureObjet, creerAllongementObjet, creerForceObjet, creerMasseObjet, creerMasseBalance
  } from "./donnees.js";

  // Ce que le composant parent nous donne :
  //   carnet      : ce que les scènes précédentes ont établi. On y lit la lecture à vide
  //                 et les mesures (scène 1), g et k (scène 3) ;
  //   auContinuer : la fonction à appeler à la fin de la scène.
  let { carnet, auContinuer = null } = $props();

  // ---- Le monde ---------------------------------------------------------------
  const ressort = creerRessort();
  // La position exacte du bout du ressort quand l'objet y pend. Le joueur ne la voit
  // qu'à travers la règle, lue au millimètre.
  const POSITION = positionDuBout(ressort, MASSE_DE_L_OBJET);

  // ---- L'état de la scène -----------------------------------------------------
  let phase = $state("pari");
  let pari = $state(null);              // l'estimation du joueur, avant toute mesure
  let lecture = $state(null);           // la position lue avec l'objet
  let allongementObjet = $state(null);  // l'allongement calculé
  let force = $state(null);             // la force calculée
  let masse = $state(null);             // la masse calculée
  let balance = $state(null);           // la masse lue sur la balance
  let operation = $state(null);         // l'opération choisie dans la phase "masse"
  let refus = $state("");               // ce que Giac répond à une opération impossible
  let occupe = $state(false);           // vrai pendant que Giac calcule
  let erreur = $state("");              // un message si un calcul échoue
  let pariSurcharge = $state(null);     // le pari sur les points en surcharge
  let nbCharges = $state(0);            // combien de charges en surcharge ont été ajoutées

  // ---- Les réponses proposées -------------------------------------------------
  const ESTIMATIONS = [
    { id: "150", texte: "150 g" },
    { id: "250", texte: "250 g" },
    { id: "350", texte: "350 g" }
  ];
  const OPERATIONS = [
    { id: "diviser", texte: "La diviser par g" },
    { id: "multiplier", texte: "La multiplier par g" }
  ];
  const PARIS_SURCHARGE = [
    { id: "dessus", texte: "Au-dessus de la droite" },
    { id: "sur", texte: "Sur la droite" },
    { id: "dessous", texte: "Au-dessous" }
  ];

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  // Les points de la scène 1, et la pente de leur droite (calculée sur le dernier point).
  let points = $derived(pointsDuCarnet(carnet.mesures));
  let pente = $derived(points[points.length - 1].y / points[points.length - 1].x);

  // Les points de la surcharge déjà ajoutés. slice(0, n) garde les n premières charges.
  let pointsSurcharge = $derived(
    CHARGES_EN_SURCHARGE.slice(0, nbCharges).map((charge) => ({
      x: charge,
      y: lireRegle(allongementEnSurcharge(ressort, charge))
    }))
  );
  let surchargeFinie = $derived(nbCharges === CHARGES_EN_SURCHARGE.length);

  // L'écart entre les deux pesées, en grammes. Math.abs retire le signe.
  let ecartDesPesees = $derived(
    masse === null || balance === null ? null : Math.abs(masse.nombre - balance.nombre)
  );

  let consigne = $derived.by(() => {
    if (erreur !== "") { return erreur; }

    if (phase === "pari") {
      return "Voici un objet dont personne ne connaît la masse. Il pend au ressort, à la place " +
        "des masses marquées, et il est immobile. Avant toute mesure, d'après l'allongement " +
        "que tu vois : quelle est sa masse, à ton avis ?";
    }
    if (phase === "lire") {
      return "L'objet pend au ressort, immobile. Touche le repère rouge pour lire sa position " +
        "sur la règle.";
    }
    if (phase === "allongement") {
      return "Tu viens de lire la position avec l'objet. La position sans rien, tu l'as lue dans " +
        "la scène 1 : " + enTexte(carnet.lectureAVide) + ". Leur différence est l'allongement du ressort.";
    }
    if (phase === "force") {
      return "Tu connais l'allongement x du ressort, et son nombre k, calculé dans la scène 3. " +
        "La loi F = k x donne la force que le ressort exerce sur l'objet.";
    }
    if (phase === "masse") {
      if (refus !== "") { return refus; }
      return "L'objet est immobile : la force du ressort est égale à son poids. Et le poids vaut " +
        "la masse multipliée par g. Tu connais la force : pour trouver la masse, que fais-tu ?";
    }
    if (phase === "balance") {
      if (balance === null) {
        return "Avec une règle et un ressort, tu as pesé l'objet : " + enTexte(masse) + ". Reste à " +
          "vérifier avec un autre instrument. Pose l'objet sur une balance.";
      }
      const accord = ecartDesPesees === 0
        ? "Les deux instruments sont d'accord."
        : "L'écart est de " + ecartDesPesees + " g : il vient de la règle, lue au millimètre, et des arrondis.";
      return "La balance affiche " + enTexte(balance) + ", et ton ressort donnait " + enTexte(masse) +
        ". " + accord + " Un ressort dont on connaît k est un instrument de mesure : c'est le " +
        "principe du peson. Ton pari était : " + pari.texte + ".";
    }

    // Phase "surcharge".
    if (pariSurcharge === null) {
      return "Dernière question. Tes quatre mesures de la scène 1 sont alignées, jusqu'à 400 g. " +
        "On continue de charger le ressort : 500 g, puis 600 g, puis 700 g. Où tomberont " +
        "les nouveaux points ?";
    }
    if (!surchargeFinie) {
      return "Ces mesures sont faites pour toi, avec une règle plus longue que celle du montage. " +
        "Ajoute les charges une à une et regarde où tombent les carrés orange.";
    }
    return "Les nouveaux points quittent la droite : trop chargé, le ressort s'allonge plus que " +
      "la loi ne le prévoit, et il ne retrouvera plus sa longueur à vide. La loi F = k x " +
      "n'est vraie que dans un certain domaine : pour ce ressort, jusqu'à 400 g environ.";
  });

  // ---- Les actions du joueur --------------------------------------------------

  function parier(reponse) {
    pari = reponse;
    phase = "lire";
  }

  // Le joueur touche le repère : on relève la position sur la règle.
  function lire() {
    lecture = creerLectureObjet(lireRegle(POSITION));
    phase = "allongement";
  }

  // Lance un calcul de Giac en s'occupant de l'attente et des erreurs.
  //   calcul : une fonction qui fait le calcul et range son résultat.
  // Rend true si tout s'est bien passé.
  async function avecGiac(calcul) {
    occupe = true;
    erreur = "";
    try {
      await calcul();
    } catch (probleme) {
      erreur = "Le calcul a échoué : " + probleme.message;
      occupe = false;
      return false;
    }
    occupe = false;
    return true;
  }

  // L'allongement : la lecture avec l'objet, moins la lecture à vide de la scène 1.
  async function calculerAllongement() {
    const reussi = await avecGiac(async () => {
      const resultat = await calculerAvecUnites(lecture, "-", carnet.lectureAVide);
      allongementObjet = creerAllongementObjet(lecture, carnet.lectureAVide, resultat);
    });
    if (reussi) { phase = "force"; }
  }

  // La force : k fois l'allongement, demandée en newtons.
  async function calculerForce() {
    const reussi = await avecGiac(async () => {
      const calcul = "(" + enEcritureGiac(carnet.k) + ")*(" + enEcritureGiac(allongementObjet) + ")";
      const resultat = await calculerEnUnite(calcul, "N");
      force = creerForceObjet(carnet.k, allongementObjet, resultat);
    });
    if (reussi) { phase = "masse"; }
  }

  // Le joueur choisit que faire de la force pour obtenir la masse.
  async function choisirOperation(reponse) {
    if (occupe) { return; }
    operation = reponse;
    refus = "";

    if (reponse.id === "multiplier") {
      // On laisse Giac répondre : des newtons multipliés par des newtons par kilogramme
      // ne peuvent pas se convertir en grammes. Ce sont les UNITÉS qui signalent l'erreur.
      occupe = true;
      let giacRefuse = false;
      try {
        const calcul = "(" + enEcritureGiac(force) + ")*(" + enEcritureGiac(carnet.g) + ")";
        await calculerEnUnite(calcul, "g");
      } catch (probleme) {
        giacRefuse = true;
      }
      occupe = false;
      refus = giacRefuse
        ? "Giac refuse ce calcul : des newtons multipliés par des newtons par kilogramme ne " +
          "donnent pas une masse. Les unités t'avertissent. Essaie l'autre opération."
        : "Ce calcul ne donne pas une masse en grammes. Essaie l'autre opération.";
      return;
    }

    // La masse : la force divisée par g, demandée en grammes.
    const reussi = await avecGiac(async () => {
      const calcul = "(" + enEcritureGiac(force) + ")/(" + enEcritureGiac(carnet.g) + ")";
      const resultat = await calculerEnUnite(calcul, "g");
      masse = creerMasseObjet(force, carnet.g, resultat);
    });
    if (reussi) { phase = "balance"; }
  }

  // L'objet est posé sur la balance : une seconde valeur de sa masse, lue celle-là.
  function peser() {
    balance = creerMasseBalance();
  }

  function parierSurcharge(reponse) {
    pariSurcharge = reponse;
  }

  function ajouterUneCharge() {
    if (!surchargeFinie) {
      nbCharges = nbCharges + 1;
    }
  }
</script>

<div class="ecran">
  <p class="ecran-consigne consigne" aria-live="polite">{consigne}</p>

  {#if phase !== "surcharge"}
    <div class="colonnes">
      <!-- Colonne de gauche : le montage, avec l'objet inconnu, marqué « ? ». -->
      <div class="colonne-montage">
        <Montage positionCible={POSITION}
                 nbSuspendues={1}
                 gravure="?"
                 peutLire={phase === "lire"}
                 loupe={lecture !== null}
                 lectureTexte={lecture === null ? null : enTexte(lecture)}
                 auLire={lire} />
      </div>

      <!-- Colonne de droite : les valeurs du défi, à mesure qu'elles sont établies. -->
      <div class="colonne-droite">
        <p class="titre-carnet">Le carnet du défi</p>
        <div class="valeurs">
          {#if lecture !== null}<ValeurAffichee valeur={lecture} />{/if}
          {#if allongementObjet !== null}<ValeurAffichee valeur={allongementObjet} />{/if}
          {#if force !== null}<ValeurAffichee valeur={force} />{/if}
          {#if masse !== null}<ValeurAffichee valeur={masse} />{/if}
          {#if balance !== null}<ValeurAffichee valeur={balance} />{/if}
        </div>
        {#if lecture !== null}
          <p class="astuce">Touche un nombre pour savoir d'où il vient.</p>
        {/if}
        <!-- Les valeurs venues de la scène 3, dont le défi a besoin. -->
        {#if phase === "force" || phase === "masse"}
          <p class="titre-carnet">Ce que tu sais déjà</p>
          <div class="valeurs">
            <ValeurAffichee valeur={carnet.k} />
            <ValeurAffichee valeur={carnet.g} />
          </div>
        {/if}
      </div>
    </div>
  {:else}
    <!-- La surcharge : le graphique de la scène 1, sur des axes plus grands. -->
    <div class="graphique">
      <Graphique points={points}
                 titreX="masse suspendue (g)" titreY="allongement (cm)"
                 xMax={800} pasX={200} yMax={60} pasY={10}
                 droites={[{ pente: pente, sorte: "principale" }]}
                 autresPoints={pointsSurcharge} />
    </div>
  {/if}

  <div class="ecran-panneau">
    {#if phase === "pari"}
      <Choix reponses={ESTIMATIONS} choisie={pari} auChoisir={parier} />
    {/if}

    {#if phase === "allongement"}
      <button class="bouton-principal" onclick={calculerAllongement} disabled={occupe}>
        Calculer l'allongement
      </button>
    {/if}

    {#if phase === "force"}
      <button class="bouton-principal" onclick={calculerForce} disabled={occupe}>
        Calculer la force : F = k × x
      </button>
    {/if}

    {#if phase === "masse"}
      <Choix reponses={OPERATIONS} choisie={operation} enColonne auChoisir={choisirOperation} />
    {/if}

    {#if phase === "balance"}
      {#if balance === null}
        <button class="bouton-principal" onclick={peser}>Poser l'objet sur la balance</button>
      {:else}
        <button class="bouton-principal" onclick={() => { phase = "surcharge"; window.scrollTo(0, 0); }}>
          Continuer
        </button>
      {/if}
    {/if}

    {#if phase === "surcharge"}
      <!-- Une fois le pari fait, les boutons laissent la place à un simple rappel :
           on ne parie pas après avoir vu, et l'écran reste assez court pour ne pas défiler. -->
      {#if pariSurcharge === null}
        <Choix reponses={PARIS_SURCHARGE} choisie={pariSurcharge} enColonne auChoisir={parierSurcharge} />
      {:else}
        <p class="ecran-note">Ton pari : « {pariSurcharge.texte} ».</p>
      {/if}
      {#if pariSurcharge !== null && !surchargeFinie}
        <button class="bouton-principal" onclick={ajouterUneCharge}>
          Suspendre {CHARGES_EN_SURCHARGE[nbCharges]} g
        </button>
      {/if}
      {#if surchargeFinie && auContinuer !== null}
        <button class="bouton-principal" onclick={() => auContinuer()}>Continuer</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .consigne {
    min-height: 150px;        /* la hauteur de la plus longue consigne : l'écran ne saute pas */
  }

  .colonnes {
    display: flex;
    gap: 8px;
    align-items: flex-start;
  }

  .colonne-montage {
    flex: 0 0 45%;
  }

  .colonne-droite {
    flex: 1;
    min-width: 0;             /* autorise la colonne à rétrécir sans déborder */
  }

  .titre-carnet {
    margin: 0 0 6px 0;
    font-size: 13px;
    font-weight: 700;
    color: var(--encre-douce);
  }

  /* Les valeurs empilées, alignées à gauche. */
  .valeurs {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    margin-bottom: 10px;
  }

  .astuce {
    margin: 0 0 10px 0;
    font-size: 12px;
    color: var(--encre-douce);
  }

  .graphique {
    width: 86%;
    margin: 0 auto;
  }
</style>
