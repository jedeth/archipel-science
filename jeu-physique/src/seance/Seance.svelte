<!--
  « MA SÉANCE » : L'ÉCRAN
  =======================
  La tranche E2 du recadrage (10 décembre 2026). Dix exercices de vecteurs, choisis un par un
  par l'engin d'après ce que l'élève sait déjà (seance.js), chacun avec sa figure dans le petit
  repère de l'Olympiade et des cases à remplir : deux pour un couple (x ; y), une pour un nombre.
  Pas de QCM, pas de chronomètre : le temps de réponse est mesuré, jamais montré.

      <Seance auQuitter={…} />

  CORRIGER : jugerUneSaisie (../olympiade/gabarits.js), avec Giac. Une réponse illisible ou une
  panne de Giac ne sont pas enregistrées : l'élève corrige sa réponse, ou réessaie.
  RETENIR : chaque réponse est rangée dans la progression de l'appli de la famille, quand elle a
  ouvert le jeu (chez-l-hote.js). Sinon, la séance se joue quand même, et un bandeau le dit.
-->
<script>
  import { onMount } from "svelte";
  import { demanderAGiac } from "../lib/giac.js";
  import { adresseDeRetour } from "../lib/retour.js";
  import Formule from "../composants/Formule.svelte";
  import MiniRepere from "../olympiade/MiniRepere.svelte";
  import { creerHasard } from "../olympiade/hasard.js";
  import { jugerUneSaisie, bilanDUneSerie, messageDe, latexDe } from "../olympiade/gabarits.js";
  import { tirerUnItem, gesteARetravailler, EXERCICES_PAR_SEANCE } from "./seance.js";
  import { creerLaSeanceChezLHote, messageDeLEtat, ETATS } from "./chez-l-hote.js";

  let { auQuitter } = $props();

  // L'adresse de l'appli qui a ouvert le jeu (« / »), ou null : le jeu tourne seul.
  const retour = adresseDeRetour(window.location.search);

  // Le carnet du navigateur. Certains navigateurs le refusent (navigation privée) : on se
  // rabat alors sur un carnet en mémoire, oublié à la fermeture de la page.
  function carnetDuNavigateur() {
    try {
      const carnet = window.localStorage;
      carnet.getItem("essai");
      return carnet;
    } catch {
      const donnees = new Map();
      return { getItem: (c) => donnees.get(c) ?? null, setItem: (c, v) => donnees.set(c, String(v)), removeItem: (c) => donnees.delete(c) };
    }
  }

  // ---- Ce que dit l'hôte ----
  let etat = $state(ETATS.OUVERTURE);
  const chezLHote = creerLaSeanceChezLHote({
    chercher: (adresse, options) => window.fetch(adresse, options),
    carnet: carnetDuNavigateur(),
    retour,
    surChangement: (nouvelEtat) => (etat = nouvelEtat),
  });
  let bandeau = $derived(messageDeLEtat(etat));
  // Se reconnecter n'a de sens que chez l'hôte, quand la session manque.
  let seReconnecter = $derived(retour !== null && (etat === ETATS.PERSONNE || etat === ETATS.DECONNECTE));

  // ---- L'état de la séance ----
  let hasard = null;
  let rang = $state(0);               // l'exercice en cours, de 0 à 9
  let item = $state(null);
  let debut = 0;                      // l'instant où l'exercice est apparu (pour le temps de réponse)
  let resultats = $state([]);         // [{ gabarit, nom, juste, erreur }], les réponses rangées
  let verdict = $state(null);         // { juste, erreur, message } après « Valider », null avant
  let avertissement = $state(null);   // « je n'ai pas su lire… », « je n'arrive pas à corriger… »
  let occupe = $state(false);
  let fini = $state(false);
  let geste = $state(null);           // le geste à retravailler, au bilan
  let saisieX = $state(""), saisieY = $state(""), saisieN = $state("");

  let bilan = $derived(bilanDUneSerie(resultats));

  // Commence une séance : un nouveau hasard, et le premier exercice.
  function commencer() {
    hasard = creerHasard(Math.floor(Math.random() * 4294967295));
    rang = 0;
    resultats = [];
    fini = false;
    geste = null;
    tirer();
  }

  // Tire l'exercice suivant d'après la progression à jour (les réponses de la séance comprises).
  function tirer() {
    item = tirerUnItem(chezLHote.vue(), hasard, Date.now());
    verdict = null;
    avertissement = null;
    saisieX = ""; saisieY = ""; saisieN = "";
    debut = Date.now();
  }

  onMount(async () => {
    await chezLHote.ouvrir();
    commencer();
  });

  // L'énoncé : du texte avec des bouts de LaTeX entre « $ ».
  function morceaux(enonce) {
    return enonce.split("$").map((m, i) => ({ latex: i % 2 === 1, texte: m })).filter((m) => m.texte !== "");
  }

  let peutValider = $derived.by(() => {
    if (!item || verdict !== null || occupe) return false;
    if (item.attendu.sorte === "couple") return saisieX.trim() !== "" && saisieY.trim() !== "";
    return saisieN.trim() !== "";
  });

  async function valider() {
    if (!peutValider) return;
    occupe = true;
    const jugement = await jugerUneSaisie(item, { x: saisieX, y: saisieY, n: saisieN }, demanderAGiac);
    occupe = false;
    // Ni une réponse illisible ni une panne de Giac ne comptent : on le dit, et l'élève reprend.
    if (jugement.verdict === "illisible") {
      avertissement = "Je n'ai pas su lire ta réponse. Écris-la autrement.";
      return;
    }
    if (jugement.verdict === "panne") {
      avertissement = "Je n'arrive pas à corriger pour l'instant. Réessaie dans un moment.";
      return;
    }
    avertissement = null;
    const juste = jugement.verdict === "juste";
    verdict = { juste, erreur: jugement.erreur, message: jugement.erreur ? messageDe(item, jugement.erreur) : null };
    resultats = [...resultats, { gabarit: item.gabarit, nom: item.nom, juste, erreur: jugement.erreur }];
    // L'envoi part sans qu'on l'attende : l'élève passe à la suite, l'état dira s'il a échoué.
    chezLHote.ranger({ item, jugement, tempsMs: Date.now() - debut, date: new Date().toISOString() }).catch(() => {});
  }

  function suivant() {
    if (rang + 1 >= EXERCICES_PAR_SEANCE) {
      fini = true;
      geste = gesteARetravailler(resultats, chezLHote.vue(), Date.now());
      return;
    }
    rang += 1;
    tirer();
  }

  // « Encore une séance » : on renvoie ce qui attend, et si l'hôte ne répondait pas ou que la
  // session a changé, on lui redemande qui joue (chez-l-hote.js). On attend sa réponse avant de
  // tirer : la nouvelle séance part de la bonne progression. Pendant ce temps, l'écran d'attente.
  async function encore() {
    item = null;
    fini = false;
    await chezLHote.relancer().catch(() => {});
    commencer();
  }
