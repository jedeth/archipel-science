<!--
  LE MOULE — LE CHEF D'ORCHESTRE D'UNE ÉTAPE
  ==========================================
  Joue n'importe quelle étape écrite en données (voir moule.js et MOULE.md). Le déroulé est
  celui de l'île « Les parts du gâteau » :

    1. « scene »      : une question de tous les jours, un pari, puis des gestes ;
    2. « defis »      : « À toi », trois défis, le troisième est un piège ;
    3. « trouvaille » : la règle, dite avec ses mots ;
    4. « carte »      : la carte gagnée ;
    5. « porte »      : la question de l'étape suivante.

  LA FICHE de l'étape est dans le fichier de son île (contenus/zero.js). On va le chercher
  à l'ouverture : pendant ce temps très court, l'écran dit qu'il arrive.

  L'ÉTAPE EST « TRAVERSÉE » dès que la carte est gagnée : c'est à ce moment-là qu'on l'écrit
  dans le carnet du joueur (src/lib/progression.svelte.js).

  UN RACCOURCI POUR LES ESSAIS : l'adresse « #zero1-defis » ouvre l'étape directement à ses
  défis. App.svelte lit l'adresse et passe « defis » dans etapeDeDepart.

  Utilisation (dans App.svelte) :
    {#key ecran}<EtapeDuMoule nom={ecran} {etapeDeDepart} auQuitter={…} auOuvrir={…} />{/key}
-->
<script>
  import EnTete from "../../composants/EnTete.svelte";
  import CarteGagnee from "../parts/CarteGagnee.svelte";
  import SceneDuMoule from "./SceneDuMoule.svelte";
  import DefisDuMoule from "./DefisDuMoule.svelte";
  import TrouvailleDuMoule from "./TrouvailleDuMoule.svelte";
  import PorteDuMoule from "./PorteDuMoule.svelte";
  import { progression } from "../../lib/progression.svelte.js";
  import { carteDeLEtape, ILE } from "../../ocean/ocean.js";
  import { chargerLIle } from "./charger.js";

  let {
    nom,                     // le nom de l'étape : « zero1 »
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
  const accent = ILE[carte.ile].couleur;

  // Les fiches de l'île : undefined tant qu'elles arrivent, null si elles manquent.
  let etapes = $state(undefined);
  chargerLIle(carte.ile).then((fiches) => { etapes = fiches; }, () => { etapes = null; });
  // svelte-ignore state_referenced_locally
  let etape = $derived(etapes?.[nom] ?? null);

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
  {#if etapes === undefined}
    <p class="ecran-note attente" role="status">L'étape arrive…</p>
  {:else if etape === null}
    <div class="ecran">
      <p class="ecran-encadre" role="status">Cette étape n'a pas pu être chargée. Vérifie ta connexion, puis réessaie.</p>
      <button class="bouton-principal" onclick={auQuitter}>Retour à l'accueil</button>
    </div>
  {:else if moment === "scene"}
    <SceneDuMoule {etape} {accent} auContinuer={momentFini} />
  {:else if moment === "defis"}
    <DefisDuMoule defis={etape.defis} {accent} auContinuer={momentFini} />
  {:else if moment === "trouvaille"}
    <TrouvailleDuMoule {nom} mots={etape.mots} auContinuer={momentFini} />
  {:else if moment === "carte"}
    <CarteGagnee {nom} auContinuer={momentFini} />
  {:else}
    <PorteDuMoule {nom} {etapes} auRecommencer={recommencerLEtape} {auQuitter} {auOuvrir} />
  {/if}
</main>

<style>
  .attente { margin: 40px 0; text-align: center; }
</style>
