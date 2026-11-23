<!--
  STATION A2 — ÉTAPE 7 : « ÉPREUVE »
  ==================================
  Deux défis, où la formule sert à PRÉVOIR avant de regarder.

    Défi 1 — la masse part de sa position de repos, lancée à 30 cm/s. Jusqu'où ira-t-elle ?
    Défi 2 — une masse quatre fois plus lourde. Combien de temps met-elle à revenir ?

  Dans les deux cas, le joueur annonce sa prévision, puis le montage joue le mouvement.
  Une mauvaise prévision n'est pas refusée : on la voit par sa conséquence.
    - Défi 1 : un carré en pointillés marque la prévision ; la masse s'arrête avant, ou après.
    - Défi 2 : le film s'arrête au bout de la durée prévue ; la masse est revenue, ou non.

  Scénario : PARCOURS-ANALYTIQUE-A1-C1.md, section 2, étape 7, et
  PARCOURS-ANALYTIQUE-FIL-NUMERIQUE.md, section 4 (« ce que l'analyse apporte »).
-->
<script>
  import { onDestroy } from "svelte";
  import Choix from "../../composants/Choix.svelte";
  import Film from "../a1/Film.svelte";
  import Page from "../a1/Page.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import { ecrire } from "../analytique/outils.js";
  import {
    CADENCE, AMPLITUDE_DE_L_EPREUVE, DEFI_DU_LANCER, BILAN_DU_LANCER, positionDuLancer,
    DEFI_DE_LA_MASSE, BILAN_DE_LA_MASSE, positionDeLaMasseLourde,
    PERIODE_LOURDE, PERIODE_LOURDE_DU_TABLEUR, COEFFICIENT_LOURD
  } from "./donnees.js";

  let {
    page,                     // la page de calcul de la station
    auContinuer = () => {}    // appelée quand les deux défis sont faits
  } = $props();

  const horloge = creerHorloge();     // fait avancer le temps du montage
  onDestroy(horloge.arreter);

  // Le défi en cours : 1 ou 2. Si la ligne du premier est déjà sur la page, on est au second.
  // svelte-ignore state_referenced_locally
  let defi = $state(page.lignes.some((ligne) => ligne.cle === "defi-lancer") ? 2 : 1);
  let prevision = $state(null);       // la réponse choisie pour le défi en cours (un objet de « reponses »)
  let joue = $state(false);           // le montage a-t-il joué le mouvement jusqu'au bout ?

  // Lance le montage pendant « duree » secondes, puis écrit le bilan sur la page.
  function jouer(duree, ligne) {
    joue = false;
    // Si l'appareil demande de réduire les animations, on montre directement la fin.
    const sansAnimation = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    horloge.demarrer({
      depuis: sansAnimation ? duree : 0,
      jusqua: duree,
      auBout: () => {
        joue = true;
        page.ajouter(ligne);
      },
    });
  }

  // Défi 1 : le joueur annonce jusqu'où ira la masse, puis on la lance.
  function prevoirLeLancer(reponse) {
    prevision = reponse;
    jouer(DEFI_DU_LANCER.duree, {
      cle: "defi-lancer", origine: "toi",
      texte: "Lancée à 30 cm/s depuis le repos. Ta prévision : " + reponse.texte + ". La masse va jusqu'à 4,74 cm.",
    });
  }

  // Défi 2 : le joueur annonce une durée, et le film s'arrête au bout de cette durée.
  function prevoirLaDuree(reponse) {
    prevision = reponse;
    jouer(reponse.valeur, {
      cle: "defi-masse", origine: "toi",
      texte: "Masse de 400 g. Ta prévision : " + reponse.texte + ". Un aller-retour dure " + ecrire(PERIODE_LOURDE, 2) + " s.",
    });
  }

  function defiSuivant() {
    horloge.remettreAZero();
    prevision = null;
    joue = false;
    defi = 2;
    window.scrollTo(0, 0);
  }

  // Le plus loin que la masse est allée depuis le début de l'essai (défi 1). Pendant le
  // premier quart de l'aller-retour, elle s'éloigne : le plus loin, c'est là où elle est.
  // Ensuite elle revient : le plus loin reste le sommet qu'elle a atteint.
  const QUART = Math.PI / (2 * CADENCE);       // la durée d'un quart d'aller-retour, en secondes
  let plusLoin = $derived(
    horloge.etat.temps < QUART ? positionDuLancer(horloge.etat.temps) : AMPLITUDE_DE_L_EPREUVE
  );
</script>

<div class="ecran">
  {#if defi === 1}
    <div class="ecran-consigne">
      <strong>Défi 1.</strong> {DEFI_DU_LANCER.demande}
    </div>

    <!-- Le carré en pointillés marque la prévision du joueur ; la masse pleine suit le vrai mouvement. -->
    <Film position={positionDuLancer(horloge.etat.temps)} temoin={prevision === null ? null : prevision.valeur}
          lecture={false}
          description="La masse est lancée depuis sa position de repos. Un carré en pointillés marque la distance prévue." />

    <div class="ecran-panneau">
      <Choix reponses={DEFI_DU_LANCER.reponses} choisie={prevision} bloque={prevision !== null} auChoisir={prevoirLeLancer} />
      {#if prevision !== null}
        <p class="ecran-note" aria-live="polite">
          Le carré en pointillés est ta prévision. Le plus loin atteint par la masse : {ecrire(plusLoin, 2)} cm.
        </p>
      {/if}
      {#if joue}
        <p class="ecran-encadre" aria-live="polite">{BILAN_DU_LANCER[prevision.id]}</p>
        <button class="bouton-principal" onclick={defiSuivant}>Défi suivant</button>
      {/if}
      <Page lignes={page.lignes} />
    </div>

  {:else}
    <div class="ecran-consigne">
      <strong>Défi 2.</strong> {DEFI_DE_LA_MASSE.demande}
    </div>

    <!-- Le carré en pointillés marque le point de départ : c'est là que la masse doit être revenue. -->
    <Film position={positionDeLaMasseLourde(horloge.etat.temps)} temoin={5} lecture={false}
          description="Une masse de 400 grammes, lâchée à 5 centimètres. Un carré en pointillés marque son point de départ." />

    <div class="ecran-panneau">
      <Choix reponses={DEFI_DE_LA_MASSE.reponses} choisie={prevision} bloque={prevision !== null} enColonne auChoisir={prevoirLaDuree} />
      {#if prevision !== null}
        <p class="ecran-note" aria-live="polite">
          Le film s'arrête au bout de la durée que tu as prévue. Temps écoulé : {ecrire(horloge.etat.temps, 2)} s.
        </p>
      {/if}
      {#if joue}
        <p class="ecran-encadre" aria-live="polite">{BILAN_DE_LA_MASSE[prevision.id]}</p>
        <div class="ecran-encadre" aria-live="polite">
          <p>La formule le disait en une ligne : la durée est en racine de m ÷ k. Quatre fois
            plus de masse, deux fois plus de temps : <strong>{ecrire(PERIODE_LOURDE, 3)} s</strong>.</p>
          <p>Dans le tableur, il aurait fallu refaire toute la colonne, avec le coefficient
            {ecrire(COEFFICIENT_LOURD, 3)} à la place de 1,9. Elle donne {ecrire(PERIODE_LOURDE_DU_TABLEUR, 3)} s.</p>
        </div>
        <button class="bouton-principal" onclick={auContinuer}>Voir la trouvaille</button>
      {/if}
      <Page lignes={page.lignes} />
    </div>
  {/if}
</div>

<style>
  .ecran-encadre p {
    margin: 2px 0;
  }
</style>
