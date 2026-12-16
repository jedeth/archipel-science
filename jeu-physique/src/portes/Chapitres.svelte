<!--
  LES CHAPITRES, ET LA PAGE D'UN CHAPITRE
  =======================================
  Derrière les portes « S'entraîner » et « Réviser » (14 décembre 2026). La liste des chapitres
  des parcours (la seconde et la 4e, en maths et en physique-chimie ; ceux de la classe de
  l'enfant d'abord, quand l'appli la donne), puis la page d'un chapitre
  en trois zones : comprendre (ses étapes, sur la carte), s'entraîner (l'Olympiade, le repère),
  réviser (le cours tiré des cartes, les séries jouées). Les données sont dans chapitres.js.
  Depuis le 16 décembre 2026, la porte « Réviser » s'ouvre sur « Tes cartes du jour » : les
  cartes gagnées qui reviennent poser leur question (src/revision/, REVISION.md).
  Depuis le 14 décembre 2026, un chapitre qui a un film porte le bouton « Le conférencier » sous
  son intitulé (prototype : src/conferencier/). « filmAuDepart » l'ouvre dès l'arrivée.

      <Chapitres bind:chapitre auRevenir={…} auVoirLaCarte={(ile, etape) => …} auOuvrir={(ecran) => …} porte="entrainer" filmAuDepart={false} classe="4e" />
-->
<script>
  import { journal } from "../lib/journal.svelte.js";
  import { parcoursPourLaClasse, trouverChapitre, seriesJouees, DOMAINE_DE_L_ECRAN } from "./chapitres.js";
  import Conferencier from "../conferencier/Conferencier.svelte";
  import { filmDuChapitre, dureeDuFilm } from "../conferencier/film.js";
  import Revision from "../revision/Revision.svelte";
  import { cartesDuJour } from "../revision/boite.js";
  import { cartesGagnees } from "../ocean/ocean.js";

  let {
    chapitre = $bindable(null),   // la clé du chapitre ouvert (« seconde-maths/les-vecteurs »), ou null : la liste
    porte = "entrainer",          // la porte par laquelle on est venu : « entrainer » ou « reviser » (l'ordre des zones)
    auRevenir, auVoirLaCarte, auOuvrir,
    filmAuDepart = false,         // true : le film du chapitre s'ouvre dès l'arrivée (« #film-… »)
    classe = null,                // la classe de l'enfant, telle que l'appli la donne (« 4e », « 2nde ») : ses parcours d'abord
  } = $props();

  // Le film du chapitre ouvert, s'il en a un, et s'il est à l'écran.
  let film = $derived(chapitre === null ? null : filmDuChapitre(chapitre));
  let enFilm = $state(false);
  $effect.pre(() => { if (filmAuDepart) enFilm = true; });
  function quitterLeFilm() {
    enFilm = false;
    window.scrollTo(0, 0);
  }

  // LA RÉVISION (16 décembre 2026, REVISION.md) : en tête de la porte « Réviser », les cartes
  // gagnées qui reviennent poser leur question aujourd'hui. Le compte se recalcule quand le
  // journal change (une carte revue n'est plus due) ; l'heure est lue à ce moment-là.
  // Une révision n'est jamais imposée : c'est un bloc de plus, le reste de la porte est tel quel.
  let aRevoir = $derived(porte === "reviser" ? cartesDuJour(journal.faits, cartesGagnees(journal.etapes), new Date()) : []);
  let enRevision = $state(false);

  let ouvert = $derived(chapitre === null ? null : trouverChapitre(chapitre));
  let series = $derived(seriesJouees(journal.faits));
  // Les séries jouées sur les domaines du chapitre ouvert, et par écran d'entraînement.
  let seriesDuChapitre = $derived(ouvert === null ? [] : series.filter((s) => ouvert.entrainements.some((e) => DOMAINE_DE_L_ECRAN[e.ecran] === s.domaine)));
  function seriesDe(ecran) { return series.filter((s) => s.domaine === DOMAINE_DE_L_ECRAN[ecran]); }
  const ordre = $derived(porte === "reviser" ? ["reviser", "comprendre", "entrainer"] : ["comprendre", "entrainer", "reviser"]);

  function quand(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) + " à " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }
</script>

