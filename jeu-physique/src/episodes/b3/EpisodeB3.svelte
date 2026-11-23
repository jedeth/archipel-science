<!--
  STATION B3 — « POUSSER AU BON RYTHME » (PROTOTYPE)
  ==================================================
  La station de la résonance, dans le parcours analytique « du ressort à Hamilton ».
  Question de départ : « Le support bouge de 1 cm. La masse peut-elle bouger de plus ? »
  Scénario : PARCOURS-ANALYTIQUE-FIL-NUMERIQUE.md, section 5.

  C'EST UN PROTOTYPE (23 novembre 2026), dans la forme essayée avec A1 et A2. La démarche
  est celle que Jérôme a retenue : LE TABLEUR D'ABORD (une feuille de 200 lignes donne un
  point de la courbe ; l'application refait la feuille pour d'autres cadences), LA FORMULE
  ENSUITE (les trois flèches de A2, et Giac pour le sommet). La station finit sur le
  graphique que Jérôme voulait voir : toutes les courbes, rangées selon le facteur de
  qualité, et la bosse qui disparaît.

  Ce fichier est court : la suite des dix étapes, la page et la reprise sont dans le cadre
  commun (src/episodes/analytique/Station.svelte).

  CE QUE LE PROTOTYPE NE FAIT PAS : les stations B1 et B2, qui précèdent celle-ci dans
  l'île, ne sont pas construites ; ce qu'elles apportent (le frottement, le facteur de
  qualité) est admis. La station n'est pas sur la carte. On l'ouvre par la liste des
  épisodes (rubrique « À l'essai ») ou par l'adresse « #b3 ».
-->
<script>
  import Station from "../analytique/Station.svelte";
  import Montage from "./Montage.svelte";
  import Surface from "./Surface.svelte";
  import Accroche from "./Accroche.svelte";
  import SceneMesure from "./SceneMesure.svelte";
  import ScenePage from "./ScenePage.svelte";
  import Epreuve from "./Epreuve.svelte";
  import { TEXTES, QUALITE } from "./donnees.js";

  // etapeDeDepart : (développement) l'étape à ouvrir directement, ou null.
  // auQuitter : la fonction qui ramène à l'écran d'accueil.
  let { etapeDeDepart = null, auQuitter = null } = $props();

  // Chaque épisode du jeu déclare la liste de ses étapes sous ce nom (c'est ce que lit le
  // raccourci de développement « #b3-epreuve »). Les étapes elles-mêmes sont gérées par le cadre.
  const ETAPES = ["accroche", "montage", "carnet", "pari", "mesure", "page", "epreuve", "trouvaille", "carte", "porte"];
</script>

<Station code="b3" numero="Station B3 · à l'essai" titre="Pousser au bon rythme" textes={TEXTES}
         etapeDeDepart={ETAPES.includes(etapeDeDepart) ? etapeDeDepart : null} {auQuitter}>

  <!-- L'accroche : le joueur secoue lui-même le support. -->
  {#snippet accroche(outils)}
    <Accroche textes={TEXTES.accroche} auContinuer={outils.finir} />
  {/snippet}

  <!-- Le dessin montré pendant le montage, le pari et la carte souvenir. -->
  {#snippet dessin(etape)}
    {#if etape === "carte"}
      <!-- Sur la carte souvenir : la surface, avec la tranche du montage (0,1 kg/s). -->
      <Surface qualite={QUALITE} />
    {:else}
      <!-- Le montage au repos : le support à sa place, la masse à la sienne. -->
      <Montage support={0} position={0} />
    {/if}
  {/snippet}

  {#snippet mesure(outils)}
    <SceneMesure page={outils.page} pari={outils.pari} auContinuer={outils.finir} />
  {/snippet}

  {#snippet calcul(outils)}
    <ScenePage page={outils.page} auContinuer={outils.finir} />
  {/snippet}

  {#snippet epreuve(outils)}
    <Epreuve page={outils.page} auContinuer={outils.finir} />
  {/snippet}
</Station>
