<!--
  STATION A1 — ÉTAPE 7 : « ÉPREUVE »
  ==================================
  Le joueur change LE PAS de la règle et regarde ce que devient le témoin.
    - Petit pas : le témoin reste sur la masse.
    - Pas plus grand : il prend de l'avance, de plus en plus.
    - Pas de 0,35 s : la règle s'emballe, le témoin sort de l'écran.
  C'est le mécanisme central du parcours : une règle de calcul se juge sur le montage,
  par ce qu'elle fait faire au témoin (décision validée le 22 novembre 2026).

  Chaque essai dure un peu plus de deux allers-retours. Son résultat s'écrit sur la page.

  LE GRAPHIQUE (ajout du 23 novembre 2026). Sous le film, un graphique montre la position
  en fonction du temps : les ronds pleins sont la vraie masse, les anneaux sont les images
  que calcule la règle au pas choisi. Les anneaux arrivent un à un, au rythme de l'essai.
  On y voit ce que le témoin ne garde pas : toute l'histoire de l'essai, d'un coup d'œil.

  Scénario : PARCOURS-ANALYTIQUE-A1-C1.md, section 1, étape 7.
-->
<script>
  import { onDestroy } from "svelte";
  import Film from "./Film.svelte";
  import NuageDePoints from "../../composants/NuageDePoints.svelte";
  import Page from "./Page.svelte";
  import { formaterNombre } from "../../lib/valeurs.js";
  import {
    imagesParLaRegle, periodeDeLaRegle, periodeVraie, positionVraie, positionDuTemoin, pasLimite
  } from "../../lib/film.js";
  import {
    RAIDEUR, MASSE_EN_KG, DEPART, PAS_DE_L_EPREUVE, DUREE_DE_L_ESSAI, ESSAIS_DEMANDES,
    PAS_DU_FILM, CADRE_DE_L_EPREUVE, POINTS_DE_LA_MASSE, pointsDeLaRegle, TEXTES_DU_GRAPHIQUE
  } from "./donnees.js";

  let {
    page,                     // la page de calcul de la station
    auContinuer = () => {}    // appelée quand assez de pas ont été essayés
  } = $props();

  let pas = $state(null);          // le pas choisi (en secondes), ou null avant tout choix
  let temps = $state(0);           // le temps écoulé dans l'essai en cours, en secondes
  let enMarche = $state(false);    // un essai est-il en train de se dérouler ?

  // La durée d'un aller-retour de la vraie masse (0,993 s), pour comparer.
  const VRAIE = periodeVraie(RAIDEUR, MASSE_EN_KG);

  // Les images que calcule la règle au pas choisi, pour toute la durée de l'essai.
  // $derived.by : la valeur est recalculée par cette fonction chaque fois que « pas » change.
  let images = $derived.by(() => {
    if (pas === null) return [DEPART];
    // Math.ceil arrondit vers le haut : il faut assez d'images pour couvrir tout l'essai.
    const nombre = Math.ceil(DUREE_DE_L_ESSAI / pas) + 2;
    return imagesParLaRegle({ raideur: RAIDEUR, masseEnKg: MASSE_EN_KG, pas: pas, depart: DEPART, nombre: nombre });
  });

  // Où sont la masse et le témoin à l'instant « temps ».
  let positionDeLaMasse = $derived(positionVraie(RAIDEUR, MASSE_EN_KG, DEPART, temps));
  let positionTemoin = $derived(pas === null ? null : positionDuTemoin(images, pas, temps));

  // ---- Le graphique -----------------------------------------------------------------
  // Les deux séries de points. Celle de la masse ne change jamais. Celle de la règle
  // dépend du pas choisi et du temps écoulé : un anneau n'apparaît que lorsque l'essai
  // atteint son instant.
  let series = $derived([
    { nom: TEXTES_DU_GRAPHIQUE.epreuve.masse, couleur: "lue", points: POINTS_DE_LA_MASSE, rayon: 2 },
    {
      nom: TEXTES_DU_GRAPHIQUE.epreuve.regle, couleur: "calculee", creux: true,
      relier: true,                                   // un trait relie les anneaux, pour suivre leur ordre
      points: pas === null ? [] : pointsDeLaRegle(images, pas, temps),
      // Au plus petit pas, les anneaux sont très serrés : on les dessine plus petits.
      rayon: pas !== null && pas < PAS_DU_FILM ? 2.6 : 4.2,
    },
  ]);

  // Les pas déjà essayés jusqu'au bout : ce sont ceux qui ont une ligne sur la page.
  let essayes = $derived(PAS_DE_L_EPREUVE.filter((p) => page.lignes.some((l) => l.cle === "pas-" + p)));

  // Ce que la règle donne pour la durée d'un aller-retour, en clair.
  function verdict(p) {
    const periode = periodeDeLaRegle(RAIDEUR, MASSE_EN_KG, p);
    if (periode === null) return "la règle s'emballe";
    return "un aller-retour en " + formaterNombre(periode, 3) + " s d'après la règle";
  }

  // ---- L'animation -------------------------------------------------------------
  // requestAnimationFrame demande au navigateur d'appeler une fonction juste avant qu'il
  // redessine l'écran (environ soixante fois par seconde). On s'en sert pour faire avancer
  // le temps de l'essai au rythme de la vraie horloge.
  let demande = null;        // le numéro de la demande en cours, pour pouvoir l'annuler
  let heureDeDepart = 0;     // l'heure (en millisecondes) à laquelle l'essai a commencé

  function avancer(heure) {
    temps = Math.min((heure - heureDeDepart) / 1000, DUREE_DE_L_ESSAI);
    if (temps < DUREE_DE_L_ESSAI) {
      demande = requestAnimationFrame(avancer);
    } else {
      terminer();
    }
  }

  // Lance un essai avec le pas p.
  function essayer(p) {
    arreter();
    pas = p;
    temps = 0;
    // Certaines personnes demandent à leur appareil de réduire les animations : on leur
    // montre directement la fin de l'essai.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      temps = DUREE_DE_L_ESSAI;
      terminer();
      return;
    }
    enMarche = true;
    heureDeDepart = performance.now();
    demande = requestAnimationFrame(avancer);
  }

  // L'essai est allé au bout : on écrit son résultat sur la page.
  function terminer() {
    enMarche = false;
    demande = null;
    page.ajouter({
      cle: "pas-" + pas,
      origine: "calculee",
      texte: "Pas de " + formaterNombre(pas, 3) + " s : " + verdict(pas) + " (chronomètre : " + formaterNombre(VRAIE, 3) + " s)",
    });
  }

  function arreter() {
    if (demande !== null) cancelAnimationFrame(demande);
    demande = null;
    enMarche = false;
  }

  // Quand le joueur quitte cette étape, on arrête l'animation : sinon elle continuerait
  // à tourner pour rien.
  onDestroy(arreter);