{#if enRevision}
  <Revision {auRevenir} />
{:else}
<div class="chapitres">
  <header class="barre">
    <button type="button" class="petit-bouton" onclick={() => (chapitre === null ? auRevenir() : ((chapitre = null), (enFilm = false)))}>{chapitre === null ? "← Accueil" : "← Les chapitres"}</button>
    <h1>{ouvert ? ouvert.titre : porte === "reviser" ? "Réviser" : "S'entraîner"}</h1>
  </header>

  {#if ouvert === null}
    <div class="liste">
      {#if porte === "reviser"}
        <section class="zone du-jour">
          <h2>Tes cartes du jour{aRevoir.length > 0 ? " : " + aRevoir.length : ""}</h2>
          {#if aRevoir.length === 0}
            <p class="sous">Rien à revoir aujourd'hui. Reviens demain.</p>
          {:else}
            <button type="button" class="bouton-principal" onclick={() => { enRevision = true; window.scrollTo(0, 0); }}>Revoir</button>
          {/if}
        </section>
      {/if}
      {#each parcoursPourLaClasse(classe) as p (p.cle)}
        <section>
          <h2>{p.nom}</h2>
          <ol>
            {#each p.chapitres as c (c.cle)}
              <li>
                <button type="button" class="ligne" onclick={() => (chapitre = c.cle)}>
                  <span class="titre">{c.titre}</span>
                  <!-- Le compte des étapes et des cartes ne se montre que dans « S'entraîner »,
                       où il dit ce qu'on peut jouer. Dans « Réviser », le testeur-élève ne
                       savait pas le lire (16/12/2026) : le titre du chapitre suffit. -->
                  {#if porte !== "reviser"}<span class="etat">{c.jouables === 0 ? "Aucune étape ne se joue encore" : c.jouables + (c.jouables > 1 ? " étapes se jouent" : " étape se joue")} sur {c.etapes.length}{c.cours.length > 0 ? ` · ${c.cours.length} ${c.cours.length > 1 ? "cartes" : "carte"}` : ""}{c.entrainements.length > 0 ? " · des exercices" : ""}</span>{/if}
                </button>
              </li>
            {/each}
          </ol>
        </section>
      {/each}
    </div>
  {:else}
    <div class="page">
      <p class="programme">{ouvert.programme}</p>
      {#if film}
        <button type="button" class="conferencier" onclick={() => (enFilm = true)}>
          <span class="lecture" aria-hidden="true">▶</span>
          <span class="mots"><span class="titre">Le conférencier</span><span class="sous">L'histoire du chapitre, d'île en île · {film.plans.length} plans, environ {Math.max(1, Math.round(dureeDuFilm(film) / 60))} min</span></span>
        </button>
      {/if}
      {#each ordre as zone (zone)}
        {#if zone === "comprendre"}
          <section class="zone">
            <h2>Comprendre</h2>
            <p class="sous">Les étapes du chapitre, dans l'ordre où on les lit. Touche une étape : la carte s'ouvre dessus.</p>
            <ol class="etapes">
              {#each ouvert.etapes as e, i (e.nom)}
                <li>
                  <button type="button" class="etape" class:construction={!e.construite} onclick={() => auVoirLaCarte(e.ile, e.nom)}>
                    <span class="numero">{i + 1}</span>
                    <span class="mots"><span class="titre">{e.titre}</span><span class="ile">{e.ileNom}{e.construite ? "" : " · en construction"}</span></span>
                  </button>
                </li>
              {/each}
            </ol>
          </section>
        {:else if zone === "entrainer"}
          <section class="zone">
            <h2>S'entraîner</h2>
            {#if ouvert.entrainements.length === 0}
              <p class="sous">Pas encore d'exercices pour ce chapitre : ils viennent chapitre par chapitre.</p>
            {:else}
              {#each ouvert.entrainements as ent (ent.ecran)}
                <button type="button" class="bouton-principal" onclick={() => auOuvrir(ent.ecran)}>{ent.nom}</button>
                {#if seriesDe(ent.ecran).length > 0}
                  <p class="sous">Dernières séries : {seriesDe(ent.ecran).slice(0, 5).map((s) => s.justes + "/" + s.total).join(", ")}{seriesDe(ent.ecran).length > 5 ? "…" : ""}.</p>
                {/if}
              {/each}
            {/if}
            {#if ouvert.avecLeRepere}
              <button type="button" class="secondaire" onclick={() => auOuvrir("repere")}>Ouvrir le repère</button>
            {/if}
          </section>
        {:else}
          <section class="zone">
            <h2>Réviser</h2>
            {#if ouvert.cours.length === 0}
              <p class="sous">Les cartes de ce chapitre ne sont pas encore écrites : le cours viendra avec elles.</p>
            {:else}
              <p class="sous">Le cours du chapitre, c'est la règle de chacune de ses cartes, dans l'ordre.</p>
              <ol class="cours">
                {#each ouvert.cours as c (c.nom)}
                  <li>
                    <h3>{c.titre}</h3>
                    <p class="regle">{c.regle}</p>
                    {#if c.pastille}<p class="pastille">{c.pastille}</p>{/if}
                    {#if c.pont}<p class="pont">{c.pont}</p>{/if}
                  </li>
                {/each}
              </ol>
            {/if}
            {#if ouvert.histoire}
              <p class="histoire"><b>Petite histoire.</b> {ouvert.histoire}</p>
            {/if}
            {#if seriesDuChapitre.length > 0}
              <h3 class="sous-titre">Les séries jouées</h3>
              <ul class="series">
                {#each seriesDuChapitre.slice(0, 8) as s (s.quand)}<li><span>{quand(s.quand)}</span><span>{s.justes} / {s.total}</span></li>{/each}
              </ul>
            {/if}
          </section>
        {/if}
      {/each}
    </div>
  {/if}
</div>
{/if}

{#if enFilm && film}
  {#key film.cle}
    <Conferencier {film} auFermer={quitterLeFilm} auSuivant={(cle) => (chapitre = cle)} />
  {/key}
{/if}

<style>
  .chapitres { min-height: 100vh; display: flex; flex-direction: column; background: var(--fond); }
  .barre { display: flex; align-items: center; gap: 10px; padding: calc(10px + env(safe-area-inset-top)) 16px 10px 16px; background: var(--carte); border-bottom: 1px solid var(--trait); }
  .barre h1 { flex: 1; margin: 0; font-size: 19px; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .petit-bouton { display: inline-flex; align-items: center; min-height: 44px; padding: 0 14px; border: 2px solid var(--action); border-radius: 22px; background: transparent; color: var(--action); font: inherit; font-size: 15px; font-weight: 600; white-space: nowrap; }
  .liste, .page { max-width: 820px; width: 100%; margin: 0 auto; padding: 14px 16px 32px; display: grid; gap: 18px; }
  .liste h2, .zone h2 { margin: 0 0 8px; font-size: 18px; }
  ol, ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  .ligne { width: 100%; display: grid; gap: 2px; text-align: left; padding: 10px 14px; border: 1px solid var(--trait); border-radius: 12px; background: var(--carte); font: inherit; color: var(--encre); }
  .ligne .titre { font-weight: 700; }
  .ligne .etat, .etape .ile { font-size: 13px; color: var(--encre-douce); }
  .programme { margin: 0; color: var(--encre-douce); font-style: italic; }
  .zone { display: grid; gap: 8px; padding: 12px 14px; background: var(--carte); border: 1px solid var(--trait); border-radius: 14px; }
  .sous { margin: 0; color: var(--encre-douce); font-size: 14px; }
  .etape { width: 100%; display: flex; gap: 12px; align-items: center; text-align: left; padding: 8px 10px; border: 1px solid var(--trait); border-radius: 10px; background: var(--fond); font: inherit; color: var(--encre); }
  .etape.construction { opacity: .7; }
  .etape .numero { flex: none; width: 28px; height: 28px; display: grid; place-items: center; border-radius: 14px; background: var(--action); color: #fff; font-weight: 700; font-size: 14px; }
  .etape .mots { display: grid; gap: 1px; min-width: 0; }
  .etape .titre { font-weight: 600; }
  .secondaire { min-height: 44px; border: 2px solid var(--action); border-radius: 22px; background: transparent; color: var(--action); font: inherit; font-weight: 600; }
  .cours li { display: grid; gap: 4px; padding: 10px 12px; border-left: 4px solid var(--action); background: var(--fond); border-radius: 0 10px 10px 0; }
  .cours h3 { margin: 0; font-size: 15px; }
  .regle { margin: 0; line-height: 1.5; }
  .pastille, .pont { margin: 0; font-size: 13px; color: var(--encre-douce); line-height: 1.4; }
  .pont { border-top: 1px dashed var(--trait); padding-top: 4px; }
  .histoire { margin: 0; font-size: 14px; line-height: 1.5; padding: 10px 12px; background: #f6efe0; border-radius: 10px; }
  .sous-titre { margin: 6px 0 0; font-size: 15px; }
  .conferencier { display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; padding: 10px 14px; border: none; border-radius: 14px; background: linear-gradient(120deg, #2a3557, #141a2c); color: #f4efe3; font: inherit; }
  .conferencier .lecture { flex: none; width: 40px; height: 40px; display: grid; place-items: center; border-radius: 20px; background: #f2b705; color: #141210; font-size: 16px; }
  .conferencier .mots { display: grid; gap: 1px; }
  .conferencier .titre { font-weight: 700; font-size: 16px; }
  .conferencier .sous { font-size: 13px; color: inherit; opacity: 0.8; }
  .series li { display: flex; justify-content: space-between; gap: 10px; padding: 6px 10px; background: var(--fond); border-radius: 8px; font-size: 14px; }
</style>
