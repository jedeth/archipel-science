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
    saisie  : deux cases pour un couple (x ; y), une case pour un nombre, écrites avec le clavier
              mathématique (../clavier/SaisieMath.svelte, tranche E2 bis du 10 décembre 2026) :
              une vraie fraction, une vraie racine, un pavé de touches dessous ; deux boutons
              pour oui ou non.
  CORRIGER
    Pour un couple ou un nombre, on demande à Giac l'écart entre la réponse et l'attendu
    (evalf((a)-(b))) ; nul, c'est juste. Sinon on cherche l'écart avec chaque erreur connue :
    si l'un est nul, l'erreur est nommée (jugerDesChamps, dans gabarits.js). Un QCM et un
    oui/non se jugent sans Giac. Depuis la tranche E2 ter (11 décembre 2026, décidée par
    Jérôme), une réponse écrite avec une virgule n'est juste que si elle vaut l'attendu
    exactement (1,25 pour 5/4, pas 4,24 pour √18) ; et une réponse tapée qu'on ne peut pas
    compter (une case vide, une lettre, une écriture illisible, une valeur approchée, une panne
    de Giac) ne compte pas : la phrase s'affiche sous les cases et la question reste ouverte,
    comme dans « Ma séance ». Avant, elle coûtait le point.
  PASSER
    Si Giac est en panne (réseau coupé, Giac pas chargé), une réponse tapée ne peut pas être
    corrigée. Après une panne, le bouton « Passer cette question » permet d'aller plus loin :
    la question passée ne compte pas, ni juste ni fausse ; le bilan dit combien ont été passées
    (tranche E2 ter, 11 décembre 2026, demandé par Jérôme). Sans lui, la série restait bloquée.
  RETENIR
    Le bilan de chaque série va dans le stockage local (CLE), en attendant la page du chapitre
    (étape 4) et le journal. Une série où rien n'a pu être corrigé ne va pas dans le journal.
