<!--
  ÉPISODE 1 — SCÈNE 3, ÉTAPE « PENTE »
  ====================================
  CADRAGE.md : « Avec un ressort plus raide, la droite se redresse : k est la pente. »

  Le graphique change d'axes par rapport à la scène 1 : en bas l'allongement x, à gauche
  la force F. C'est dans ce graphique-là que k se lit comme une pente.

  Le joueur parie d'abord sur la droite d'un second ressort, plus raide. Puis la scène
  montre les mesures de ce second ressort : elles ont été faites pour lui, et on le lui dit.
-->
<script>
  import Graphique from "../../composants/Graphique.svelte";
  import Choix from "../../composants/Choix.svelte";
  import { creerRessort, allongement, lireRegle } from "../../lib/ressort.js";
  import { RAIDEUR_DU_SECOND_RESSORT } from "./donnees.js";

  // Ce que le composant parent nous donne :
  //   mesures : les lignes du carnet de la scène 1 ;
  //   forces  : les forces calculées dans la scène 3, une par ligne ;
  //   auTerminer : la fonction à appeler quand le joueur continue.
  let { mesures, forces, auTerminer } = $props();

  // Les points du premier ressort : (allongement en cm, force en N).
  let points = $derived(mesures.map((m, i) => ({ x: m.allongement.nombre, y: forces[i].nombre })));

  // La pente d'une droite qui passe par l'origine : la hauteur d'un point, divisée par sa
  // distance horizontale à l'origine. On la calcule sur le dernier point, le plus éloigné.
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

  // Le pari du joueur.
  const REPONSES = [
    { id: "redressee", texte: "Plus redressée" },
    { id: "couchee", texte: "Plus couchée" },
    { id: "meme", texte: "La même" }
  ];
  let pari = $state(null);
</script>

<p class="ecran-consigne consigne">
  {#if pari === null}
    Voici tes mesures, présentées autrement : en bas, l'allongement x du ressort ; à gauche,
    sa force F. Les points sont alignés avec l'origine du graphique. On remplace le ressort
    par un autre, plus raide : il faut tirer plus fort pour l'allonger autant. Comparée à
    la première, sa droite sera…
  {:else}
    Les carrés orange sont les mesures du ressort plus raide : elles ont été faites pour
    toi. Pour un même allongement, sa force est plus grande : sa droite est plus redressée,
    et son nombre k est plus grand. k dit de combien la force monte quand l'allongement
    augmente : c'est la pente de la droite.
  {/if}
</p>

<div class="graphique">
  <Graphique points={points}
             titreX="allongement x (cm)" titreY="force F (N)"
             xMax={25} pasX={5} yMax={yMax} pasY={1}
             droites={pari === null
               ? [{ pente: penteDe(points), sorte: "principale" }]
               : [{ pente: penteDe(points), sorte: "principale" },
                  { pente: penteDe(pointsRaide), sorte: "secondaire" }]}
             autresPoints={pari === null ? [] : pointsRaide} />
</div>

<div class="ecran-panneau">
  <!-- Une fois le pari fait, les boutons sont bloqués : on ne parie pas après avoir vu. -->
  <Choix reponses={REPONSES} choisie={pari} bloque={pari !== null}
         auChoisir={(reponse) => { pari = reponse; }} />
  {#if pari !== null}
    <p class="ecran-note">Ton pari : « {pari.texte} ».</p>
    <button class="bouton-principal" onclick={auTerminer}>Continuer</button>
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
</style>
