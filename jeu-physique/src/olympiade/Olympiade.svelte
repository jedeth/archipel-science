<!--
  L'OLYMPIADE : UNE SÉRIE DE DIX
  ==============================
  L'écran d'entraînement (13 décembre 2026, étape 2 du plan de l'Olympiade de seconde). Une série
  de dix exercices tirés des gabarits d'un domaine (les vecteurs pour commencer), chacun avec sa
  figure dans un petit repère, une réponse en QCM ou tapée, une correction exacte par Giac, le
  nom de l'erreur quand elle est connue, et le bilan à la fin.

      <Olympiade auQuitter={…} nom="olympiade" />           (les vecteurs)
      <Olympiade auQuitter={…} nom="olympiade-fonctions" /> (les fonctions, 13 décembre 2026, étape 3)

  RÉPONDRE
    qcm     : on touche un choix ;
    saisie  : deux cases pour un couple (x ; y), une case pour un nombre (3√2, 7/2, 4,24 sont
              tous lus par Giac), deux boutons pour oui ou non.
  CORRIGER
    Pour un couple ou un nombre, on demande à Giac l'écart entre la réponse et l'attendu
    (evalf((a)-(b))) ; nul, c'est juste. Sinon on cherche l'écart avec chaque erreur connue :
    si l'un est nul, l'erreur est nommée. Un QCM et un oui/non se jugent sans Giac.
  RETENIR
    Le bilan de chaque série va dans le stockage local (CLE), en attendant la page du chapitre
    (étape 4) et le journal.
-->
<script>
  import { demanderAGiac } from "../lib/giac.js";
  import { journal } from "../lib/journal.svelte.js";
  import Formule from "../composants/Formule.svelte";
  import MiniRepere from "./MiniRepere.svelte";
  import { fabriquerUneSerie, bilanDUneSerie, jugerLeChoix, jugerOuiNon, messageDe, texteDe, latexDe, ecart, ecartNul, enEcritureGiac } from "./gabarits.js";
  import { GABARITS_VECTEURS } from "./vecteurs.js";
  import { GABARITS_FONCTIONS } from "./fonctions.js";

  // nom : l'écran demandé (« olympiade » pour les vecteurs, « olympiade-fonctions » pour les fonctions).
  // etapeDeDepart : ce qui suit le tiret dans l'adresse (« #olympiade-fonctions » donne « fonctions »).
  let { auQuitter, nom = "olympiade", etapeDeDepart = null } = $props();

  const CLE = "jeu-physique:olympiade:v1";
  const DOMAINES = {
    olympiade: { cle: "vecteurs", nom: "Les vecteurs", gabarits: GABARITS_VECTEURS },
    "olympiade-fonctions": { cle: "fonctions", nom: "Les fonctions", gabarits: GABARITS_FONCTIONS },
  };
  const CLE_DU_DOMAINE = nom === "olympiade" && etapeDeDepart ? "olympiade-" + etapeDeDepart : nom;
  const DOMAINE = DOMAINES[CLE_DU_DOMAINE] ?? DOMAINES.olympiade;

  // ---- L'état d'une série ----
  let graine = $state(Math.floor(Math.random() * 4294967295));
  let serie = $state([]);
  let rang = $state(0);                  // l'item en cours
  let resultats = $state([]);            // [{ gabarit, nom, juste, erreur }]
  let verdict = $state(null);            // { juste, erreur, message } après « Valider », null avant
  let occupe = $state(false);
  let fini = $state(false);
  // La réponse en cours de saisie.
  let choixFait = $state(null);
  let saisieX = $state(""), saisieY = $state(""), saisieN = $state("");
  let ouiNonFait = $state(null);

  let item = $derived(serie[rang] ?? null);
  let bilan = $derived(bilanDUneSerie(resultats));

  function commencer() {
    serie = fabriquerUneSerie(DOMAINE.gabarits, graine, 10);
    rang = 0; resultats = []; fini = false;
    preparer();
  }
  function preparer() { verdict = null; choixFait = null; saisieX = ""; saisieY = ""; saisieN = ""; ouiNonFait = null; }
  commencer();

  // L'énoncé : du texte avec des bouts de LaTeX entre « $ ».
  function morceaux(enonce) {
    return enonce.split("$").map((m, i) => ({ latex: i % 2 === 1, texte: m })).filter((m) => m.texte !== "");
  }

  // Giac rend-il un écart nul entre deux valeurs ?
  async function memesValeurs(a, b) {
    return ecartNul(await demanderAGiac(ecart(a, b)));
  }
  // Une réponse tapée est-elle celle qu'on attend ? Sinon, est-ce une erreur connue ?
  async function jugerLaSaisie() {
    const attendu = item.attendu;
    const memeReponse = async (reponse) => {
      if (reponse.sorte === "couple") return (await memesValeurs(enEcritureGiac(saisieX), reponse.x)) && (await memesValeurs(enEcritureGiac(saisieY), reponse.y));
      return memesValeurs(enEcritureGiac(saisieN), reponse.valeur);
    };
    try {
      if (await memeReponse(attendu)) return { juste: true, erreur: null };
      for (const e of item.erreurs) if (e.valeur.sorte === attendu.sorte && (await memeReponse(e.valeur))) return { juste: false, erreur: e.code };
      return { juste: false, erreur: null };
    } catch {
      return { juste: false, erreur: null };
    }
  }

  let peutValider = $derived.by(() => {
    if (!item || verdict !== null) return false;
    if (item.mode === "qcm") return choixFait !== null;
    if (item.attendu.sorte === "ouinon") return ouiNonFait !== null;
    if (item.attendu.sorte === "couple") return saisieX.trim() !== "" && saisieY.trim() !== "";
    return saisieN.trim() !== "";
  });

  async function valider() {
    if (!peutValider) return;
    occupe = true;
    let j;
    if (item.mode === "qcm") j = jugerLeChoix(item, choixFait);
    else if (item.attendu.sorte === "ouinon") j = jugerOuiNon(item, ouiNonFait);
    else j = await jugerLaSaisie();
    verdict = { ...j, message: j.erreur ? messageDe(item, j.erreur) : null };
    resultats = [...resultats, { gabarit: item.gabarit, nom: item.nom, juste: j.juste, erreur: j.erreur }];
    occupe = false;
  }
  function suivant() {
    if (rang + 1 >= serie.length) { terminer(); return; }
    rang += 1; preparer();
  }
  function terminer() {
    fini = true;
    journal.noterUneSerie(DOMAINE.cle, bilan.justes, bilan.total);
    try {
      const anciens = JSON.parse(localStorage.getItem(CLE) ?? "[]");
      anciens.push({ quand: new Date().toISOString(), domaine: DOMAINE.cle, graine, justes: bilan.justes, total: bilan.total, parGabarit: bilan.parGabarit });
      localStorage.setItem(CLE, JSON.stringify(anciens.slice(-50)));
    } catch { /* un stockage absent ne doit rien casser */ }
  }
  function encore() { graine = Math.floor(Math.random() * 4294967295); commencer(); }
</script>

<div class="olympiade">
  <header class="barre">
    <button type="button" class="petit-bouton" onclick={auQuitter}>← Quitter</button>
    <h1>L'Olympiade · {DOMAINE.nom}</h1>
    {#if !fini}<span class="compte">{rang + 1} / {serie.length}</span>{/if}
  </header>

  {#if fini}
    <section class="bilan">
      <h2>{bilan.justes} sur {bilan.total}</h2>
      <p class="mot">{bilan.justes === bilan.total ? "Sans faute." : bilan.justes >= 7 ? "Bien. Les erreurs sont nommées ci-dessous : c'est là qu'on gagne." : "Une série de plus, et ça rentre."}</p>
      <ul class="par-gabarit">
        {#each Object.values(bilan.parGabarit) as g (g.nom)}
          <li class:rate={g.justes < g.total}><span>{g.nom}</span><span>{g.justes} / {g.total}</span></li>
        {/each}
      </ul>
      <button type="button" class="bouton-principal" onclick={encore}>Encore une série</button>
      <button type="button" class="secondaire" onclick={auQuitter}>Revenir au jeu</button>
    </section>
  {:else if item}
    <section class="exercice" aria-live="polite">
      <p class="gabarit">{item.nom}</p>
      <p class="enonce">
        {#each morceaux(item.enonce) as m, i (i)}{#if m.latex}<Formule latex={m.texte} />{:else}{m.texte}{/if}{/each}
      </p>
      <div class="corps">
        <div class="figure"><MiniRepere figure={item.figure} /></div>
        <div class="reponse">
          {#if item.mode === "qcm"}
            <div class="choix" role="radiogroup" aria-label="Les réponses possibles">
              {#each item.choix as c, i (i)}
                <button type="button" role="radio" aria-checked={choixFait === i} class="un-choix" class:retenu={choixFait === i} class:juste={verdict !== null && c.juste} class:faux={verdict !== null && choixFait === i && !c.juste}
                  onclick={() => { if (verdict === null) choixFait = i; }} disabled={verdict !== null}>
                  <Formule latex={latexDe(c.reponse)} />
                </button>
              {/each}
            </div>
          {:else if item.attendu.sorte === "ouinon"}
            <div class="choix deux">
              {#each [true, false] as v (v)}
                <button type="button" class="un-choix" class:retenu={ouiNonFait === v} class:juste={verdict !== null && item.attendu.valeur === v} class:faux={verdict !== null && ouiNonFait === v && item.attendu.valeur !== v}
                  onclick={() => { if (verdict === null) ouiNonFait = v; }} disabled={verdict !== null}>{v ? "Oui" : "Non"}</button>
              {/each}
            </div>
          {:else if item.attendu.sorte === "couple"}
            <div class="couple">
              <span>(</span><input type="text" bind:value={saisieX} aria-label="L'abscisse" disabled={verdict !== null} inputmode="text" autocomplete="off" />
              <span>;</span><input type="text" bind:value={saisieY} aria-label="L'ordonnée" disabled={verdict !== null} inputmode="text" autocomplete="off" onkeydown={(ev) => ev.key === "Enter" && valider()} /><span>)</span>
            </div>
            <p class="aide">Une fraction s'écrit 7/2, une racine √2 ou sqrt(2).</p>
          {:else}
            <div class="couple">
              <input type="text" bind:value={saisieN} aria-label="La réponse" disabled={verdict !== null} autocomplete="off" onkeydown={(ev) => ev.key === "Enter" && valider()} />
            </div>
            <p class="aide">La valeur exacte : 3√2 ou sqrt(18), pas 4,24.</p>
          {/if}

          {#if verdict === null}
            <button type="button" class="bouton-principal" onclick={valider} disabled={!peutValider || occupe}>{occupe ? "Giac vérifie…" : "Valider"}</button>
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
            <button type="button" class="bouton-principal" onclick={suivant}>{rang + 1 >= serie.length ? "Voir le bilan" : "Suivant"}</button>
          {/if}
        </div>
      </div>
    </section>
  {/if}
</div>

<style>
  .olympiade { display: flex; flex-direction: column; min-height: 100vh; background: var(--fond); }
  .barre { display: flex; align-items: center; gap: 10px; padding: calc(10px + env(safe-area-inset-top)) 16px 10px 16px; background: var(--carte); border-bottom: 1px solid var(--trait); }
  .barre h1 { flex: 1; margin: 0; font-size: 18px; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .petit-bouton { display: inline-flex; align-items: center; min-height: 44px; padding: 0 14px; border: 2px solid var(--action); border-radius: 22px; background: transparent; color: var(--action); font: inherit; font-size: 15px; font-weight: 600; white-space: nowrap; }
  .compte { font-weight: 700; color: var(--encre-douce); }
  .exercice, .bilan { max-width: 900px; width: 100%; margin: 0 auto; padding: 14px 16px 28px; display: grid; gap: 10px; }
  .gabarit { margin: 0; font-size: 13px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--action); }
  .enonce { margin: 0; font-size: 17px; line-height: 1.5; }
  .corps { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
  @media (min-width: 720px) { .corps { grid-template-columns: 320px minmax(0, 1fr); align-items: start; } }
  .figure { max-width: 320px; }
  .reponse { display: grid; gap: 10px; align-content: start; min-width: 0; }
  .choix { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .choix.deux { grid-template-columns: 1fr 1fr; }
  .un-choix { min-height: 52px; padding: 8px 10px; border: 2px solid var(--trait); border-radius: 12px; background: var(--carte); font: inherit; font-size: 17px; color: var(--encre); }
  .un-choix.retenu { border-color: var(--action); background: #e4edf9; }
  .un-choix.juste { border-color: #0b6e4f; background: #e1f3ea; }
  .un-choix.faux { border-color: #c62828; background: #fbe7ea; }
  .couple { display: flex; align-items: center; gap: 6px; font-size: 20px; }
  .couple input { width: 6em; min-width: 0; min-height: 44px; padding: 0 10px; border: 2px solid var(--trait); border-radius: 10px; font: inherit; font-size: 18px; background: var(--carte); color: var(--encre); }
  .couple input:focus { outline: none; border-color: var(--action); }
  .couple input:only-child { width: 100%; max-width: 16em; }
  .aide { margin: 0; color: var(--encre-douce); font-size: 13px; }
  .verdict { padding: 10px 12px; border-radius: 10px; border-left: 4px solid; display: grid; gap: 4px; }
  .verdict.bon { border-color: #0b6e4f; background: #e1f3ea; }
  .verdict.mauvais { border-color: #c62828; background: #fbe7ea; }
  .verdict .titre { margin: 0; font-weight: 700; }
  .pourquoi { margin: 0; font-size: 15px; line-height: 1.45; }
  .bilan h2 { margin: 6px 0 0; font-size: 40px; }
  .mot { margin: 0; color: var(--encre-douce); }
  .par-gabarit { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  .par-gabarit li { display: flex; justify-content: space-between; gap: 10px; padding: 8px 12px; background: var(--carte); border: 1px solid var(--trait); border-radius: 8px; }
  .par-gabarit li.rate { border-left: 4px solid #c62828; }
  .secondaire { min-height: 44px; border: 2px solid var(--action); border-radius: 22px; background: transparent; color: var(--action); font: inherit; font-weight: 600; }
</style>
