<!--
  ÉPISODE 1 — SCÈNE 3, ÉTAPE « PENTE »
  ====================================
  CADRAGE.md : « Avec un ressort plus raide, la droite se redresse : k est la pente. »

  Le graphique change d'axes par rapport à la scène 1 : en bas l'allongement x, à gauche
  la force F. C'est dans ce graphique-là que k se lit comme une pente.

  L'étape se joue en DEUX TEMPS :

    "parier"  le joueur parie sur la droite d'un second ressort, plus raide. Puis la scène
              montre les mesures de ce second ressort : elles ont été faites pour lui, et
              on le lui dit.
    "lire"    le joueur lit la pente de SA droite avec un TRIANGLE DE PENTE : il touche
              deux de ses points, et Giac divise l'écart de force par l'écart d'allongement.

  Décision de Jérôme (18 novembre 2026) : la valeur de k gardée pour la suite de l'épisode
  est cette pente lue sur le graphique, et non plus celle de la première ligne du carnet.
  À la fin, l'étape la transmet au composant parent.
-->
<script>
  import Graphique from "../../composants/Graphique.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { creerRessort, allongement, lireRegle } from "../../lib/ressort.js";
  import { calculerEnUnite, enEcritureGiac } from "../../lib/giac.js";
  import { enTexte } from "../../lib/valeurs.js";
  import { RAIDEUR_DU_SECOND_RESSORT, creerPente } from "./donnees.js";

  // Ce que le composant parent nous donne :
  //   mesures : les lignes du carnet de la scène 1 ;
  //   forces  : les forces calculées dans la scène 3, une par ligne ;
  //   auTerminer : la fonction à appeler quand le joueur continue. On lui transmet la
  //                pente lue sur le graphique : c'est la valeur de k gardée pour la suite.
  let { mesures, forces, auTerminer } = $props();

  // Les points du premier ressort : (allongement en cm, force en N).
  let points = $derived(mesures.map((m, i) => ({ x: m.allongement.nombre, y: forces[i].nombre })));

  // La pente d'une droite qui passe par l'origine : la hauteur d'un point, divisée par sa
  // distance horizontale à l'origine. On la calcule sur le dernier point, le plus éloigné.
  // (Elle sert seulement à DESSINER la droite ; la pente du joueur, elle, est calculée par Giac.)
  function penteDe(serie) {
    const dernier = serie[serie.length - 1];
    return dernier.y / dernier.x;
  }

  // Le second ressort, plus raide. Ses allongements viennent du même monde simulé que
  // le premier (src/lib/ressort.js), lus au millimètre comme sur la règle.
  const ressortRaide = creerRessort({ raideur: RAIDEUR_DU_SECOND_RESSORT });
  let pointsRaide = $derived(mesures.map((m, i) => ({
    x: lireRegle(allongement(ressortRaide, m.masse.nombre)),
    y: forces[i].nombre
  })));

  // La plus grande force à montrer décide de la hauteur de l'axe vertical.
  // Math.ceil arrondit à l'entier du dessus ; on ajoute 1 pour laisser de l'air.
  let yMax = $derived(Math.ceil(forces[forces.length - 1].nombre) + 1);

  // ---- L'état de l'étape ------------------------------------------------------
  let temps = $state("parier");         // "parier", puis "lire"

  // Le pari du joueur.
  const REPONSES = [
    { id: "redressee", texte: "Plus redressée" },
    { id: "couchee", texte: "Plus couchée" },
    { id: "meme", texte: "La même" }
  ];
  let pari = $state(null);

  // La lecture de la pente.
  let choisis = $state([]);             // les numéros des points touchés (deux au plus)
  let pente = $state(null);             // la pente calculée par Giac, ou null
  let occupe = $state(false);           // vrai pendant que Giac calcule
  let erreur = $state("");              // un message si Giac refuse le calcul

  // Les deux points choisis, rangés : « bas » est le plus proche de l'origine, « haut »
  // le plus éloigné. Chacun réunit la force et l'allongement de sa ligne du carnet.
  // Tant que le joueur n'a pas choisi deux points, il n'y a pas de couple : null.
  let couple = $derived.by(() => {
    if (choisis.length < 2) { return null; }
    // On copie la liste avant de la trier, pour ne pas déranger l'ordre des touchers.
    const ranges = [...choisis].sort((a, b) => a - b);
    return {
      bas: { force: forces[ranges[0]], allongement: mesures[ranges[0]].allongement },
      haut: { force: forces[ranges[1]], allongement: mesures[ranges[1]].allongement },
      // Les mêmes points, en coordonnées du graphique, pour dessiner le triangle.
      triangle: { bas: points[ranges[0]], haut: points[ranges[1]] }
    };
  });

  // L'écriture du calcul que le joueur s'apprête à demander, en LaTeX.
  let calculEnLatex = $derived.by(() => {
    if (couple === null) { return ""; }
    return "\\dfrac{" + couple.haut.force.symbole + " - " + couple.bas.force.symbole + "}{" +
      couple.haut.allongement.symbole + " - " + couple.bas.allongement.symbole + "}";
  });

  // ---- Les actions du joueur --------------------------------------------------

  // Le joueur touche un point du graphique. Le retoucher le retire du choix.
  function toucherUnPoint(numero) {
    if (occupe || pente !== null) { return; }
    erreur = "";
    if (choisis.includes(numero)) {
      choisis = choisis.filter((n) => n !== numero);
    } else if (choisis.length < 2) {
      choisis = [...choisis, numero];
    } else {
      // Deux points sont déjà choisis : le nouveau remplace le plus ancien.
      choisis = [choisis[1], numero];
    }
  }

  // Giac calcule la pente : l'écart de force, divisé par l'écart d'allongement.
  // Par exemple : "((4_N)-(1_N))/((19.6_cm)-(4.9_cm))", demandé en newtons par mètre.
  async function calculerLaPente() {
    occupe = true;
    erreur = "";
    try {
      const calcul =
        "((" + enEcritureGiac(couple.haut.force) + ")-(" + enEcritureGiac(couple.bas.force) + "))/" +
        "((" + enEcritureGiac(couple.haut.allongement) + ")-(" + enEcritureGiac(couple.bas.allongement) + "))";
      const resultat = await calculerEnUnite(calcul, "N/m");
      pente = creerPente(couple.bas, couple.haut, resultat);
    } catch (probleme) {
      erreur = "Le calcul a échoué : " + probleme.message;
    }
    occupe = false;
  }

  // Le joueur veut refaire la lecture avec deux autres points.
  function choisirDAutresPoints() {
    pente = null;
    choisis = [];
    erreur = "";
  }

  // Fin de l'étape : on transmet au parent une copie ordinaire de la pente.
  function terminer() {
    auTerminer($state.snapshot(pente));
  }
