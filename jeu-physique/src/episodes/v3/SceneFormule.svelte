<!--
  ÉPISODE V3 — ÉTAPE 8 : « FORMULE »
  ==================================
  LIGNE-ONDES.md, 6, V3 : « f = (n ÷ 2L) × racine de (F ÷ μ) ; la longueur d'onde ;
  v = λ × f. »

  Le geste de calcul de l'épisode : TROUVER UNE FORMULE PAR LES UNITÉS, puis LA RELIER À
  DEUX MESURES. Trois temps :

    1. LA VITESSE. Sur la file de V2, la bosse allait à a × racine(k ÷ m). Sur la corde, on
       ne distingue plus les masses : il reste le poids F et la masse par mètre μ. Quatre
       combinaisons ; Giac les calcule avec les unités et refuse celles qui ne sont pas des
       vitesses. La bonne donne 100 m/s.

    2. L'ALLER-RETOUR. À 100 m/s, une secousse fait 50 allers-retours de 2 m par seconde :
       c'est la cadence de la corde pincée. La note de la corde est le va-et-vient d'une
       secousse (l'étape « retour » l'a préparé).

    3. LES FUSEAUX. Deux fuseaux font une vague entière. Pour les trois cadences notées, la
       longueur de la vague multipliée par la cadence donne toujours 100 m/s : Giac le vérifie.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Question from "../../composants/Question.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { demanderAGiac, lireReponseAvecUnite, calculerEnUnite } from "../../lib/giac.js";
  import { uniteMksaEnLatex } from "../ep3b/donnees.js";
  import {
    COMBINAISONS, BONNE_COMBINAISON, QUESTION_DE_L_ALLER_RETOUR, QUESTION_DU_PRODUIT, ADMIS_DE_LA_FORMULE,
    FUSEAUX_A_TROUVER, TENSION, LONGUEUR, frequenceDeLaCorde, expressionDuProduit,
    creerCelerite, creerFuseaux, creerCadence, creerLongueurDOnde, creerProduit
  } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  let enCours = $state(false);          // Giac est-il en train de calculer ?
  let erreur = $state(null);            // un message si Giac n'a pas répondu
  // Le dernier essai : { combinaison, valeur } si Giac a accepté,
  //                    { combinaison, unite } (une unité écrite en LaTeX) s'il a refusé.
  let essai = $state.raw(null);
  let trouve = $derived(essai !== null && essai.combinaison.id === BONNE_COMBINAISON);

  let allerRetourCompris = $state(false);   // la question de l'aller-retour est-elle résolue ?
  let produitCompris = $state(false);       // la question du produit est-elle résolue ?
  // Les trois lignes vérifiées par Giac : { fuseaux, vague, cadence, produit }, ou null.
  let lignes = $state.raw(null);

  // Le joueur choisit une combinaison. « async » : la fonction attend Giac sans bloquer l'écran.
  async function essayer(combinaison) {
    enCours = true;
    erreur = null;
    try {
      // Giac calcule avec les unités, puis convertit en mètres par seconde.
      const reponse = await calculerEnUnite(combinaison.giac, "m/s");
      essai = { combinaison: combinaison, valeur: creerCelerite(Number(reponse.nombre)) };
    } catch (refus) {
      // Giac refuse : les unités ne sont pas celles d'une vitesse. On lui demande alors ce
      // que la combinaison vaut dans les unités de base (« mksa » : mètre, kilogramme, seconde, ampère).
      try {
        const enUnitesDeBase = lireReponseAvecUnite(await demanderAGiac("mksa(" + combinaison.giac + ")"));
        essai = { combinaison: combinaison, unite: uniteMksaEnLatex(enUnitesDeBase.unite) };
      } catch (e) {
        erreur = "Giac n'a pas répondu : réessaie.";
      }
    } finally {
      enCours = false;               // « finally » : fait dans tous les cas
    }
  }

  // Giac multiplie, pour chacune des trois cadences notées, la longueur de la vague par la cadence.
  async function verifierLesTroisLignes() {
    enCours = true;
    erreur = null;
    try {
      const faites = [];
      // « for … of » : on prend les nombres de fuseaux un par un (1, puis 2, puis 3).
      for (const nombre of FUSEAUX_A_TROUVER) {
        const fuseaux = creerFuseaux(nombre);
        const vague = creerLongueurDOnde(fuseaux);
        // La cadence notée pour ce nombre de fuseaux : 50, 100 ou 150 Hz.
        const cadence = creerCadence(nombre * frequenceDeLaCorde(TENSION, LONGUEUR));
        const reponse = await calculerEnUnite(expressionDuProduit(nombre, cadence.nombre), "m/s");
        faites.push({ fuseaux: fuseaux, vague: vague, cadence: cadence, produit: creerProduit(vague, cadence, Number(reponse.nombre)) });
      }
      lignes = faites;
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    } finally {
      enCours = false;
    }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Sur la file de V2, la vitesse de la bosse dépendait des ressorts et des masses. Sur la
    corde, on ne distingue plus les masses : il reste le poids qui la tend (F) et la masse
    d'un mètre de corde (μ).
    <strong>Quelle combinaison donne une vitesse ? Giac calcule avec F = 10 N et μ = 1 g/m.</strong>
  </div>

  <div class="ecran-panneau">
    <!-- ================= 1. La vitesse, par les unités ================= -->
    <div class="combinaisons">
      {#each COMBINAISONS as combinaison (combinaison.id)}
        <button class="bouton-secondaire" class:choisie={essai !== null && essai.combinaison.id === combinaison.id}
                onclick={() => essayer(combinaison)} disabled={enCours || trouve}>
          <Formule latex={combinaison.latex} />
        </button>
      {/each}
    </div>

    {#if essai !== null && !trouve}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
      <p class="ecran-encadre detour" aria-live="polite">
        Giac refuse de convertir en mètres par seconde. Cette combinaison donne des
        <Formule latex={essai.unite} /> : {essai.combinaison.refus} Essaie une autre combinaison.
      </p>
    {/if}

    {#if trouve}
      <Formule latex={"v = \\sqrt{\\dfrac{F}{\\mu}}"} bloc />
      <p class="ligne" aria-live="polite">Giac calcule : <ValeurAffichee valeur={essai.valeur} avecSymbole={false} /></p>
      <p class="ecran-note">
        C'est la formule de la file, écrite pour une corde : le poids joue le rôle des
        ressorts, la masse par mètre celui des masses.
      </p>

      <!-- ================= 2. L'aller-retour ================= -->
      <Question question={QUESTION_DE_L_ALLER_RETOUR} auJuste={() => { allerRetourCompris = true; }} />
    {/if}

    {#if allerRetourCompris}
      <Formule latex={"f = \\dfrac{v}{2L} = \\dfrac{1}{2L}\\sqrt{\\dfrac{F}{\\mu}}"} bloc />
      <p class="ecran-note">
        Tu retrouves tes mesures : quatre fois le poids, deux fois la cadence ; la moitié
        de la longueur, deux fois la cadence.
      </p>

      <!-- ================= 3. Les fuseaux ================= -->
      <p class="ecran-encadre">
        Et les fuseaux ? Une vague entière, c'est une bosse et un creux : deux fuseaux.
      </p>
      <Question question={QUESTION_DU_PRODUIT} auJuste={() => { produitCompris = true; }} />
    {/if}

    {#if produitCompris}
      {#if lignes === null}
        <button class="bouton-principal" onclick={verifierLesTroisLignes} disabled={enCours}>Vérifier les trois lignes avec Giac</button>
      {:else}
        <table class="tableau" aria-live="polite">
          <thead>
            <tr><th>Fuseaux</th><th>Vague</th><th>Cadence</th><th>Produit</th></tr>
          </thead>
          <tbody>
            {#each lignes as ligne (ligne.fuseaux.nombre)}
              <tr>
                <td>{ligne.fuseaux.nombre}</td>
                <td><ValeurAffichee valeur={ligne.vague} avecSymbole={false} /></td>
                <td><ValeurAffichee valeur={ligne.cadence} avecSymbole={false} /></td>
                <td><ValeurAffichee valeur={ligne.produit} avecSymbole={false} /></td>
              </tr>
            {/each}
          </tbody>
        </table>
        <p class="ecran-encadre">
          Trois cadences, trois vagues, un seul produit : la vitesse de la secousse. La
          corde s'emballe quand un nombre entier de fuseaux tient entre ses deux bouts.
        </p>
        <Formule latex={"f_n = \\dfrac{n}{2L}\\sqrt{\\dfrac{F}{\\mu}}"} bloc />
        <Admis phrases={ADMIS_DE_LA_FORMULE} />
        <button class="bouton-principal" onclick={auContinuer}>Passer au défi</button>
      {/if}
    {/if}

    {#if erreur !== null}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
  </div>
</div>

<style>
  /* Une grille de deux colonnes égales. */
  .combinaisons { align-self: stretch; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .combinaisons button { min-height: 64px; }
  .choisie { border-color: var(--action); box-shadow: inset 0 0 0 2px var(--action); }
  .ligne { margin: 0; text-align: center; }
  /* Le commentaire d'un essai refusé : un liseré orange, ni rouge ni croix. */
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }

  .tableau { align-self: stretch; border-collapse: collapse; font-size: 13px; }
  .tableau th { padding: 4px 2px; text-align: left; font-size: 12px; color: var(--encre-douce); border-bottom: 1px solid var(--trait); }
  .tableau td { padding: 4px 2px; border-bottom: 1px solid var(--trait); vertical-align: middle; }
</style>
