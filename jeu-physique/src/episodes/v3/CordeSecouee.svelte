<!--
  ÉPISODE V3 — LA CORDE QU'ON SECOUE
  ==================================
  La corde de l'épisode, avec une main qui secoue son bout gauche de haut en bas, à une
  cadence donnée. Ce composant fait avancer le temps et calcule la forme de la corde à
  chaque image ; le dessin est fait par Corde.svelte.

  LE RALENTI est le même que pour la corde pincée : cinquante fois. À 50 allers-retours par
  seconde, la main fait donc un aller-retour par seconde à l'écran.

  QUAND LA CADENCE CHANGE. La main ne doit pas sauter : on retient où elle en était dans son
  va-et-vient (sa « phase »), et on repart de là avec la nouvelle cadence.
-->
<script>
  import { onDestroy, onMount } from "svelte";
  import Corde from "./Corde.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import { cordeSecouee, ampleurDuPoint } from "../../lib/corde.js";
  import { RALENTI, GESTE_DE_LA_MAIN, TENSION, reglagesDeLaCorde } from "./donnees.js";

  let {
    cadence,                    // le nombre d'allers-retours de la main par seconde
    tension = TENSION,          // le poids qui tend la corde, en newtons
    noeuds = [],                // les points immobiles à marquer (transmis au dessin)
    ventres = [],               // les points qui battent le plus, à marquer (transmis au dessin)
    description = "Une corde tendue par un poids, dont une main secoue le bout."
  } = $props();

  // Une horloge sans fin : elle tourne tant que la scène est à l'écran.
  const horloge = creerHorloge();
  onMount(() => horloge.demarrer());         // onMount : fait une fois, quand le composant apparaît
  onDestroy(() => horloge.arreter());        // onDestroy : fait une fois, quand il disparaît

  let reglages = $derived(reglagesDeLaCorde(tension));

  // ---- La phase de la main --------------------------------------------------------------------
  // La phase augmente de 2π à chaque aller-retour de la main. Tant que la cadence ne change
  // pas, elle vaut : phase de départ + 2π × cadence × temps écoulé ÷ ralenti.
  // Ces trois variables ne sont PAS des $state : ce sont de simples notes, que l'on met à
  // jour au moment où la cadence change.
  let phaseDeDepart = 0;
  let tempsDeDepart = 0;
  // svelte-ignore state_referenced_locally
  let cadenceNotee = cadence;

  function phaseALInstant(temps) {
    if (cadence !== cadenceNotee) {
      // La cadence vient de changer : on repart de la phase atteinte avec l'ancienne.
      phaseDeDepart = phaseDeDepart + 2 * Math.PI * cadenceNotee * (temps - tempsDeDepart) / RALENTI;
      tempsDeDepart = temps;
      cadenceNotee = cadence;
    }
    return phaseDeDepart + 2 * Math.PI * cadence * (temps - tempsDeDepart) / RALENTI;
  }

  // La forme de la corde à l'instant présent : une fonction de l'endroit (de 0 à 1).
  // $derived.by : on la refabrique à chaque image, parce que le temps a changé.
  let hauteur = $derived.by(() => {
    const phase = phaseALInstant(horloge.etat.temps);
    const laCadence = cadence;
    const lesReglages = reglages;
    return (part) => GESTE_DE_LA_MAIN * cordeSecouee(part, phase, laCadence, lesReglages);
  });

  // L'enveloppe : jusqu'où chaque point de la corde monte. Elle ne dépend pas du temps.
  let enveloppe = $derived.by(() => {
    const laCadence = cadence;
    const lesReglages = reglages;
    return (part) => GESTE_DE_LA_MAIN * ampleurDuPoint(part, laCadence, lesReglages);
  });
</script>

<Corde {hauteur} {enveloppe} poids={tension} avecMain {noeuds} {ventres} {description} />
