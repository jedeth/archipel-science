<!--
  ÉPISODE M2 — ÉTAPE 8 : « LE DÉFI »
  ==================================
  LIGNE-MESURE.md, 4.1, étape 8 : « la hauteur d'un arbre, d'un lampadaire, de l'immeuble.
  Chez soi : un manche à balai de longueur connue, un mètre ruban, un jour de soleil.
  Variante d'Hiéronyme : attendre l'heure où l'ombre de quelqu'un est égale à sa taille. »

  Deux temps :
    "arbre"   : un arbre mesuré avec le bâton de 2 m ; le joueur prévoit sa hauteur, puis
                Giac la calcule, avec ses unités ;
    "chezsoi" : le joueur tape ses propres mesures (ou prend un exemple), et Giac calcule.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import {
    ARBRE, REPONSES_DE_L_ARBRE, BONNE_REPONSE_DE_L_ARBRE, ADMIS_DU_DEFI, creerLongueurDuDefi, creerHauteurDuDefi
  } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("arbre");
  let occupe = $state(false);               // Giac est-il en train de calculer ?
  let erreur = $state("");

  // Fait calculer une hauteur à Giac, avec ses unités, et rend les quatre valeurs.
  //   Les trois longueurs sont en mètres ;  parLeJoueur : true si ce sont ses mesures.
  async function mesurer(longueurDuBaton, ombreDuBaton, ombre, parLeJoueur) {
    const baton = creerLongueurDuDefi(longueurDuBaton, "baton", parLeJoueur);
    const petiteOmbre = creerLongueurDuDefi(ombreDuBaton, "ombreDuBaton", parLeJoueur);
    const grandeOmbre = creerLongueurDuDefi(ombre, "ombre", parLeJoueur);
    // (bâton × ombre de l'objet) ÷ ombre du bâton : des mètres fois des mètres, divisés par des mètres.
    const reponse = await calculerEnUnite("(" + longueurDuBaton + "_m)*(" + ombre + "_m)/(" + ombreDuBaton + "_m)", "m");
    return { baton: baton, petiteOmbre: petiteOmbre, grandeOmbre: grandeOmbre, hauteur: creerHauteurDuDefi(reponse.nombre, baton, grandeOmbre, petiteOmbre) };
  }

  // Lance un calcul en prévenant l'écran : « occupe » grise les boutons pendant que Giac travaille.
  async function avecGiac(travail) {
    occupe = true;
    erreur = "";
    try { await travail(); }
    catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }

  // ---- "arbre" -------------------------------------------------------------------------------
  let reponse = $state(null);               // la réponse touchée
  let arbre = $state.raw(null);             // les quatre valeurs, une fois le calcul fait
  let juste = $derived(reponse !== null && reponse.id === BONNE_REPONSE_DE_L_ARBRE);

  function verifierLArbre() {
    avecGiac(async () => { arbre = await mesurer(ARBRE.baton, ARBRE.ombreDuBaton, ARBRE.ombre, false); });
  }

  // ---- "chezsoi" -----------------------------------------------------------------------------
  // Ce que le joueur a tapé dans les trois cases, tel quel.
  let saisies = $state({ baton: "", ombreDuBaton: "", ombre: "" });
  let chezSoi = $state.raw(null);           // les quatre valeurs de sa mesure
  // L'exemple proposé à qui n'a pas de soleil : un lampadaire.
  const EXEMPLE = { baton: 1.3, ombreDuBaton: 0.65, ombre: 4.1 };

  // Lit une longueur tapée par le joueur : « 1,3 » ou « 1.3 ». Rend un nombre, ou null si illisible.
  function lire(saisie) {
    const nombre = Number(String(saisie).trim().replace(",", "."));
    return Number.isFinite(nombre) && nombre > 0 && nombre < 1000 ? nombre : null;
  }

  function calculerMesMesures() {
    const baton = lire(saisies.baton);
    const ombreDuBaton = lire(saisies.ombreDuBaton);
    const ombre = lire(saisies.ombre);
    if (baton === null || ombreDuBaton === null || ombre === null) {
      erreur = "Écris trois longueurs en mètres, par exemple 1,3 ; 0,65 et 4,1.";
      return;
    }
    avecGiac(async () => { chezSoi = await mesurer(baton, ombreDuBaton, ombre, true); });
  }

  function prendreLExemple() {
    avecGiac(async () => { chezSoi = await mesurer(EXEMPLE.baton, EXEMPLE.ombreDuBaton, EXEMPLE.ombre, false); });
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "arbre"}
      Un arbre, un jour de soleil. Ton bâton de 2 m a une ombre de 1,60 m. Au même instant,
      l'ombre de l'arbre mesure 9,60 m.
      <strong>Quelle est la hauteur de l'arbre ?</strong>
    {:else}
      Chez toi, un jour de soleil : un manche à balai et un mètre.
      <strong>Mesure le bâton, son ombre, et l'ombre de ce que tu veux mesurer</strong> :
      un arbre, un lampadaire, ton immeuble.
    {/if}
  </div>

  {#if phase === "arbre"}
    <!-- L'arbre, le bâton et leurs deux ombres. Dans ce dessin, un mètre vaut 12 unités. -->
    <svg viewBox="0 0 340 176" class="dessin" role="img" aria-label="Un arbre et son ombre de 9,60 mètres ; un bâton de 2 mètres et son ombre de 1,60 mètre.">
      <rect x="0" y="150" width="340" height="26" class="sable" />
      <line x1="0" y1="150" x2="340" y2="150" class="sol" />
      <!-- l'arbre : un tronc, un feuillage, son ombre et son rayon -->
      <line x1="40" y1="150" x2="155.2" y2="150" class="ombre" />
      <line x1="40" y1="6" x2="155.2" y2="150" class="rayon" />
      <line x1="40" y1="150" x2="40" y2="70" class="tronc" />
      <ellipse cx="40" cy="48" rx="26" ry="42" class="feuillage" />
      <text x="97" y="166" class="cote">9,60 m</text>
      <text x="100" y="30" class="cote inconnue">{arbre === null ? "?" : "12 m"}</text>
      <!-- le bâton, son ombre et son rayon, parallèle à celui de l'arbre -->
      <line x1="250" y1="150" x2="269.2" y2="150" class="ombre" />
      <line x1="250" y1="126" x2="269.2" y2="150" class="rayon" />
      <line x1="250" y1="150" x2="250" y2="126" class="baton" />
      <text x="240" y="140" class="cote fin">2 m</text>
      <text x="268" y="166" class="cote">1,60 m</text>
    </svg>
    <div class="ecran-panneau">
      <Choix reponses={REPONSES_DE_L_ARBRE} choisie={reponse} bloque={juste} auChoisir={(touchee) => { reponse = touchee; }} />
      {#if reponse !== null}
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
        <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{reponse.commentaire}</p>
      {/if}
      {#if juste && arbre === null}
        <button class="bouton-principal" disabled={occupe} onclick={verifierLArbre}>Vérifier avec Giac</button>
      {:else if arbre !== null}
        <div class="valeurs">
          <ValeurAffichee valeur={arbre.baton} /><ValeurAffichee valeur={arbre.grandeOmbre} /><ValeurAffichee valeur={arbre.petiteOmbre} />
        </div>
        <div class="resultat"><ValeurAffichee valeur={arbre.hauteur} grande /></div>
        <button class="bouton-principal" onclick={() => { phase = "chezsoi"; }}>Et chez toi ?</button>
      {:else if reponse !== null}
        <p class="ecran-note">Touche une autre réponse.</p>
      {/if}
    </div>

  {:else}
    <div class="ecran-panneau">
      {#if chezSoi === null}
        <!-- Trois cases à remplir. inputmode="decimal" ouvre le clavier des nombres sur un téléphone. -->
        <div class="mesures">
          <label>le bâton (m) <input type="text" inputmode="decimal" placeholder="1,3" bind:value={saisies.baton} /></label>
          <label>son ombre (m) <input type="text" inputmode="decimal" placeholder="0,65" bind:value={saisies.ombreDuBaton} /></label>
          <label>l'autre ombre (m) <input type="text" inputmode="decimal" placeholder="4,1" bind:value={saisies.ombre} /></label>
        </div>
        <button class="bouton-principal" disabled={occupe} onclick={calculerMesMesures}>Calculer la hauteur avec Giac</button>
        <button class="bouton-secondaire" disabled={occupe} onclick={prendreLExemple}>Pas de soleil aujourd'hui : prendre un exemple</button>
      {:else}
        <div class="valeurs">
          <ValeurAffichee valeur={chezSoi.baton} /><ValeurAffichee valeur={chezSoi.grandeOmbre} /><ValeurAffichee valeur={chezSoi.petiteOmbre} />
        </div>
        <div class="resultat"><ValeurAffichee valeur={chezSoi.hauteur} grande /></div>
        <p class="ecran-encadre" aria-live="polite">
          Et sans aucun calcul : attends l'heure où ton ombre est aussi longue que toi. À ce
          moment-là, l'ombre de chaque chose mesure sa hauteur.
        </p>
        <Admis phrases={ADMIS_DU_DEFI} />
        <button class="bouton-secondaire" onclick={() => { chezSoi = null; }}>Refaire avec d'autres mesures</button>
        <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
      {/if}
    </div>
  {/if}

  {#if erreur !== ""}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
</div>

<style>
  .dessin { display: block; width: 100%; height: auto; }
  .sable { fill: #f3ead2; }
  .sol { stroke: #8a6a2a; stroke-width: 2; }
  .ombre { stroke: #2b2f3a; stroke-width: 5; }
  .rayon { stroke: #e0900a; stroke-width: 1.5; stroke-dasharray: 6 4; }
  .tronc { stroke: #6b3f12; stroke-width: 7; stroke-linecap: round; }
  .feuillage { fill: #7fb069; stroke: #4c7a3a; stroke-width: 2; }
  .baton { stroke: #6b3f12; stroke-width: 4; stroke-linecap: round; }
  .cote { font-size: 12px; font-weight: 700; fill: var(--encre); text-anchor: middle; }
  .cote.fin { text-anchor: end; }
  .cote.inconnue { fill: var(--action); font-size: 15px; }

  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .resultat { display: flex; justify-content: center; }

  /* Les trois cases de mesure, côte à côte. */
  .mesures { display: flex; gap: 8px; align-self: stretch; }
  .mesures label { flex: 1; display: flex; flex-direction: column; gap: 4px; font-size: 13px; font-weight: 700; }
  .mesures input { width: 100%; box-sizing: border-box; padding: 10px 4px; border: 2px solid #b9b3a3; border-radius: 10px; font: inherit; font-size: 17px; text-align: center; }

  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
