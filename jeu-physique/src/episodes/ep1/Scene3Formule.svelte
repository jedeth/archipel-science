<!--
  ÉPISODE 1 — SCÈNE 3 « LA FORMULE »
  ==================================
  Matrice d'un épisode, étape 7 : « d'abord en mots, puis en tuiles, avec un geste algébrique ».
  CADRAGE.md : « la loi en mots (« masse double, allongement double »), puis F = k x en
  tuiles. Le joueur isole k et le calcule sur ses mesures. Avec un ressort plus raide, la
  droite se redresse : k est la pente. Le signe moins de F = −k x se lit sur le schéma. »

  LA SCÈNE EST LONGUE : elle est découpée en sept PHASES. Ce fichier s'occupe de trois
  d'entre elles et confie les quatre autres à des fichiers séparés, plus faciles à lire :

    "mots"      la loi en mots, à partir du carnet de la scène 1          (ce fichier)
    "poids"     de la masse à la force : la valeur de g, admise            (ce fichier)
    "tuiles"    écrire F = k x avec des tuiles                             (Scene3Tuiles.svelte)
    "isoler"    le geste algébrique : isoler k                             (Scene3Isoler.svelte)
    "calculer"  calculer k sur chaque ligne du carnet                      (ce fichier)
    "pente"     un ressort plus raide : k est la pente, lue au triangle    (Scene3Pente.svelte)
    "signe"     le signe moins, lu sur le schéma                           (Scene3Signe.svelte)

  L'ORIGINE DES VALEURS (déclarée dans donnees.js) : g est ADMISE ; chaque force et chaque
  valeur de k est CALCULÉE par Giac, avec ses unités. Le joueur peut toucher n'importe
  quel nombre du carnet pour savoir d'où il vient.

  À la fin, la scène transmet au composant parent ce qu'elle a établi (g, les forces, k),
  pour la scène 4.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Scene3Tuiles from "./Scene3Tuiles.svelte";
  import Scene3Isoler from "./Scene3Isoler.svelte";
  import Scene3Pente from "./Scene3Pente.svelte";
  import Scene3Signe from "./Scene3Signe.svelte";
  import { calculerEnUnite, enEcritureGiac } from "../../lib/giac.js";
  import { enTexte, formaterNombre } from "../../lib/valeurs.js";
  import { creerPesanteur, creerForce, creerRaideur, G_ARRONDI, G_PRECIS } from "./donnees.js";

  // Ce que le composant parent nous donne :
  //   carnet      : ce que les scènes précédentes ont établi ; on y lit "mesures",
  //                 les lignes de la scène 1 ({ masse, lecture, allongement }) ;
  //   auContinuer : la fonction à appeler à la fin, avec { g, forces, k }.
  let { carnet, auContinuer = null } = $props();

  let mesures = $derived(carnet.mesures);

  // ---- L'état de la scène -----------------------------------------------------
  let phase = $state("mots");
  let reponseMots = $state(null);       // la réponse choisie dans la phase "mots"
  let precis = $state(false);           // false : g = 10 N/kg ; true : g = 9,81 N/kg
  let forces = $state([]);              // les forces calculées, une par ligne du carnet
  let raideurs = $state([]);            // les valeurs de k, une par ligne (null tant qu'elle n'est pas calculée)
  let pente = $state(null);             // k lu comme la pente du graphique : la valeur gardée pour la suite
  let occupe = $state(false);           // vrai pendant que Giac calcule
  let erreur = $state("");              // un message si Giac refuse un calcul

  // La valeur de g en usage. $derived : elle est refabriquée quand le réglage change.
  let g = $derived(creerPesanteur(precis));

  // Combien de valeurs de k sont déjà calculées ?
  let nbRaideurs = $derived(raideurs.filter((r) => r !== null).length);
  let toutesCalculees = $derived(mesures.length > 0 && nbRaideurs === mesures.length);

  // ---- Les réponses de la phase "mots" ----------------------------------------
  let reponsesMots = $derived([
    { id: "double", texte: "Il double aussi" },
    { id: "ajoute", texte: "Il gagne toujours " + enTexte(mesures[0].allongement) },
    { id: "fixe", texte: "Il ne change pas" }
  ]);

  // Les deux réglages de g, présentés comme un choix.
  const REGLAGES_DE_G = [
    { id: "arrondi", texte: "g = " + G_ARRONDI + " N/kg" },
    { id: "precis", texte: "g = " + formaterNombre(G_PRECIS, 2) + " N/kg" }
  ];

  // Ce que vaudrait k avec l'AUTRE valeur de g : sert au commentaire sur l'arrondi.
  // Le calcul est fait ici par JavaScript, sur la première ligne, juste pour ce commentaire.
  let comparaisonDesG = $derived.by(() => {
    const autreG = precis ? G_ARRONDI : G_PRECIS;
    const forceAutre = (mesures[0].masse.nombre / 1000) * autreG;
    const kAutre = forceAutre / (mesures[0].allongement.nombre / 100);
    return "Avec g = " + formaterNombre(autreG, precis ? 0 : 2) + " N/kg, tu aurais trouvé " +
      formaterNombre(kAutre, 1) + " N/m : l'écart vient de l'arrondi de g.";
  });

  // ---- La consigne (pour les trois phases de ce fichier) -----------------------
  let consigne = $derived.by(() => {
    if (erreur !== "") { return erreur; }

    // Des raccourcis pour écrire les valeurs du carnet dans les phrases.
    const m = mesures.map((ligne) => enTexte(ligne.masse));
    const x = mesures.map((ligne) => enTexte(ligne.allongement));

    if (phase === "mots") {
      if (reponseMots === null) {
        return "Voici ton carnet de la scène 1 : la masse suspendue et l'allongement du ressort. " +
          "Compare la ligne 1 à la ligne 2, puis la ligne 2 à la ligne 4. Quand la masse " +
          "double, que fait l'allongement ?";
      }
      if (reponseMots.id === "double") {
        return "Oui. De " + m[0] + " à " + m[1] + ", l'allongement passe de " + x[0] + " à " + x[1] +
          " ; de " + m[1] + " à " + m[3] + ", de " + x[1] + " à " + x[3] + ". Masse double, " +
          "allongement double : l'allongement est proportionnel à la masse suspendue.";
      }
      if (reponseMots.id === "ajoute") {
        return "De " + m[0] + " à " + m[1] + ", oui : il gagne " + x[0] + ". Mais de " + m[1] + " à " +
          m[3] + ", la masse double encore, et il gagne " + x[1] + ". Regarde plutôt par " +
          "combien il est multiplié.";
      }
      return "Le carnet dit autre chose : " + x[0] + " avec " + m[0] + ", " + x[1] + " avec " + m[1] +
        ". Regarde par combien l'allongement est multiplié.";
    }

    if (phase === "poids") {
      if (forces.length === 0) {
        return "Le ressort ne connaît pas la masse accrochée : il sent une force, le poids. Sur " +
          "Terre, chaque kilogramme pèse environ 10 newtons : c'est la valeur notée g. " +
          "Touche-la pour savoir d'où elle vient. Puis calcule le poids de chaque charge : " +
          "sa masse, multipliée par g.";
      }
      return "Dans la scène 2, tu as vu qu'au repos le ressort tire exactement autant que le " +
        "poids. Chaque poids calculé est donc aussi la force F du ressort, pour l'allongement " +
        "x de la même ligne. Et de nouveau : force double, allongement double.";
    }

    // Phase "calculer".
    if (nbRaideurs === 0) {
      return "La formule est prête : k égale F divisé par x. Dans le carnet, touche « k ? » sur " +
        "la ligne de ton choix : Giac divisera la force de cette ligne par son allongement.";
    }
    if (!toutesCalculees) {
      return "Giac a converti les centimètres en mètres : k se donne en newtons par mètre. " +
        "Refais le calcul sur les autres lignes.";
    }
    return "Toutes les lignes donnent le même nombre : c'est ce que veut dire « proportionnel ». " +
      "k appartient au ressort, pas aux masses. " + comparaisonDesG;
  });

  // ---- Les actions du joueur --------------------------------------------------

  // Phase "poids" : le joueur change de valeur de g. Les forces déjà calculées ne sont
  // plus valables : on les efface, il faudra les recalculer.
  function reglerG(reglage) {
    precis = reglage.id === "precis";
    forces = [];
    erreur = "";
  }

  // Phase "poids" : Giac calcule la force de chaque ligne, la masse multipliée par g,
  // et donne le résultat en newtons. "async" : la fonction attend les réponses de Giac.
  async function calculerLesForces() {
    occupe = true;
    erreur = "";
    const nouvelles = [];
    try {
      for (let i = 0; i < mesures.length; i = i + 1) {
        const masse = mesures[i].masse;
        // Par exemple : "(100_g)*(10_(N/kg))", demandé en newtons.
        const calcul = "(" + enEcritureGiac(masse) + ")*(" + enEcritureGiac(g) + ")";
        const resultat = await calculerEnUnite(calcul, "N");
        nouvelles.push(creerForce(i + 1, masse, g, resultat));
      }
      forces = nouvelles;
    } catch (probleme) {
      erreur = "Le calcul a échoué : " + probleme.message;
    }
    occupe = false;
  }

  // On entre dans la phase "calculer" : une case vide (null) par ligne du carnet.
  function ouvrirLeCalcul() {
    raideurs = mesures.map(() => null);
    phase = "calculer";
  }

  // Phase "calculer" : Giac calcule k pour la ligne numéro i (0 pour la première).
  async function calculerK(i) {
    if (occupe || raideurs[i] !== null) { return; }
    occupe = true;
    erreur = "";
    try {
      const allongement = mesures[i].allongement;
      // Par exemple : "(1_N)/(4.9_cm)", demandé en newtons par mètre.
      const calcul = "(" + enEcritureGiac(forces[i]) + ")/(" + enEcritureGiac(allongement) + ")";
      const resultat = await calculerEnUnite(calcul, "N/m");
      raideurs[i] = creerRaideur(i + 1, forces[i], allongement, resultat);
    } catch (probleme) {
      erreur = "Le calcul a échoué : " + probleme.message;
    }
    occupe = false;
  }

  // Phase "calculer" : le même calcul sur toutes les lignes qui restent.
  async function calculerLesAutres() {
    for (let i = 0; i < mesures.length; i = i + 1) {
      if (raideurs[i] === null) {
        await calculerK(i);
      }
    }
  }

  // L'étape « pente » est finie : elle nous transmet la pente lue sur le graphique.
  function garderLaPente(valeur) {
    pente = valeur;
    phase = "signe";
  }

  // Fin de la scène : on transmet au parent une copie de ce qui a été établi.
  // $state.snapshot fabrique une copie ordinaire d'une boîte surveillée.
  // La valeur de k gardée est la pente lue sur le graphique (décision de Jérôme,
  // 18 novembre 2026), et non l'une des valeurs calculées ligne par ligne.
  function terminer() {
    if (auContinuer !== null) {
      auContinuer($state.snapshot({ g: g, forces: forces, k: pente }));
    }
  }
