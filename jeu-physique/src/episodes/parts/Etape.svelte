<!--
  ÎLE « LES PARTS DU GÂTEAU » — LE CHEF D'ORCHESTRE D'UNE ÉTAPE
  =============================================================
  Les cinq étapes du primaire de l'île ont le même déroulé, le « moule » :

    1. « scene »      : une question de tous les jours, un pari, puis le joueur manipule ;
    2. « defis »      : « À toi », trois défis, le troisième est un piège ;
    3. « trouvaille » : la règle, dite avec ses mots ;
    4. « carte »      : la carte gagnée ;
    5. « porte »      : la question de l'étape suivante.

  Ce composant tient le déroulé. Chaque étape lui donne ses deux écrans à elle, sa scène et
  ses défis : voir EpisodeParts1.svelte à EpisodeParts5.svelte, qui ne font que cela.

  L'ÉTAPE EST « TRAVERSÉE » dès que la carte est gagnée : c'est à ce moment-là qu'on l'écrit
  dans le carnet du joueur (src/lib/progression.svelte.js).

  UN RACCOURCI POUR LES ESSAIS : l'adresse « #parts1-defis » ouvre l'étape 1 directement à
  ses défis. App.svelte lit l'adresse et passe « defis » dans etapeDeDepart.
-->
<script>
  import EnTete from "../../composants/EnTete.svelte";
  import Trouvaille from "./Trouvaille.svelte";
  import CarteGagnee from "./CarteGagnee.svelte";
  import Porte from "./Porte.svelte";
  import { progression } from "../../lib/progression.svelte.js";
  import { carteDeLEtape } from "../../ocean/ocean.js";

  let {
    nom,                     // le nom de l'étape : « parts1 »
    Scene,                   // le composant de sa scène
    Defis,                   // le composant de ses défis
    etapeDeDepart = null,    // le moment où commencer (raccourci des essais), ou null
    auQuitter = null,        // la fonction qui ramène à l'accueil
    auOuvrir = null          // la fonction qui ouvre une autre étape
  } = $props();

  const MOMENTS = ["scene", "defis", "trouvaille", "carte", "porte"];
  let moment = $state(MOMENTS[0]);

  // Le raccourci ne sert qu'à l'ouverture : on lit la valeur une fois, exprès.
  // svelte-ignore state_referenced_locally
  if (MOMENTS.includes(etapeDeDepart)) {
    moment = etapeDeDepart;
  }

  // svelte-ignore state_referenced_locally
  const carte = carteDeLEtape(nom);

  // $effect : ce bloc se relance chaque fois que « moment » change.
  $effect(() => {
    if (moment === "carte" || moment === "porte") progression.marquerTraverse(nom);
  });

  // Passe au moment suivant, et remonte en haut de la page.
  function momentFini() {
    moment = MOMENTS[MOMENTS.indexOf(moment) + 1];
    window.scrollTo(0, 0);
  }

  function recommencerLEtape() {
    moment = MOMENTS[0];
    window.scrollTo(0, 0);
  }
</script>

<EnTete numero={"Étape " + carte.numero} titre={carte.titre} {auQuitter} />

<main>
  {#if moment === "scene"}
    <Scene auContinuer={momentFini} />
  {:else if moment === "defis"}
    <Defis auContinuer={momentFini} />
  {:else if moment === "trouvaille"}
    <Trouvaille {nom} auContinuer={momentFini} />
  {:else if moment === "carte"}
    <CarteGagnee {nom} auContinuer={momentFini} />
  {:else}
    <Porte {nom} auRecommencer={recommencerLEtape} {auQuitter} {auOuvrir} />
  {/if}
</main>
