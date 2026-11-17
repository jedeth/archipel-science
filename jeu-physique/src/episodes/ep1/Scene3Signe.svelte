<!--
  ÉPISODE 1 — SCÈNE 3, ÉTAPE « SIGNE MOINS »
  ==========================================
  CADRAGE.md : « Le signe moins de F = −k x se lit sur le schéma. »

  POINT FRAGILE relevé par le cadrage : l'origine de x change. Jusqu'ici, F = k x comparait
  deux longueurs : la force du ressort et son allongement, compté depuis la position À VIDE.
  Ici, on ajoute le SENS, et pour cela on change de point de départ :
    - x devient l'écart à la position de REPOS (positif vers le bas) ;
    - F devient la somme des deux forces, poids et force du ressort.
  La scène le dit au joueur en toutes lettres.

  Le montage est celui de la scène 2 : le joueur déplace les deux masses avec l'anneau.
  Deux flèches seulement : l'écart x et la somme F. Elles pointent toujours en sens opposés.
-->
<script>
  import { Tween } from "svelte/motion";
  import { elasticOut } from "svelte/easing";
  import Montage from "../../composants/Montage.svelte";
  import Formule from "../../composants/Formule.svelte";
  import { creerRessort, positionDuBout, sommeDesForces } from "../../lib/ressort.js";
  import {
    MASSE_MARQUEE, NOMBRE_DE_MASSES, MASSES_SCENE_2, ECHELLE_FLECHES, ECART_QUI_COMPTE
  } from "./donnees.js";

  let { auTerminer } = $props();

  // ---- Le monde : le même que dans la scène 2 ---------------------------------
  const ressort = creerRessort();
  const MASSE = MASSES_SCENE_2 * MASSE_MARQUEE;
  const A_VIDE = ressort.positionAVide;
  const REPOS = positionDuBout(ressort, MASSE);
  const AU_PLUS_BAS = positionDuBout(ressort, NOMBRE_DE_MASSES * MASSE_MARQUEE);

  // ---- L'état -----------------------------------------------------------------
  const position = new Tween(REPOS);    // la position du bout du ressort, animée par la scène
  let tenue = $state(false);            // le doigt tient-il les masses ?
  let vuEnBas = $state(false);          // le joueur a-t-il regardé les flèches, masses en bas ?
  let vuEnHaut = $state(false);         // … et masses en haut ?

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  // L'écart à la position de repos, en cm : positif vers le bas.
  let ecart = $derived(position.current - REPOS);
  // La somme des deux forces, en newtons : positive vers le bas.
  let somme = $derived(sommeDesForces(ressort, MASSE, position.current));

  // De quel côté sont les masses ?
  let cote = $derived.by(() => {
    if (ecart >= ECART_QUI_COMPTE) { return "bas"; }
    if (ecart <= -ECART_QUI_COMPTE) { return "haut"; }
    return "repos";
  });

  // Les deux côtés ont-ils été explorés ?
  let toutVu = $derived(vuEnBas && vuEnHaut);

  // Le sens de chaque flèche, en mots, pour le panneau de droite.
  let sensDeX = $derived(cote === "bas" ? "vers le bas" : cote === "haut" ? "vers le haut" : "nul");
  let sensDeF = $derived(cote === "bas" ? "vers le haut" : cote === "haut" ? "vers le bas" : "nulle");

  let consigne = $derived.by(() => {
    if (toutVu && !tenue) {
      return "Plus bas ou plus haut que la position de repos, F et x pointent toujours en sens " +
        "opposés. C'est ce que dit le signe moins de la formule complète : la force ramène " +
        "vers la position de repos.";
    }
    return "Reste le sens des flèches. Voici les deux masses de la scène 2, à leur position de " +
      "repos. On change de point de départ : x est maintenant l'écart à la position de repos, " +
      "et F la somme des deux forces. Déplace les masses avec l'anneau bleu, vers le bas puis " +
      "vers le haut.";
  });

  // ---- Les actions du joueur (comme dans la scène 2) --------------------------
  function tirer(positionDemandee) {
    // On garde la position entre la position à vide et la dernière mesure de la scène 1.
    const nouvelle = Math.min(AU_PLUS_BAS, Math.max(A_VIDE, positionDemandee));
    tenue = true;
    position.set(nouvelle, { duration: 0 });
    if (nouvelle - REPOS >= ECART_QUI_COMPTE) { vuEnBas = true; }
    if (REPOS - nouvelle >= ECART_QUI_COMPTE) { vuEnHaut = true; }
  }

  function lacher() {
    tenue = false;
    position.set(REPOS, { duration: 1600, easing: elasticOut });
  }
</script>

<p class="ecran-consigne consigne" aria-live="polite">{consigne}</p>

<div class="colonnes">
  <div class="colonne-montage">
    <!-- nomSomme : ici la somme des forces est notée F, comme dans la formule. -->
    <Montage positionCible={position.current}
             immediat
             nbSuspendues={MASSES_SCENE_2}
             masseEnGrammes={MASSE_MARQUEE}
             peutTirer
             auTirer={tirer}
             auLacher={lacher}
             reperes={[{ cm: REPOS, nom: "repos" }]}
             ecartDepuis={REPOS}
             fleches={{ poids: null, ressort: null, somme: somme * ECHELLE_FLECHES,
                        nomSomme: "F", proposition: false }} />
  </div>

  <!-- À droite, le sens des deux flèches, écrit en mots : cette colonne reste visible
       pendant que le doigt tient l'anneau. -->
  <div class="colonne-droite">
    <p class="sens ecart"><span class="lettre">x</span> écart à la position de repos<br><strong>{sensDeX}</strong></p>
    <p class="sens force"><span class="lettre">F</span> somme des deux forces<br><strong>{sensDeF}</strong></p>

    {#if toutVu}
      <div class="formule"><Formule latex={"F = -k \\, x"} bloc /></div>
      <p class="rappel">
        F = k x comparait deux longueurs. F = −k x ajoute le sens, à condition de compter
        x depuis la position de repos.
      </p>
    {/if}
  </div>
</div>

<div class="ecran-panneau">
  {#if toutVu && !tenue}
    <button class="bouton-principal" onclick={auTerminer}>Continuer</button>
  {/if}
</div>

<style>
  .consigne {
    min-height: 170px;        /* hauteur fixe : le montage ne bouge pas sous le doigt */
  }

  .colonnes {
    display: flex;
    gap: 8px;
    align-items: flex-start;
  }

  .colonne-montage {
    flex: 0 0 48%;
  }

  .colonne-droite {
    flex: 1;
    min-width: 0;
  }

  .sens {
    margin: 0 0 10px 0;
    padding: 8px 10px;
    border-radius: 8px;
    background: var(--carte);
    border-left: 5px solid var(--trait);
    font-size: 13px;
  }

  .sens strong {
    font-size: 16px;
  }

  /* Le liseré reprend la couleur de la flèche correspondante. */
  .sens.ecart { border-left-color: var(--fleche-ecart); }
  .sens.force { border-left-color: var(--fleche-somme); }

  .lettre {
    font-style: italic;
    font-weight: 700;
    margin-right: 4px;
  }

  .formule {
    margin: 14px 0 6px 0;
    font-size: 26px;
  }

  .rappel {
    margin: 0;
    font-size: 12px;
    color: var(--encre-douce);
  }
</style>
