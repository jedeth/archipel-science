<!--
  ÉPISODE M1 — ÉTAPE « ACCROCHE »
  ===============================
  LIGNE-MESURE.md, 3.4, étape 1 : « Larsa, en Mésopotamie, vers 1800 avant notre ère. Un
  scribe grave dans l'argile un tableau de quinze lignes. Sur chaque ligne, deux nombres.
  Touche une ligne pour la lire. » Puis la question : « Ces deux nombres sont deux côtés
  d'un même rectangle : sa largeur et sa diagonale. Le scribe n'a pas écrit la longueur.
  Pouvait-il la connaître sans la mesurer ? »

  Il n'y a pas de mauvaise réponse : c'est une accroche. Le nom de la tablette et celui du
  théorème ne sont pas dits ici : ils attendent la trouvaille et la carte souvenir.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Tablette from "./Tablette.svelte";
  import { enBaseSoixante } from "../../lib/geoplan.js";
  import { LIEU, DATE } from "./histoire.js";
  import { ADMIS_DE_L_ACCROCHE } from "./donnees.js";

  // auContinuer : la fonction à appeler quand le joueur veut passer à l'étape suivante.
  let { auContinuer } = $props();

  // La ligne de la tablette que le joueur a touchée. null : il n'en a pas encore touché.
  let ligne = $state(null);

  // Écrit la lecture d'un nombre de la tablette, des clous vers les chiffres d'aujourd'hui.
  //   169 donne « 2 ; 49, c'est-à-dire 2 × 60 + 49 = 169 » ;   45 donne « 45 ».
  function lecture(nombre) {
    const chiffres = enBaseSoixante(nombre);
    if (chiffres.length === 1) { return String(nombre); }
    return chiffres[0] + " ; " + chiffres[1] + ", c'est-à-dire " + chiffres[0] + " × 60 + " + chiffres[1] + " = " + nombre;
  }
</script>

<div class="ecran accroche">
  <p class="date">{LIEU}, {DATE}</p>
  <p>
    Un scribe grave dans l'argile un tableau de quinze lignes. Sur chaque ligne, deux
    nombres, écrits avec des clous.
  </p>

  <Tablette choisie={ligne} auChoisir={(touchee) => { ligne = touchee; }} />

  {#if ligne === null}
    <p class="ecran-note">Trois lignes sont traduites : touche une des lignes claires.</p>
  {:else}
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
    <div class="ecran-encadre lecture" aria-live="polite">
      <p class="titre">Ligne {ligne.numero}</p>
      <p>Premier nombre : {lecture(ligne.largeur)}.</p>
      <p>Second nombre : {lecture(ligne.diagonale)}.</p>
    </div>
    <p>
      Ces deux nombres sont deux côtés d'un même rectangle : sa largeur et sa diagonale. Le
      scribe n'a pas écrit la longueur.
    </p>
    <p class="question">Pouvait-il la connaître sans la mesurer ?</p>
    <Admis phrases={ADMIS_DE_L_ACCROCHE} />
    <div class="ecran-panneau">
      <button class="bouton-principal" onclick={auContinuer}>Voir un champ</button>
    </div>
  {/if}
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .question { font-weight: 600; }
  .lecture { margin: 10px 0; }
  .lecture p { margin: 0 0 4px 0; }
  .lecture .titre { font-weight: 700; }
</style>
