<!--
  L'ÉTABLI DES MODÈLES : L'ÉCRAN
  ==============================
  Un écran du jeu, rangé avec les outils (comme le repère) : rien n'est écrit au journal du
  joueur. Il montre le sommaire des établis, ou l'un d'eux.

      <Etabli etapeDeDepart="canon" auQuitter={…} />

  QUATRE ADRESSES : « #etabli » ouvre le sommaire ; « #etabli-canon », « #etabli-onde » et
  « #etabli-electrons » ouvrent chacun le sien (App.svelte donne ce qui suit le tiret).

  LE RETOUR RAMÈNE D'OÙ L'ON VIENT : au sommaire si l'on y a choisi l'établi, à l'accueil du jeu
  si l'on est arrivé par l'adresse.

  EN RELECTURE (31/12/2026) : seul un compte relecteur voit le raccourci qui mène ici
  (RaccourciDeLEtabli.svelte). Les adresses, elles, ne sont pas gardées, comme « #repere ».
-->
<script>
  import { onDestroy } from "svelte";
  import Cadre from "./Cadre.svelte";
  import Sommaire from "./Sommaire.svelte";
  import EtabliCanon from "./EtabliCanon.svelte";
  import EtabliOnde from "./EtabliOnde.svelte";
  import EtabliElectrons from "./EtabliElectrons.svelte";
  import { CADRE, ETABLIS, etabliDemande } from "./etablis.js";
  import { lieuDeLEtabli } from "./lieu.svelte.js";

  let {
    etapeDeDepart = null,   // ce qui suit le tiret dans l'adresse (« canon »), ou null
    auQuitter,              // la fonction qui ramène à l'accueil du jeu
  } = $props();

  const VUES = { canon: EtabliCanon, onde: EtabliOnde, electrons: EtabliElectrons };

  let ouvert = $state(etabliDemande(etapeDeDepart));   // la clé de l'établi à l'écran, ou null sur le sommaire
  let venuDuSommaire = $state(false);
  let fiche = $derived(ETABLIS.find((e) => e.cle === ouvert) ?? null);
  let Vue = $derived(ouvert === null ? null : VUES[ouvert]);

  // La poignée « Commenter l'écran » lit ici sur quel établi on est (lieu.svelte.js).
  $effect(() => { lieuDeLEtabli.cle = ouvert; });
  onDestroy(() => { lieuDeLEtabli.cle = null; });

  function choisir(cle) { ouvert = cle; venuDuSommaire = true; window.scrollTo(0, 0); }
  function revenir() {
    if (ouvert !== null && venuDuSommaire) { ouvert = null; venuDuSommaire = false; window.scrollTo(0, 0); }
    else auQuitter();
  }
</script>

<Cadre titre={CADRE.titre} entree={fiche?.entree ?? null} mention={CADRE.mention}
       retour={ouvert !== null && venuDuSommaire ? CADRE.sommaire : CADRE.accueil} auRetour={revenir}>
  {#if Vue === null}
    <Sommaire etablis={ETABLIS} auChoisir={choisir} />
  {:else}
    {#key ouvert}<Vue />{/key}
  {/if}
</Cadre>