</script>

<div class="ecran">
  <div class="ecran-consigne">
    La règle dépend du pas : la durée entre deux images. <strong>Change le pas, et regarde
    le témoin.</strong> Essaie au moins {ESSAIS_DEMANDES} pas différents, du plus petit au
    plus grand.
  </div>

  <Film position={positionDeLaMasse} temoin={positionTemoin} lecture={false}
        description="La masse suit le film ; le témoin, en pointillés, suit la règle au pas choisi." />

  <!-- Le graphique de l'essai. Le trait pointillé vertical avance avec le temps. -->
  <NuageDePoints titreX={TEXTES_DU_GRAPHIQUE.axeDuTemps} titreY={TEXTES_DU_GRAPHIQUE.epreuve.axe}
                 bornes={CADRE_DE_L_EPREUVE} hauteur={170} {series}
                 curseurX={pas === null ? null : temps}
                 description={TEXTES_DU_GRAPHIQUE.epreuve.description} />

  <div class="ecran-panneau">
    <!-- Un bouton par pas. « role=group » : ces boutons forment un seul groupe de choix. -->
    <div class="les-pas" role="group" aria-label="Le pas de la règle">
      {#each PAS_DE_L_EPREUVE as p (p)}
        <button class="bouton-secondaire" class:choisi={pas === p} onclick={() => essayer(p)} disabled={enMarche}>
          {formaterNombre(p, 3)} s{#if essayes.includes(p)} ✓{/if}
        </button>
      {/each}
    </div>

    <p class="ecran-note">{TEXTES_DU_GRAPHIQUE.epreuve.note}</p>

    {#if pas !== null}
      <p class="ecran-encadre" aria-live="polite">
        Pas de {formaterNombre(pas, 3)} s : {verdict(pas)}. Le chronomètre, lui, donne
        {formaterNombre(VRAIE, 3)} s.
        {#if enMarche}Regarde le témoin…{/if}
      </p>
    {/if}

    {#if essayes.length >= ESSAIS_DEMANDES}
      <p class="ecran-encadre" aria-live="polite">
        Plus le pas est petit, mieux le témoin suit la masse. Au-delà de
        {formaterNombre(pasLimite(RAIDEUR, MASSE_EN_KG), 3)} s, la règle ne tient plus : chaque
        image est plus grande que la précédente.
      </p>
      <button class="bouton-principal" onclick={auContinuer} disabled={enMarche}>Voir la trouvaille</button>
    {/if}

    <Page lignes={page.lignes} />
  </div>
</div>

<style>
  .les-pas {
    display: grid;
    grid-template-columns: repeat(3, 1fr);     /* trois boutons par rangée */
    gap: 8px;
    align-self: stretch;
  }
  /* Le pas en cours d'essai est entouré. */
  .choisi {
    outline: 2px solid var(--action);
    outline-offset: 1px;
  }
</style>
