<!--
  « LE MONDE » : UN SEUL LIEU, DEUX NIVEAUX DE ZOOM (22 décembre 2026, V2-D, premier pas)
  ======================================================================================
  PROCHAINE-TRANCHE.md du 22/12, partie B. Le deuxième des trois lieux (Aujourd'hui, Le monde, Mon
  album). Il tient la carte (le près, carte/Carte.svelte) et l'océan (le loin, ocean/Ocean.svelte)
  à un niveau de zoom partagé, au lieu de deux écrans joints par deux boutons de menu :

    - on entre dans le monde : la carte (la première fois), ou l'endroit où on l'avait laissé ;
    - sur la carte, « Vue d'ensemble » recule vers l'océan, posé sur l'archipel de l'île qu'on
      regardait (pas en haut de l'océan) ;
    - sur l'océan, entrer dans une île jouable avance vers la carte, à cette île ; « De près »
      revient sur la carte, à l'étape qu'on y regardait ;
    - une île en construction, en préparation ou dans la brume garde l'océan (sa fiche, sans bouton
      pour entrer) ;
    - la recherche est joignable des deux côtés (le bouton « Chercher » de chaque barre).

      <LeMonde bind:zoom bind:lieu bind:souvenir bind:entree {rechercheAuDepart}
               auChoisir={…} auVoirLaListe={…} auQuitter={…} auOuvrirLeChimiodex={…} />

  LA PLACE EST GARDÉE PAR App.svelte (zoom, lieu de l'océan, souvenir de la carte), pas ici : en
  quittant le monde pour un épisode, Aujourd'hui ou les portes, puis en y revenant, on retrouve le
  même niveau de zoom au même endroit. La logique du zoom est dans zoom.js (sans écran, vérifiée).

  RIEN NE CHANGE à la progression, aux cartes ni aux états d'étape : seulement la navigation.
-->
<script>
  import Carte from "../carte/Carte.svelte";
  import Ocean from "../ocean/Ocean.svelte";
  import { progression } from "../lib/progression.svelte.js";
  import { L_OCEAN } from "../ocean/ocean.js";
  import { lieuDuRecul, ouvertureDeLaCarte } from "./zoom.js";

  let {
    zoom = $bindable("pres"),      // "pres" (la carte) ou "loin" (l'océan)
    lieu = $bindable(L_OCEAN),     // où l'on est dans l'océan (ocean.js)
    souvenir = $bindable(null),    // ce que la carte montrait : { etape, dernier }, ou null
    entree = $bindable(null),      // une entrée demandée de l'extérieur : { ile, etape }, ou null
    rechercheAuDepart = false,     // ouvrir la recherche de la carte tout de suite (« #chercher »)
    auChoisir,                     // lance un épisode (son nom)
    auVoirLaListe,                 // passe à la liste en colonne
    auQuitter = null,              // quitte le monde (vers Aujourd'hui ou les portes)
    auOuvrirLeChimiodex,           // ouvre l'album du Chimiodex
  } = $props();

  // Sur quelle étape la carte s'ouvre : calculé à chaque fois qu'on (re)vient de près. Une entrée
  // demandée de l'extérieur (une étape d'un chapitre, une île de la liste) ne sert qu'une fois.
  function calculerLOuverture(ile = null, etape = null) {
    const demande = entree;
    entree = null;
    return ouvertureDeLaCarte({ ile: ile ?? demande?.ile ?? null, etape: etape ?? demande?.etape ?? null, souvenir, dernier: progression.dernier });
  }
  let ouverture = $state(calculerLOuverture());
  // « #chercher » ouvre la recherche à la première ouverture de la carte, pas à chaque retour de près.
  let rechercheOuverte = $state(rechercheAuDepart);

  // La carte dit ce qu'elle montre : on le retient, avec le dernier épisode ouvert à ce moment.
  function regarder(etape) {
    souvenir = { etape, dernier: progression.dernier };
  }

  // RECULER : de la carte vers l'océan, sur l'archipel de l'étape regardée.
  function reculer(etape) {
    regarder(etape);
    lieu = lieuDuRecul(etape);
    zoom = "loin";
    window.scrollTo(0, 0);
  }

  // AVANCER : de l'océan vers la carte. Avec une île (on y entre) ou une étape (une recherche faite
  // dans l'océan) ; sans rien, la carte se rouvre où on l'avait laissée.
  function avancer(ile = null, etape = null) {
    ouverture = calculerLOuverture(ile, etape);
    rechercheOuverte = false;
    zoom = "pres";
    window.scrollTo(0, 0);
  }
</script>

<!-- data-zoom : le niveau de zoom, pour les bancs d'essai. -->
<div class="monde" data-zoom={zoom}>
  {#if zoom === "loin"}
    <Ocean bind:lieu auVoirLaCarte={avancer} {auQuitter} />
  {:else}
    <Carte {auChoisir} {auVoirLaListe} auDezoomer={reculer} auRegarder={regarder} auVoirLesPortes={auQuitter} {auOuvrirLeChimiodex}
           ileDeDepart={ouverture.ileDeDepart} etapeAMontrer={ouverture.etapeAMontrer} rechercheAuDepart={rechercheOuverte} />
  {/if}
</div>