-->
<script>
  import { demanderAGiac } from "../lib/giac.js";
  import { journal } from "../lib/journal.svelte.js";
  import Formule from "../composants/Formule.svelte";
  import MiniRepere from "./MiniRepere.svelte";
  import SaisieMath from "../clavier/SaisieMath.svelte";
  import { fabriquerUneSerie, bilanDUneSerie, jugerLeChoix, jugerOuiNon, jugerDesChamps, messageAReprendre, messageDe, latexDe, rappelDeCaseVide } from "./gabarits.js";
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
  // La phrase d'une réponse tapée à reprendre (« Une case est restée vide. »), sous les cases ;
  // null quand il n'y a rien à dire. Elle s'efface à la question suivante, ou quand une réponse
  // est comptée.
  let avertissement = $state(null);
  // Vrai quand Giac a été en panne sur la question en cours : le bouton « Passer cette
  // question » apparaît alors, et reste jusqu'à la question suivante.
  let panneVue = $state(false);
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
  function preparer() { verdict = null; avertissement = null; panneVue = false; choixFait = null; saisieX = ""; saisieY = ""; saisieN = ""; ouiNonFait = null; }
  commencer();

  // L'énoncé : du texte avec des bouts de LaTeX entre « $ ».
  function morceaux(enonce) {
    return enonce.split("$").map((m, i) => ({ latex: i % 2 === 1, texte: m })).filter((m) => m.texte !== "");
  }

  /*
    Une réponse tapée est-elle celle qu'on attend ? Sinon, est-ce une erreur connue ?
    La correction est dans gabarits.js (jugerDesChamps), partagée avec « Ma séance » depuis le
    10 décembre 2026.
    Renvoie : { aReprendre, panne } quand la réponse ne se compte pas (une case vide, une lettre,
              une écriture illisible, une valeur approchée, une panne de Giac : la phrase vient
              de messageAReprendre, tranche E2 ter du 11 décembre 2026) ; « panne » est vrai
              quand c'est Giac qui n'a pas répondu. Sinon { juste, erreur }, l'erreur nommée
              quand elle est connue.
  */
  async function jugerLaSaisie() {
    const jugement = await jugerDesChamps(item, { x: saisieX, y: saisieY, n: saisieN }, demanderAGiac);
    const aReprendre = messageAReprendre(jugement);
    if (aReprendre !== null) return { aReprendre, panne: jugement.verdict === "panne" };
    return { juste: jugement.verdict === "juste", erreur: jugement.verdict === "faux" ? jugement.erreur : null };
  }

  let peutValider = $derived.by(() => {
    if (!item || verdict !== null) return false;
    if (item.mode === "qcm") return choixFait !== null;
    if (item.attendu.sorte === "ouinon") return ouiNonFait !== null;
    if (item.attendu.sorte === "couple") return saisieX.trim() !== "" && saisieY.trim() !== "";
    return saisieN.trim() !== "";
  });

  async function valider() {
    // « occupe » : Giac corrige encore. Sans cette garde, Entrée dans une case pendant la
    // correction relancerait la correction, et la réponse compterait deux fois.
    if (!peutValider || occupe) return;
    occupe = true;
    // La phrase d'avant s'efface pendant la correction, puis revient si la réponse est encore à
    // reprendre : l'élève voit que Valider a bien relu sa réponse, et un lecteur d'écran la lit
    // de nouveau (role="alert"). Sans cela, la même phrase deux fois de suite ne se voyait pas
    // (relecture d'E2 ter, 11 décembre 2026).
    avertissement = null;
    let j;
    if (item.mode === "qcm") j = jugerLeChoix(item, choixFait);
    else if (item.attendu.sorte === "ouinon") j = jugerOuiNon(item, ouiNonFait);
    else j = await jugerLaSaisie();
    // Une réponse à reprendre ne compte pas : la phrase, aucun résultat, la question reste ouverte.
    // (« occupe » retombe d'abord : sans cela, Valider resterait grisé pour toujours.)
    if (j.aReprendre) {
      avertissement = j.aReprendre;
      if (j.panne) panneVue = true;
      occupe = false;
      return;
    }
    avertissement = null;
    verdict = { ...j, message: j.erreur ? messageDe(item, j.erreur) : null };
    resultats = [...resultats, { gabarit: item.gabarit, nom: item.nom, juste: j.juste, erreur: j.erreur }];
    occupe = false;
  }
  /*
    PASSER LA QUESTION EN COURS, après une panne de Giac (voir PASSER, en tête du fichier).
    Elle entre dans les résultats marquée « passee » : bilanDUneSerie la compte à part, ni juste
    ni fausse. Puis la question suivante, ou le bilan. La garde refuse un double appui, et un
    appui pendant que Giac corrige encore.
  */
  function passer() {
    if (occupe || verdict !== null || !item) return;
    resultats = [...resultats, { gabarit: item.gabarit, nom: item.nom, passee: true }];
    suivant();
  }
  function suivant() {
    if (rang + 1 >= serie.length) { terminer(); return; }
    rang += 1; preparer();
  }
  function terminer() {
    fini = true;
    // Une série où tout a été passé n'a rien corrigé : le journal n'en garde pas un « 0/0 »,
    // que la page du chapitre afficherait parmi les dernières séries.
    if (bilan.total > 0) journal.noterUneSerie(DOMAINE.cle, bilan.justes, bilan.total);
    try {
      const anciens = JSON.parse(localStorage.getItem(CLE) ?? "[]");
      anciens.push({ quand: new Date().toISOString(), domaine: DOMAINE.cle, graine, justes: bilan.justes, total: bilan.total, passees: bilan.passees, parGabarit: bilan.parGabarit });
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
      {#if bilan.total > 0}
        <h2>{bilan.justes} sur {bilan.total}</h2>
        <p class="mot">{bilan.justes === bilan.total ? "Sans faute." : bilan.justes >= 7 ? "Bien. Les erreurs sont nommées ci-dessous : c'est là qu'on gagne." : "Une série de plus, et ça rentre."}</p>
      {:else}
        <p class="mot">Giac ne répondait pas : aucune réponse n'a pu être corrigée. Réessaie dans un moment.</p>
      {/if}
      {#if bilan.passees > 0}
        <!-- Les questions passées pendant une panne de Giac : elles ne comptent pas. -->
        <p class="mot">{bilan.passees === 1 ? "Une question passée : Giac ne répondait pas, elle ne compte pas." : `${bilan.passees} questions passées : Giac ne répondait pas, elles ne comptent pas.`}</p>
      {/if}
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
          {:else}
            <!-- Un couple ou un nombre : les cases du clavier mathématique et leur pavé, dont
                 Valider. {#key item} : un exercice neuf a des cases neuves. -->
            {#key item}
              <SaisieMath sorte={item.attendu.sorte} bind:x={saisieX} bind:y={saisieY} bind:n={saisieN}
                lectureSeule={verdict !== null} {peutValider} {occupe} onvalider={valider} {avertissement} rappel={verdict === null ? rappelDeCaseVide(item.attendu.sorte, saisieX, saisieY) : null} raccourciCalculatrice />
            {/key}
          {/if}

          {#if verdict === null}
            <!-- Le QCM et le oui/non gardent leur bouton Valider ; les cases ont le leur, dans le pavé. -->
            {#if item.mode === "qcm" || item.attendu.sorte === "ouinon"}
              <button type="button" class="bouton-principal" onclick={valider} disabled={!peutValider || occupe}>{occupe ? "Giac vérifie…" : "Valider"}</button>
            {/if}
            {#if panneVue}
              <!-- Seulement après une panne de Giac : la question ne compte pas (passer). -->
              <button type="button" class="secondaire" onclick={passer} disabled={occupe}>Passer cette question</button>
            {/if}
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
  /* Deux colonnes (la figure, la réponse) quand l'EXERCICE a la place, pas la fenêtre : sur un
     ordinateur, le jeu tient dans une colonne de la largeur d'un téléphone (app.css), où la
     réponse n'aurait que 160 px et le pavé s'écraserait (constat du banc du clavier, 10/12). */
  .exercice { container-type: inline-size; }
  @container (min-width: 720px) { .corps { grid-template-columns: 320px minmax(0, 1fr); align-items: start; } }
  .figure { max-width: 320px; }
  .reponse { display: grid; gap: 10px; align-content: start; min-width: 0; }
  .choix { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .choix.deux { grid-template-columns: 1fr 1fr; }
  .un-choix { min-height: 52px; padding: 8px 10px; border: 2px solid var(--trait); border-radius: 12px; background: var(--carte); font: inherit; font-size: 17px; color: var(--encre); }
  .un-choix.retenu { border-color: var(--action); background: #e4edf9; }
  .un-choix.juste { border-color: #0b6e4f; background: #e1f3ea; }
  .un-choix.faux { border-color: #c62828; background: #fbe7ea; }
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
