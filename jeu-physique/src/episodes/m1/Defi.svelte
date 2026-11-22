<!--
  ÉPISODE M1 — ÉTAPE 8 : « LE DÉFI »
  ==================================
  LIGNE-MESURE.md, 3.4, étape 8, trois phases :
    8.1, le nombre manquant : ligne 1 de la tablette, largeur 119 et diagonale 169. Le
         joueur choisit la bonne formule de son carnet ; Giac calcule : 120. Puis une
         autre ligne, s'il le veut (ligne 11 ou ligne 13) ;
    8.2, l'erreur du scribe : ligne 9, largeur 541 et diagonale 769. Giac rend un nombre à
         virgule, alors que toutes les autres lignes donnent un entier. Avec 481 au lieu
         de 541, on retrouve 600 : un clou de trop, « 9 » pour « 8 » ;
    8.3, chez soi : l'écran du téléphone, vendu par sa diagonale en pouces.

  La scène avance en quatre temps, rangés dans « phase » :
    "ligne1", "autre" (une ligne au choix), "ligne9", "ecran".
  Tous les calculs sont faits par Giac, et c'est dit.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Clous from "./Clous.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import {
    LIGNE_DU_DEFI, LIGNES_AU_CHOIX, LIGNE_FAUTIVE, FORMULES_DU_CARNET, ECRAN_D_EXEMPLE, ADMIS_DU_DEFI,
    creerNombreDeLaTablette, creerLongueurManquante, creerCoteDEcran, creerDiagonaleDEcran, creerDiagonaleEnPouces
  } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("ligne1");
  let occupe = $state(false);               // Giac est-il en train de calculer ?
  let erreur = $state("");                  // un message si Giac ne répond pas, ou si une mesure est illisible

  // Demande à Giac un côté de triangle à angle droit, et rend un nombre.
  //   « racine de (grand² − petit²) » pour un petit côté ; « racine de (a² + b²) » pour le plus long.
  async function calculer(expression) {
    const reponse = await demanderAGiac("evalf(" + expression + ")");
    const nombre = Number(reponse);
    // Number("texte") rend NaN (« pas un nombre ») quand la réponse n'est pas un nombre.
    if (Number.isNaN(nombre)) { throw new Error("réponse illisible : " + reponse); }
    // Giac rend 120.0 pour 120 : on arrondit les nombres qui sont entiers à un millionième près.
    return Math.abs(nombre - Math.round(nombre)) < 1e-6 ? Math.round(nombre) : nombre;
  }

  // Calcule la longueur manquante d'une ligne de la tablette, avec l'origine de chaque valeur.
  //   Rend { largeur, diagonale, longueur } : trois valeurs.
  async function longueurDeLaLigne(ligne, nombreDeLaLargeur, nombreDeLaDiagonale) {
    const largeur = creerNombreDeLaTablette(nombreDeLaLargeur, ligne, "largeur");
    const diagonale = creerNombreDeLaTablette(nombreDeLaDiagonale, ligne, "diagonale");
    const nombre = await calculer("sqrt(" + nombreDeLaDiagonale + "^2-" + nombreDeLaLargeur + "^2)");
    return { largeur: largeur, diagonale: diagonale, longueur: creerLongueurManquante(nombre, largeur, diagonale) };
  }

  // Lance un calcul en prévenant l'écran : « occupe » grise les boutons pendant que Giac travaille.
  async function avecGiac(travail) {
    occupe = true;
    erreur = "";
    try { await travail(); }
    catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }

  // ---- Phase 8.1 : la ligne 1 ----------------------------------------------------------------
  let formule = $state(null);               // la formule du carnet choisie
  // Les trois valeurs de la ligne 1, une fois le calcul fait. $state.raw : remplacé d'un coup.
  let ligne1 = $state.raw(null);

  function calculerLaLigne1() {
    avecGiac(async () => { ligne1 = await longueurDeLaLigne(LIGNE_DU_DEFI.ligne, LIGNE_DU_DEFI.largeur, LIGNE_DU_DEFI.diagonale); });
  }

  // ---- Une autre ligne, au choix -------------------------------------------------------------
  let autre = $state.raw(null);             // { ligne, largeur, diagonale, longueur } de la ligne choisie

  function calculerUneAutreLigne(choix) {
    avecGiac(async () => {
      const valeurs = await longueurDeLaLigne(choix.ligne, choix.largeur, choix.diagonale);
      autre = { ligne: choix.ligne, ...valeurs };
    });
  }

  // ---- Phase 8.2 : la ligne 9 ----------------------------------------------------------------
  let ecrite = $state.raw(null);            // le calcul avec le nombre écrit par le scribe (541)
  let corrigee = $state.raw(null);          // le calcul avec le nombre corrigé (481)

  function calculerLaLigne9() {
    avecGiac(async () => { ecrite = await longueurDeLaLigne(LIGNE_FAUTIVE.ligne, LIGNE_FAUTIVE.largeurEcrite, LIGNE_FAUTIVE.diagonale); });
  }
  function essayerLaCorrection() {
    avecGiac(async () => { corrigee = await longueurDeLaLigne(LIGNE_FAUTIVE.ligne, LIGNE_FAUTIVE.largeurCorrigee, LIGNE_FAUTIVE.diagonale); });
  }
  // Les deux sommes de carrés qui démasquent l'erreur, calculées ici pour être affichées.
  const CARRE_DE_LA_DIAGONALE = LIGNE_FAUTIVE.diagonale ** 2;                             // ** : « à la puissance »
  const SOMME_ECRITE = LIGNE_FAUTIVE.largeurEcrite ** 2 + LIGNE_FAUTIVE.longueur ** 2;
  const SOMME_CORRIGEE = LIGNE_FAUTIVE.largeurCorrigee ** 2 + LIGNE_FAUTIVE.longueur ** 2;
  // Écrit un grand nombre entier à la française, avec une espace entre les milliers : 652 681.
  function ecrire(nombre) {
    return nombre.toLocaleString("fr-FR");
  }

  // ---- Phase 8.3 : l'écran -------------------------------------------------------------------
  let saisieLargeur = $state("");           // ce que le joueur a tapé, tel quel
  let saisieHauteur = $state("");
  let ecran = $state.raw(null);             // { largeur, hauteur, diagonale, pouces } : quatre valeurs

  // Lit une mesure tapée par le joueur : « 6,49 » ou « 6.49 ». Rend un nombre, ou null si illisible.
  function lire(saisie) {
    const nombre = Number(String(saisie).trim().replace(",", "."));
    return Number.isFinite(nombre) && nombre > 0 && nombre < 300 ? nombre : null;
  }

  function calculerLEcran(largeurLue, hauteurLue, parLeJoueur) {
    avecGiac(async () => {
      const largeur = creerCoteDEcran(largeurLue, "largeur", parLeJoueur);
      const hauteur = creerCoteDEcran(hauteurLue, "hauteur", parLeJoueur);
      const nombre = await calculer("sqrt(" + largeurLue + "^2+" + hauteurLue + "^2)");
      const diagonale = creerDiagonaleDEcran(nombre, largeur, hauteur);
      ecran = { largeur: largeur, hauteur: hauteur, diagonale: diagonale, pouces: creerDiagonaleEnPouces(diagonale) };
    });
  }

  function calculerMesMesures() {
    const largeur = lire(saisieLargeur);
    const hauteur = lire(saisieHauteur);
    if (largeur === null || hauteur === null) {
      erreur = "Écris deux longueurs en centimètres, par exemple 6,5 et 14.";
      return;
    }
    calculerLEcran(largeur, hauteur, true);
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "ligne1"}
      Retour à la tablette, ligne 1 : largeur {LIGNE_DU_DEFI.largeur}, diagonale {LIGNE_DU_DEFI.diagonale}.
      <strong>Quelle formule de ton carnet donne la longueur que le scribe n'a pas écrite&nbsp;?</strong>
    {:else if phase === "autre"}
      Le scribe n'a écrit la longueur sur aucune ligne.
      <strong>Choisis une autre ligne, et fais calculer sa longueur.</strong>
    {:else if phase === "ligne9"}
      Ligne 9 : largeur {LIGNE_FAUTIVE.largeurEcrite}, diagonale {LIGNE_FAUTIVE.diagonale}.
      <strong>Fais calculer la longueur.</strong>
    {:else}
      Chez toi. Les écrans se vendent par leur diagonale, en pouces.
      <strong>Mesure la largeur et la hauteur de l'écran de ce téléphone avec une règle, en centimètres.</strong>
    {/if}
  </div>

  {#if phase === "ligne1"}
    <!-- Le rectangle de la ligne 1 : sa largeur, sa diagonale, et la longueur à trouver. -->
    <svg viewBox="0 0 340 150" class="dessin" role="img" aria-label="Un rectangle : sa largeur vaut 119, sa diagonale 169 ; sa longueur est à trouver.">
      <rect x="95" y="14" width="150" height="112" class="rectangle" />
      <line x1="95" y1="126" x2="245" y2="14" class="diagonale" />
      <text x="86" y="74" class="cote fin">a = {LIGNE_DU_DEFI.largeur}</text>
      <text x="160" y="62" class="cote">c = {LIGNE_DU_DEFI.diagonale}</text>
      <text x="170" y="143" class="cote inconnue">b = {ligne1 === null ? "?" : ligne1.longueur.nombre}</text>
    </svg>
    <div class="ecran-panneau">
      {#if ligne1 === null}
        <!-- Les trois formules du carnet : chacune est un bouton. -->
        <div class="formules">
          {#each FORMULES_DU_CARNET as f (f.id)}
            <button class="formule" class:choisie={formule === f} disabled={occupe} onclick={() => { formule = f; }} aria-label={"Formule " + f.id}><Formule latex={f.latex} /></button>
          {/each}
        </div>
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
        {#if formule !== null && !formule.bonne}
          <p class="ecran-encadre detour" aria-live="polite">{formule.consequence}</p>
        {:else if formule !== null}
          <p class="ecran-encadre" aria-live="polite">Oui : on connaît c et a, on cherche b. Il reste à remplacer les lettres par les nombres de la tablette.</p>
          <button class="bouton-principal" disabled={occupe} onclick={calculerLaLigne1}>Remplacer et calculer avec Giac</button>
        {/if}
      {:else}
        <div class="valeurs">
          <ValeurAffichee valeur={ligne1.largeur} /><ValeurAffichee valeur={ligne1.diagonale} /><ValeurAffichee valeur={ligne1.longueur} />
        </div>
        <div class="ecran-encadre" aria-live="polite">
          <p>120 : un nombre entier. Et pour le scribe, qui compte par soixante, un nombre rond : deux soixantaines, et rien d'autre.</p>
          <svg viewBox="0 0 120 22" class="clous" role="img" aria-label="120 écrit en clous : deux clous."><Clous nombre={ligne1.longueur.nombre} x={8} y={6} /></svg>
        </div>
        <button class="bouton-principal" onclick={() => { phase = "autre"; }}>Une autre ligne</button>
      {/if}
    </div>

  {:else if phase === "autre"}
    <div class="ecran-panneau">
      {#if autre === null}
        {#each LIGNES_AU_CHOIX as choix (choix.ligne)}
          <button class="bouton-secondaire" disabled={occupe} onclick={() => calculerUneAutreLigne(choix)}>Ligne {choix.ligne} : largeur {choix.largeur}, diagonale {choix.diagonale}</button>
        {/each}
      {:else}
        <div class="valeurs">
          <ValeurAffichee valeur={autre.largeur} /><ValeurAffichee valeur={autre.diagonale} /><ValeurAffichee valeur={autre.longueur} />
        </div>
        <p class="ecran-encadre" aria-live="polite">
          Ligne {autre.ligne} : encore un nombre entier, {autre.longueur.nombre}.
          {#if autre.ligne === 11}C'est le triangle 3, 4, 5, agrandi quinze fois : 45, 60, 75.{/if}
          Sur chaque ligne de la tablette, la longueur absente est un entier.
        </p>
      {/if}
      <!-- Le joueur peut passer cette ligne au choix : le bouton est toujours là. -->
      <button class={autre === null ? "bouton-secondaire" : "bouton-principal"} disabled={occupe} onclick={() => { phase = "ligne9"; }}>Passer à la ligne 9</button>
    </div>

  {:else if phase === "ligne9"}
    <div class="ecran-panneau">
      {#if ecrite === null}
        <button class="bouton-principal" disabled={occupe} onclick={calculerLaLigne9}>Calculer avec Giac</button>
      {:else}
        <div class="valeurs">
          <ValeurAffichee valeur={ecrite.largeur} /><ValeurAffichee valeur={ecrite.diagonale} /><ValeurAffichee valeur={ecrite.longueur} />
        </div>
        <p class="ecran-encadre detour" aria-live="polite">
          Un nombre à virgule, qui ne finit pas : {formaterNombre(ecrite.longueur.nombre, 3)}… Toutes les
          autres lignes donnent un entier. Et si le scribe avait fait une faute en recopiant ?
        </p>
        <!-- Les deux nombres en clous : un seul clou les sépare. -->
        <svg viewBox="0 0 340 62" class="dessin" role="img" aria-label="541 s'écrit neuf clous puis un clou ; 481 s'écrit huit clous puis un clou.">
          <text x="10" y="20" class="legende">{LIGNE_FAUTIVE.largeurEcrite}, écrit « 9 ; 1 » :</text>
          <Clous nombre={LIGNE_FAUTIVE.largeurEcrite} x={196} y={10} />
          <text x="10" y="48" class="legende">{LIGNE_FAUTIVE.largeurCorrigee}, écrit « 8 ; 1 » :</text>
          <Clous nombre={LIGNE_FAUTIVE.largeurCorrigee} x={196} y={38} />
        </svg>
        {#if corrigee === null}
          <button class="bouton-principal" disabled={occupe} onclick={essayerLaCorrection}>Essayer {LIGNE_FAUTIVE.largeurCorrigee} : un clou de moins</button>
        {:else}
          <div class="valeurs">
            <ValeurAffichee valeur={corrigee.largeur} /><ValeurAffichee valeur={corrigee.diagonale} /><ValeurAffichee valeur={corrigee.longueur} />
          </div>
          <p class="ecran-encadre" aria-live="polite">
            Avec {LIGNE_FAUTIVE.largeurCorrigee}, la longueur vaut {corrigee.longueur.nombre} : un entier, et un nombre rond pour le scribe.
            Vérifions avec les carrés. Avec {LIGNE_FAUTIVE.largeurEcrite} : {ecrire(SOMME_ECRITE)}, alors que le carré de la
            diagonale vaut {ecrire(CARRE_DE_LA_DIAGONALE)} : pas égal, donc pas d'angle droit, donc pas un rectangle.
            Avec {LIGNE_FAUTIVE.largeurCorrigee} : {ecrire(SOMME_CORRIGEE)}. Égal.
          </p>
          <p class="ecran-encadre">
            Les historiens lisent ici une faute de copie : un 8 recopié en 9, un clou de trop.
            Ta formule vient de la retrouver, 3 800 ans plus tard.
          </p>
          <button class="bouton-principal" onclick={() => { phase = "ecran"; }}>Et chez toi ?</button>
        {/if}
      {/if}
    </div>

  {:else}
    <div class="ecran-panneau">
      {#if ecran === null}
        <!-- Deux cases à remplir. inputmode="decimal" ouvre le clavier des nombres sur un téléphone. -->
        <div class="mesures">
          <label>largeur (cm) <input type="text" inputmode="decimal" placeholder="6,5" bind:value={saisieLargeur} /></label>
          <label>hauteur (cm) <input type="text" inputmode="decimal" placeholder="14" bind:value={saisieHauteur} /></label>
        </div>
        <button class="bouton-principal" disabled={occupe} onclick={calculerMesMesures}>Calculer la diagonale avec Giac</button>
        <button class="bouton-secondaire" disabled={occupe} onclick={() => calculerLEcran(ECRAN_D_EXEMPLE.largeur, ECRAN_D_EXEMPLE.hauteur, false)}>Je n'ai pas de règle : prendre un exemple</button>
      {:else}
        <div class="valeurs">
          <ValeurAffichee valeur={ecran.largeur} /><ValeurAffichee valeur={ecran.hauteur} /><ValeurAffichee valeur={ecran.diagonale} />
        </div>
        <div class="resultat"><ValeurAffichee valeur={ecran.pouces} grande avecSymbole={false} /></div>
        <p class="ecran-encadre" aria-live="polite">
          Un écran est un rectangle : sa diagonale est le plus long côté d'un triangle à angle
          droit. Compare avec le nombre de pouces annoncé pour ce téléphone.
        </p>
        <Admis phrases={ADMIS_DU_DEFI} />
        <button class="bouton-secondaire" onclick={() => { ecran = null; }}>Refaire avec d'autres mesures</button>
        <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
      {/if}
    </div>
  {/if}

  {#if erreur !== ""}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
</div>

<style>
  .dessin { display: block; width: 100%; height: auto; }
  .rectangle { fill: #f4ecd8; stroke: var(--encre); stroke-width: 2; }
  .diagonale { stroke: var(--repere); stroke-width: 2.5; }
  .cote { font-size: 14px; font-weight: 700; fill: var(--encre); text-anchor: middle; }
  .cote.fin { text-anchor: end; }
  .cote.inconnue { fill: var(--action); }
  .legende { font-size: 13px; fill: var(--encre); }
  .clous { display: block; width: 120px; height: 22px; margin-top: 4px; }

  /* Les formules du carnet : trois boutons l'un sous l'autre. */
  .formules { display: grid; gap: 8px; align-self: stretch; }
  .formule { min-height: 52px; padding: 6px 10px; border: 2px solid var(--action); border-radius: 12px; background: #ffffff; font-size: 17px; cursor: pointer; }
  .formule.choisie { background: #e6eefb; }

  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .resultat { display: flex; justify-content: center; }
  .ecran-encadre p { margin: 0; }

  /* Les deux cases de mesure, côte à côte. */
  .mesures { display: flex; gap: 12px; align-self: stretch; }
  .mesures label { flex: 1; display: flex; flex-direction: column; gap: 4px; font-size: 14px; font-weight: 700; }
  .mesures input { padding: 10px; border: 2px solid #b9b3a3; border-radius: 10px; font: inherit; font-size: 18px; text-align: center; }

  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
