<!--
  ÎLE « LES PARTS DU GÂTEAU », ÉTAPE 5 — « TROIS QUARTS DE LA CLASSE »
  ==========================================================
  Cette étape suit le moule commun aux cinq étapes du primaire de l'île : voir Etape.svelte,
  qui tient le déroulé. Ce fichier-ci ne fait que lui donner les deux écrans propres à
  l'étape 5 : sa scène (Scene5.svelte) et ses défis (Defis5.svelte).

  Scénario : LIGNE-PARTS.md, à la racine du dépôt.
-->
<script>
  import Etape from "./Etape.svelte";
  import Scene from "./Scene5.svelte";
  import Defis from "./Defis5.svelte";

  let {
    etapeDeDepart = null,    // le moment où commencer (raccourci des essais), ou null
    auQuitter = null,        // la fonction qui ramène à l'accueil
    auOuvrir = null          // la fonction qui ouvre une autre étape
  } = $props();
</script>

<Etape nom="parts5" {Scene} {Defis} {etapeDeDepart} {auQuitter} {auOuvrir} />