</script>

<div class="seance">
  <header class="barre">
    <button type="button" class="petit-bouton" onclick={auQuitter}>← Quitter</button>
    <!-- Court : à 390 px, le bouton et le compte laissent peu de place (la porte dit « vecteurs »). -->
    <h1>Ma séance</h1>
    {#if item && !fini}<span class="compte">{rang + 1} / {EXERCICES_PAR_SEANCE}</span>{/if}
  </header>

  {#if bandeau}
    <p class="bandeau" role="status">
      {bandeau}
      {#if seReconnecter}<a href={retour}>Se reconnecter</a>{/if}
    </p>
  {/if}

  {#if item === null}
    <p class="attente">Je regarde où tu en es…</p>
  {:else if fini}
    <section class="bilan">
      <h2>{bilan.justes} sur {bilan.total}</h2>
      {#if geste}
        <p class="mot">La prochaine fois, on retravaille : <strong>{geste.nom}</strong>.</p>
      {:else}
        <p class="mot">Sans faute. La prochaine séance ira chercher ce qui est le moins sûr.</p>
      {/if}
      <ul class="par-gabarit">
        {#each Object.values(bilan.parGabarit) as g (g.nom)}
          <li class:rate={g.justes < g.total}><span>{g.nom}</span><span>{g.justes} / {g.total}</span></li>
        {/each}
      </ul>
      <button type="button" class="bouton-principal" onclick={encore}>Encore une séance</button>
      <button type="button" class="secondaire" onclick={auQuitter}>Revenir au jeu</button>
    </section>
  {:else}
    <section class="exercice" aria-live="polite">
      <p class="gabarit">{item.nom}</p>
      <p class="enonce">
        {#each morceaux(item.enonce) as m, i (i)}{#if m.latex}<Formule latex={m.texte} />{:else}{m.texte}{/if}{/each}
      </p>
      <div class="corps">
        <div class="figure"><MiniRepere figure={item.figure} /></div>
        <div class="reponse">
          {#if item.attendu.sorte === "couple"}
            <div class="cases">
              <span>(</span><input type="text" bind:value={saisieX} aria-label="L'abscisse" disabled={verdict !== null} autocomplete="off" />
              <span>;</span><input type="text" bind:value={saisieY} aria-label="L'ordonnée" disabled={verdict !== null} autocomplete="off" onkeydown={(ev) => ev.key === "Enter" && valider()} /><span>)</span>
            </div>
            <p class="aide">Une fraction s'écrit 7/2, une racine √2 ou sqrt(2).</p>
          {:else}
            <div class="cases">
              <input type="text" bind:value={saisieN} aria-label="La réponse" disabled={verdict !== null} autocomplete="off" onkeydown={(ev) => ev.key === "Enter" && valider()} />
            </div>
            <p class="aide">La valeur exacte : 3√2 ou sqrt(18), pas 4,24.</p>
          {/if}

          {#if avertissement}<p class="avertissement" role="alert">{avertissement}</p>{/if}

          {#if verdict === null}
            <button type="button" class="bouton-principal" onclick={valider} disabled={!peutValider}>{occupe ? "Giac vérifie…" : "Valider"}</button>
          {:else}
            <div class="verdict" class:bon={verdict.juste} class:mauvais={!verdict.juste}>
              {#if verdict.juste}
                <p class="titre">Juste.</p>
              {:else}
                <p class="titre">Non. La réponse : <Formule latex={latexDe(item.attendu)} /></p>
                {#if verdict.message}<p class="pourquoi">{verdict.message}</p>{/if}
              {/if}
              {#if item.explication}
                <p class="pourquoi">{#each morceaux(item.explication) as m, i (i)}{#if m.latex}<Formule latex={m.texte} />{:else}{m.texte}{/if}{/each}</p>
              {/if}
            </div>
            <button type="button" class="bouton-principal" onclick={suivant}>{rang + 1 >= EXERCICES_PAR_SEANCE ? "Voir le bilan" : "Suivant"}</button>
          {/if}
        </div>
      </div>
    </section>
  {/if}
</div>

<style>
  .seance { display: flex; flex-direction: column; min-height: 100vh; background: var(--fond); }
  .barre { display: flex; align-items: center; gap: 10px; padding: calc(10px + env(safe-area-inset-top)) 16px 10px 16px; background: var(--carte); border-bottom: 1px solid var(--trait); }
  .barre h1 { flex: 1; margin: 0; font-size: 18px; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .petit-bouton { display: inline-flex; align-items: center; min-height: 44px; padding: 0 14px; border: 2px solid var(--action); border-radius: 22px; background: transparent; color: var(--action); font: inherit; font-size: 15px; font-weight: 600; white-space: nowrap; }
  .compte { font-weight: 700; color: var(--encre-douce); }
  .bandeau { max-width: 900px; width: 100%; margin: 10px auto 0; padding: 10px 14px; box-sizing: border-box; border-left: 4px solid #b8612a; border-radius: 8px; background: #fbefe4; color: var(--encre); font-size: 14px; line-height: 1.45; }
  .bandeau a { margin-left: 6px; color: var(--action); font-weight: 700; }
  .attente { margin: 24px 16px; color: var(--encre-douce); }
  .exercice, .bilan { max-width: 900px; width: 100%; margin: 0 auto; padding: 14px 16px 28px; box-sizing: border-box; display: grid; gap: 10px; }
  .gabarit { margin: 0; font-size: 13px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--action); }
  .enonce { margin: 0; font-size: 17px; line-height: 1.5; }
  .corps { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
  @media (min-width: 720px) { .corps { grid-template-columns: 320px minmax(0, 1fr); align-items: start; } }
  .figure { max-width: 320px; }
  .reponse { display: grid; gap: 10px; align-content: start; min-width: 0; }
  .cases { display: flex; align-items: center; gap: 6px; font-size: 20px; }
  .cases input { width: 6em; min-width: 0; min-height: 44px; padding: 0 10px; border: 2px solid var(--trait); border-radius: 10px; font: inherit; font-size: 18px; background: var(--carte); color: var(--encre); }
  .cases input:focus { outline: none; border-color: var(--action); }
  .cases input:only-child { width: 100%; max-width: 16em; }
  .aide { margin: 0; color: var(--encre-douce); font-size: 13px; }
  .avertissement { margin: 0; padding: 8px 12px; border-radius: 10px; border-left: 4px solid #b8612a; background: #fbefe4; font-size: 15px; }
  .verdict { padding: 10px 12px; border-radius: 10px; border-left: 4px solid; display: grid; gap: 4px; }
  .verdict.bon { border-color: #0b6e4f; background: #e1f3ea; }
  .verdict.mauvais { border-color: #c62828; background: #fbe7ea; }
  .verdict .titre { margin: 0; font-weight: 700; }
  .pourquoi { margin: 0; font-size: 15px; line-height: 1.45; }
  .bilan h2 { margin: 6px 0 0; font-size: 40px; }
  .mot { margin: 0; color: var(--encre-douce); line-height: 1.45; }
  .par-gabarit { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  .par-gabarit li { display: flex; justify-content: space-between; gap: 10px; padding: 8px 12px; background: var(--carte); border: 1px solid var(--trait); border-radius: 8px; }
  .par-gabarit li.rate { border-left: 4px solid #c62828; }
  /* Le compte (« 1 / 1 ») ne se casse jamais sur deux lignes, même à côté d'un nom long. */
  .par-gabarit li span:last-child { white-space: nowrap; }
  .secondaire { min-height: 44px; border: 2px solid var(--action); border-radius: 22px; background: transparent; color: var(--action); font: inherit; font-weight: 600; }
</style>
