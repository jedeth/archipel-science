<!--
  STATION A2 — « LE MOUVEMENT DEVINÉ » (PROTOTYPE)
  ================================================
  La deuxième station du parcours analytique « du ressort à Hamilton ».
  Question de départ : « La règle donne les images une à une. Existe-t-il une formule qui
  les donne toutes d'un coup ? »
  Scénario : PARCOURS-ANALYTIQUE-A1-C1.md, section 2, et
  PARCOURS-ANALYTIQUE-FIL-NUMERIQUE.md, section 4.

  C'EST UN PROTOTYPE (23 novembre 2026), dans la forme essayée avec A1 : la page de calcul,
  le tableur et son graphique, les annonces à Giac. La démarche est celle que Jérôme a
  retenue : LE TABLEUR D'ABORD (la règle de A1 dit à peu près jusqu'où va la masse), LA
  FORMULE ENSUITE (elle donne le sommet exact, entre deux images, et toutes les masses).

  Ce fichier est court : la suite des dix étapes, la page et la reprise sont dans le cadre
  commun (src/episodes/analytique/Station.svelte). Ici, on lui donne les textes de la
  station et ses cinq morceaux propres, sous forme de « snippets ».

  La station n'est pas sur la carte de l'accueil. On l'ouvre par la liste des épisodes
  (rubrique « À l'essai ») ou par l'adresse « #a2 ».
-->
<script>
  import Station from "../analytique/Station.svelte";
  import Film from "../a1/Film.svelte";
  import Fleches from "./Fleches.svelte";
  import Accroche from "./Accroche.svelte";
  import SceneMesure from "./SceneMesure.svelte";
  import ScenePage from "./ScenePage.svelte";
  import Epreuve from "./Epreuve.svelte";
  import { TEXTES, DEPART } from "./donnees.js";

  // etapeDeDepart : (développement) l'étape à ouvrir directement, ou null.
  // auQuitter : la fonction qui ramène à l'écran d'accueil.
  let { etapeDeDepart = null, auQuitter = null } = $props();

  // Chaque épisode du jeu déclare la liste de ses étapes sous ce nom (c'est ce que lit le
  // raccourci de développement « #a2-epreuve »). Les étapes elles-mêmes sont gérées par le cadre.
  const ETAPES = ["accroche", "montage", "carnet", "pari", "mesure", "page", "epreuve", "trouvaille", "carte", "porte"];
</script>

<Station code="a2" numero="Station A2 · à l'essai" titre="Le mouvement deviné" textes={TEXTES}
         etapeDeDepart={ETAPES.includes(etapeDeDepart) ? etapeDeDepart : null} {auQuitter}>

  <!-- L'accroche : le rappel de l'épisode 4. « outils.finir » fait passer à l'étape suivante. -->
  {#snippet accroche(outils)}
    <Accroche textes={TEXTES.accroche} auContinuer={outils.finir} />
  {/snippet}

  <!-- Le dessin montré pendant le montage, le pari et la carte souvenir. -->
  {#snippet dessin(etape)}
    {#if etape === "pari"}
      <!-- La masse à 3 cm, avant qu'on lui donne son élan. -->
      <Film position={DEPART} />
    {:else}
      <!-- La flèche et son ombre ; sur la carte souvenir, les trois flèches. -->
      <Fleches angle={0.81} vitesse={etape === "carte"} changement={etape === "carte"} />
    {/if}
  {/snippet}

  {#snippet mesure(outils)}
    <SceneMesure page={outils.page} auContinuer={outils.finir} />
  {/snippet}

  {#snippet calcul(outils)}
    <ScenePage page={outils.page} pari={outils.pari} auContinuer={outils.finir} />
  {/snippet}

  {#snippet epreuve(outils)}
    <Epreuve page={outils.page} auContinuer={outils.finir} />
  {/snippet}
</Station>
