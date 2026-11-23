<!--
  STATION A1 — ANNONCER AVANT DE DEMANDER À GIAC
  ==============================================
  Giac est l'instrument de calcul posé sur la paillasse. Avant de s'en servir, le joueur
  ANNONCE ce qu'il attend, parmi trois réponses. Puis Giac calcule, et sa réponse s'affiche
  telle quelle, à côté de l'annonce. Rien n'est jugé : on compare, c'est tout.
  (Décision validée le 22 novembre 2026 : « faire annoncer le résultat avant chaque réponse
  de Giac ».)

  Une annonce : { demande, reponses: [{ id, texte }], commande, cle }.
    commande : le texte envoyé à Giac ;
    cle      : la clé de la ligne écrite sur la page.

  Utilisation :
    <Annonce annonce={ANNONCE_LIMITE} auResultat={(ligne) => page.ajouter(ligne)}
             auContinuer={() => { … }} />
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { demanderAGiac } from "../../lib/giac.js";

  let {
    annonce,                    // l'annonce (voir le format ci-dessus)
    auResultat = () => {},      // appelée avec la ligne à écrire sur la page, quand Giac a répondu
    auContinuer = () => {}      // appelée quand le joueur touche « Continuer »
  } = $props();

  let attendue = $state(null);      // la réponse que le joueur attend (un objet de annonce.reponses)
  let reponse = $state(null);       // la réponse de Giac, telle quelle ; null tant qu'il n'a pas répondu
  let panne = $state(null);         // un message, si Giac n'a pas pu répondre

  // Le joueur touche une réponse : on la retient, puis on interroge Giac.
  // « async » : cette fonction attend (await) la réponse de Giac sans bloquer l'écran.
  async function annoncer(choisie) {
    attendue = choisie;
    try {
      const texte = await demanderAGiac(annonce.commande);
      // Quand Giac refuse un calcul, sa réponse commence par « GIAC_ERROR ».
      if (texte.startsWith("GIAC_ERROR")) {
        panne = "Giac a refusé ce calcul : " + texte;
        return;
      }
      reponse = texte;
      auResultat({ cle: annonce.cle, texte: annonce.commande + "  →  " + texte, origine: "giac" });
    } catch (erreur) {
      panne = "Giac n'a pas pu se charger. Vérifie ta connexion, puis recommence la station.";
    }
  }
</script>

<div class="annonce">
  <p class="demande">{annonce.demande}</p>
  <Choix reponses={annonce.reponses} choisie={attendue} bloque={attendue !== null} auChoisir={annoncer} />

  {#if attendue !== null && reponse === null && panne === null}
    <p class="ecran-note" aria-live="polite">Giac calcule…</p>
  {/if}

  {#if reponse !== null}
    <div class="ecran-encadre" aria-live="polite">
      <p>Tu attendais : <strong>{attendue.texte}</strong></p>
      <!-- <code> : une police à chasse fixe, pour montrer la réponse exacte de Giac. -->
      <p>Tu as demandé : <code>{annonce.commande}</code></p>
      <p>Giac rend : <code class="rendu">{reponse}</code></p>
    </div>
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
  {/if}

  {#if panne !== null}
    <p class="ecran-encadre" aria-live="polite">{panne}</p>
    <button class="bouton-secondaire" onclick={auContinuer}>Continuer sans Giac</button>
  {/if}
</div>

<style>
  .annonce {
    display: flex;
    flex-direction: column;
    gap: 10px;
    align-self: stretch;
  }
  .demande {
    margin: 0;
  }
  .ecran-encadre p {
    margin: 2px 0;
  }
  code {
    font-size: 13px;
    word-break: break-all;      /* une longue commande passe à la ligne au lieu de déborder */
  }
  .rendu {
    font-weight: 700;
    color: var(--calculee);
  }
</style>