</script>

<p class="ecran-consigne consigne" aria-live="polite">
  {#if erreur !== ""}
    {erreur}
  {:else if temps === "parier" && pari === null}
    Voici tes mesures, présentées autrement : en bas, l'allongement x du ressort ; à gauche,
    sa force F. Les points sont alignés avec l'origine du graphique. On remplace le ressort
    par un autre, plus raide : il faut tirer plus fort pour l'allonger autant. Comparée à
    la première, sa droite sera…
  {:else if temps === "parier"}
    Les carrés orange sont les mesures du ressort plus raide : elles ont été faites pour
    toi. Pour un même allongement, sa force est plus grande : sa droite est plus redressée,
    et son nombre k est plus grand. k dit de combien la force monte quand l'allongement
    augmente : c'est la pente de la droite.
  {:else if pente === null && couple === null}
    Vérifie-le sur ta propre droite. Pour lire une pente, on prend deux points de la droite
    et on regarde de combien on monte quand on avance de l'un à l'autre. Touche deux de
    tes points sur le graphique.
  {:else if pente === null}
    Le triangle en pointillés relie tes deux points. Son côté couché est l'écart
    d'allongement : de {enTexte(couple.bas.allongement)} à {enTexte(couple.haut.allongement)}.
    Son côté debout est l'écart de force : de {enTexte(couple.bas.force)} à
    {enTexte(couple.haut.force)}. La pente est le côté debout, divisé par le côté couché.
  {:else}
    La pente de ta droite vaut {enTexte(pente)} : le nombre que tu avais trouvé ligne par
    ligne. k est bien la pente de la droite. C'est cette valeur, lue sur le graphique, que
    tu gardes pour la suite.
  {/if}
</p>

<div class="graphique">
  {#if temps === "parier"}
    <Graphique points={points}
               titreX="allongement x (cm)" titreY="force F (N)"
               xMax={25} pasX={5} yMax={yMax} pasY={1}
               droites={pari === null
                 ? [{ pente: penteDe(points), sorte: "principale" }]
                 : [{ pente: penteDe(points), sorte: "principale" },
                    { pente: penteDe(pointsRaide), sorte: "secondaire" }]}
               autresPoints={pari === null ? [] : pointsRaide} />
  {:else}
    <!-- Pour lire la pente, on ne garde que la droite du joueur : le second ressort
         a joué son rôle, et le triangle se lit mieux sans lui. -->
    <Graphique points={points}
               titreX="allongement x (cm)" titreY="force F (N)"
               xMax={25} pasX={5} yMax={yMax} pasY={1}
               droites={[{ pente: penteDe(points), sorte: "principale" }]}
               auToucherPoint={toucherUnPoint}
               choisis={choisis}
               triangle={couple === null ? null : couple.triangle} />
  {/if}
</div>

<div class="ecran-panneau">
  {#if temps === "parier"}
    <!-- Une fois le pari fait, les boutons sont bloqués : on ne parie pas après avoir vu. -->
    <Choix reponses={REPONSES} choisie={pari} bloque={pari !== null}
           auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <p class="ecran-note">Ton pari : « {pari.texte} ».</p>
      <button class="bouton-principal" onclick={() => { temps = "lire"; }}>Lire la pente de ma droite</button>
    {/if}
  {:else if pente === null}
    {#if couple === null}
      <p class="ecran-note">
        {choisis.length === 0 ? "Aucun point choisi." : "Un point choisi : touches-en un second."}
      </p>
    {:else}
      <div class="calcul"><Formule latex={"k = " + calculEnLatex + " = \\;?"} /></div>
      <button class="bouton-principal" onclick={calculerLaPente} disabled={occupe}>Calculer la pente</button>
    {/if}
  {:else}
    <!-- La pente calculée. La toucher ouvre sa fiche d'origine, avec le détail du calcul. -->
    <ValeurAffichee valeur={pente} grande />
    <button class="bouton-principal" onclick={terminer}>Continuer</button>
    <button class="bouton-secondaire" onclick={choisirDAutresPoints}>Choisir deux autres points</button>
  {/if}
</div>

<style>
  .consigne {
    min-height: 170px;        /* la hauteur de la plus longue consigne : le graphique ne saute pas */
  }

  /* Le graphique n'occupe pas toute la largeur : il resterait sinon trop haut pour l'écran. */
  .graphique {
    width: 82%;
    margin: 0 auto;
  }

  .calcul {
    font-size: 20px;
  }
</style>
