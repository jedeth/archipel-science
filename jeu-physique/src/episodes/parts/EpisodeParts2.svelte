<!--
  ÎLE « LES PARTS DU GÂTEAU », ÉTAPE 2 — « DEUX PIZZAS, LA MÊME FAIM »
  ==========================================================
  Cette étape suit le moule commun aux cinq étapes du primaire de l'île : voir Etape.svelte,
  qui tient le déroulé. Ce fichier-ci ne fait que lui donner les deux écrans propres à
  l'étape 2 : sa scène (Scene2.svelte) et ses défis (Defis2.svelte).

  Scénario : LIGNE-PARTS.md, à la racine du dépôt.
-->
<script>
  import Etape from "./Etape.svelte";
  import Scene from "./Scene2.svelte";
  import Defis from "./Defis2.svelte";

  let {
    etapeDeDepart = null,    // le moment où commencer (raccourci des essais), ou null
    auQuitter = null,        // la fonction qui ramène à l'accueil
    auOuvrir = null          // la fonction qui ouvre une autre étape
  } = $props();
</script>

<Etape nom="parts2" {Scene} {Defis} {etapeDeDepart} {auQuitter} {auOuvrir} />