</script>

<div class="ecran">
  {#if phase === "tuiles"}
    <Scene3Tuiles auTerminer={() => { phase = "isoler"; }} />
  {:else if phase === "isoler"}
    <Scene3Isoler auTerminer={ouvrirLeCalcul} />
  {:else if phase === "pente"}
    <Scene3Pente mesures={mesures} forces={forces} auTerminer={garderLaPente} />
  {:else if phase === "signe"}
    <Scene3Signe auTerminer={terminer} />
  {:else}
    <!-- Les trois phases de ce fichier : "mots", "poids" et "calculer". -->
    <p class="ecran-consigne consigne" aria-live="polite">{consigne}</p>

    <!-- Le carnet. Ses colonnes apparaissent au fil de la scène. -->
    <table class="ecran-carnet">
      <thead>
        <tr>
          <th>masse</th>
          <th>allongement x</th>
          {#if forces.length > 0}<th>force F</th>{/if}
          {#if phase === "calculer"}<th>k</th>{/if}
        </tr>
      </thead>
      <tbody>
        {#each mesures as ligne, i (ligne.allongement.id)}
          <tr>
            <td><ValeurAffichee valeur={ligne.masse} avecSymbole={false} /></td>
            <td><ValeurAffichee valeur={ligne.allongement} avecSymbole={false} /></td>
            {#if forces.length > 0}
              <td><ValeurAffichee valeur={forces[i]} avecSymbole={false} /></td>
            {/if}
            {#if phase === "calculer"}
              <td>
                {#if raideurs[i] !== null}
                  <ValeurAffichee valeur={raideurs[i]} avecSymbole={false} />
                {:else}
                  <button class="bouton-secondaire petit" disabled={occupe}
                          aria-label={"calculer k sur la ligne " + (i + 1)}
                          onclick={() => calculerK(i)}>k ?</button>
                {/if}
              </td>
            {/if}
          </tr>
        {/each}
      </tbody>
    </table>
    <p class="astuce">Touche un nombre pour savoir d'où il vient.</p>

    <div class="ecran-panneau">
      {#if phase === "mots"}
        <!-- Tant que la bonne réponse n'est pas trouvée, le joueur peut en changer. -->
        <Choix reponses={reponsesMots} choisie={reponseMots} enColonne
               bloque={reponseMots !== null && reponseMots.id === "double"}
               auChoisir={(reponse) => { reponseMots = reponse; }} />
        {#if reponseMots !== null && reponseMots.id === "double"}
          <button class="bouton-principal" onclick={() => { phase = "poids"; }}>Continuer</button>
        {/if}
      {/if}

      {#if phase === "poids"}
        <div class="ligne-g">
          <ValeurAffichee valeur={g} grande />
        </div>
        <!-- Le réglage de g : la valeur arrondie, ou la valeur plus précise. -->
        <Choix reponses={REGLAGES_DE_G} choisie={precis ? REGLAGES_DE_G[1] : REGLAGES_DE_G[0]}
               auChoisir={reglerG} />
        {#if forces.length === 0}
          <button class="bouton-principal" onclick={calculerLesForces} disabled={occupe}>
            Calculer les {mesures.length} poids
          </button>
        {:else}
          <button class="bouton-principal" onclick={() => { phase = "tuiles"; }}>Continuer</button>
        {/if}
      {/if}

      {#if phase === "calculer"}
        {#if nbRaideurs > 0 && !toutesCalculees}
          <button class="bouton-secondaire" onclick={calculerLesAutres} disabled={occupe}>
            Même calcul sur les autres lignes
          </button>
        {/if}
        {#if toutesCalculees}
          <button class="bouton-principal" onclick={() => { phase = "pente"; }}>Continuer</button>
        {/if}
      {/if}
    </div>
  {/if}
</div>

<style>
  .consigne {
    min-height: 150px;        /* la hauteur de la plus longue consigne : le carnet ne saute pas */
  }

  /* Dans le carnet, les étiquettes de valeur sont resserrées pour tenir à quatre par ligne.
     :global(…) vise un élément dessiné par un AUTRE composant (ValeurAffichee). */
  .ecran-carnet :global(.valeur) {
    min-height: 38px;
    padding: 2px 5px;
    border-left-width: 4px;
    font-size: 13px;
  }

  /* Le petit bouton « k ? » d'une ligne du carnet. */
  .petit {
    min-height: 38px;
    padding: 0 12px;
    font-size: 14px;
  }

  .astuce {
    margin: 6px 0 0 0;
    font-size: 12px;
    color: var(--encre-douce);
    text-align: center;
  }

  .ligne-g {
    display: flex;
    justify-content: center;
  }
</style>
