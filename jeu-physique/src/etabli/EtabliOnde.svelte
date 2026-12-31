<!--
  L'ÉTABLI « DE L'OSCILLATEUR À L'ONDE »
  ======================================
  Des masses reliées par des ressorts, de une à quarante : on pince, on lance une bosse ou un
  mode, ou on branche un vibreur, un amortissement, un rappel. La chaîne est comparée à la corde
  continue, dessinée en pointillé quand elles se séparent.

      <EtabliOnde />

  Portage de la page prototype de claude.ai (31/12/2026) : mêmes parties, dans le même ordre,
  mêmes textes, mêmes réglages. CETTE VUE NE CALCULE RIEN : elle garde les réglages et la
  simulation (une boîte qu'elle n'ouvre pas), demande à la lecture (lecture-onde.js) de la faire
  avancer et de la lire, et pose ce qu'elle reçoit dans les pièces du gabarit.
-->
<script>
  import { onDestroy } from "svelte";
  import Formule from "../composants/Formule.svelte";
  import Carte from "./Carte.svelte";
  import Questions from "./Questions.svelte";
  import Choix from "./Choix.svelte";
  import Curseur from "./Curseur.svelte";
  import Toile from "./Toile.svelte";
  import Legende from "./Legende.svelte";
  import Jauge from "./Jauge.svelte";
  import Mesures from "./Mesures.svelte";
  import Preuves from "./Preuves.svelte";
  import Marches from "./Marches.svelte";
  import Demontre from "./Demontre.svelte";
  import { ONDE, QUESTIONS, NOMBRES, GESTES, AMORTIS, RAPPELS, FREQUENCE, MODE_MAX, DEPART, DIT, LIBELLES } from "./contenu-onde.js";
  import { voirLaScene } from "./voir.js";
  import { preparerLOnde, avancerLOnde, sauterLOnde, lireLOnde, preuvesDeLOnde, horlogeDeLOnde, dessinDeLOnde, RALENTI, PAS_CALME } from "./lecture-onde.js";
  import { dessinerLaChaine, dessinerLaResonance, dessinerLaTrace } from "./dessin-onde.js";
  import { calme } from "./calme.js";

  // ---- L'état ----
  let reglages = $state.raw({ ...DEPART });
  let question = $state(-1);
  let sim = null;                      // la simulation : la lecture la fabrique et la fait avancer
  let lu = $state.raw(null);           // ce que l'écran écrit pour ce réglage
  let dessin = $state.raw(null);       // ce que les deux toiles dessinent, à l'instant montré
  let preuves = $state.raw([]);
  let horloge = $state("");
  let bouton = $state("");             // le mot du bouton qui lance
  let joue = false, derniereImage = 0, film = null;

  function montrer() { dessin = dessinDeLOnde(sim); horloge = horlogeDeLOnde(sim); }
  function prouver() { preuves = preuvesDeLOnde(sim); }
  function arreter() { joue = false; if (film !== null) cancelAnimationFrame(film); film = null; }

  // Tout repart de zéro : après un réglage, et quand on touche « Au départ ».
  function rafraichir() {
    arreter();
    sim = preparerLOnde(reglages);
    lu = lireLOnde(sim, reglages);
    bouton = calme() ? LIBELLES.calme : sim.vibreur ? LIBELLES.marche : LIBELLES.lacher;
    prouver(); montrer();
  }
  function regler(changement) { reglages = { ...reglages, ...changement }; rafraichir(); }
  function choisirLaQuestion(i) { question = i; regler(QUESTIONS[i].regle); }

  function avancer(duree) { avancerLOnde(sim, duree); if (sim.alerte) { joue = false; bouton = LIBELLES.arrete; } }

  function image(maintenant) {
    film = null;
    if (!joue) { montrer(); prouver(); return; }
    const ecoule = Math.min(0.05, (maintenant - derniereImage) / 1000); derniereImage = maintenant;
    avancer(ecoule / RALENTI.valeur); montrer();
    if (Math.floor(maintenant / 500) !== Math.floor((maintenant - ecoule * 1000) / 500)) prouver();   // deux fois par seconde
    film = requestAnimationFrame(image);
  }
  // Le bouton qui lance : lâcher, mettre en pause, reprendre.
  function basculer() {
    if (sim.alerte) return;
    if (calme()) { avancer(PAS_CALME.valeur); montrer(); prouver(); return; }   // sans animation : un petit pas du modèle à chaque appui
    joue = !joue; bouton = joue ? LIBELLES.pause : LIBELLES.reprendre;
    if (joue) { derniereImage = performance.now(); film = requestAnimationFrame(image); } else prouver();
  }
  function sauter() { if (sim.alerte) return; sauterLOnde(sim); if (sim.alerte) { joue = false; bouton = LIBELLES.arrete; } montrer(); prouver(); }

  const arrondi = (f) => Math.round(Math.max(FREQUENCE.min, Math.min(FREQUENCE.max, f)) * 10) / 10;
  const mode = () => Math.min(reglages.p, reglages.N);

  rafraichir();
  onDestroy(arreter);

  const peindreLaScene = (g, L, H, C, police) => dessinerLaChaine(g, L, H, C, police, dessin.scene, LIBELLES);
  const peindreLaCourbe = (g, L, H, C, police) => dessin.resonance ? dessinerLaResonance(g, L, H, C, police, dessin.resonance) : dessinerLaTrace(g, L, H, C, police, dessin.trace, LIBELLES);
</script>

<Carte titre={LIBELLES.questions}>
  <Questions questions={QUESTIONS} choisie={question} auChoisir={choisirLaQuestion} />
</Carte>

<Carte titre={LIBELLES.scene}>
  <Toile nom={LIBELLES.toile} hauteur={220} peindre={peindreLaScene} />
  <Legende lignes={lu.fantomeMontre ? [["", LIBELLES.legende], ["f", lu.legendeFantome]] : [["", LIBELLES.legende]]} />
  <p class="petit">{horloge}</p>
  <p class="petit suite">{lu.titreTrace}</p>
  <Toile nom={LIBELLES.trace} hauteur={120} peindre={peindreLaCourbe} />
  <p class="suite">{lu.recit}</p>

  <Choix nom={LIBELLES.masses} options={NOMBRES.map((n) => [n, String(n), n + (n > 1 ? LIBELLES.desMasses : LIBELLES.uneMasse)])} valeur={reglages.N} colonnes={6} auChoisir={(N) => regler({ N })} />
  <Choix nom={LIBELLES.geste} options={GESTES} valeur={reglages.geste} colonnes={2} auChoisir={(geste) => regler({ geste })} />
  {#if reglages.geste === "mode"}
    <div class="mode">
      <button type="button" class="choix" aria-label={LIBELLES.modeMoins} disabled={!lu.modeMoins} onclick={() => regler({ p: Math.max(1, mode() - 1) })}>−</button>
      <span aria-live="polite">{lu.modeDit}</span>
      <button type="button" class="choix" aria-label={LIBELLES.modePlus} disabled={!lu.modePlus} onclick={() => regler({ p: Math.min(Math.min(reglages.N, MODE_MAX), mode() + 1) })}>+</button>
    </div>
  {/if}
  {#if reglages.geste === "vibreur"}
    <Curseur nom={LIBELLES.frequence} dite={lu.frequenceDite} min={FREQUENCE.min} max={FREQUENCE.max} pas={FREQUENCE.pas} valeur={reglages.f} gras={false}
             moins={LIBELLES.frequenceMoins} plus={LIBELLES.frequencePlus} auRegler={(f) => regler({ f: arrondi(f) })} />
  {/if}
  <Choix nom={LIBELLES.amorti} options={AMORTIS} valeur={reglages.amorti} auChoisir={(amorti) => regler({ amorti })} />
  <Choix nom={LIBELLES.rappel} options={RAPPELS} valeur={reglages.rappel} auChoisir={(rappel) => regler({ rappel })} />
  <div class="lancer c2">
    <button type="button" class="bouton-principal" onclick={(e) => { if (!joue) voirLaScene(e.currentTarget); basculer(); }}>{bouton}</button>
    <button type="button" class="bouton-secondaire" onclick={rafraichir}>{LIBELLES.depart}</button>
    {#if reglages.geste === "vibreur"}<button type="button" class="bouton-secondaire large" onclick={(e) => { voirLaScene(e.currentTarget); sauter(); }}>{LIBELLES.sauter}</button>{/if}
  </div>
</Carte>

<Carte titre={LIBELLES.echelle}>
  <p class="petit">{DIT.echelle}</p>
  <Marches marches={lu.echelle} />
  <p class="gras ajouts">{DIT.ajouts}</p>
  <Marches marches={lu.ajouts} />
</Carte>

<Carte titre={LIBELLES.loi}>
  <p>{lu.fiche}</p>
  <div class="formule-encadree"><Formule latex={lu.loi.tex} bloc /></div>
  <p class="petit suite">{DIT.demontre}</p>
  <Demontre liste={lu.loi.demontre} />
</Carte>

<Carte titre={LIBELLES.domaine}>
  <Jauge jauge={lu.jauge} />
  <p class="petit">{DIT.seuil}</p>
  <Mesures mesures={lu.mesures} />
</Carte>

<Carte titre={LIBELLES.preuves}>
  <Preuves {preuves} />
</Carte>

<Carte titre={LIBELLES.fissure}>
  <p>{lu.casse}</p>
  <p class="petit">{ONDE.histoire}</p>
</Carte>

<Carte titre={LIBELLES.faux}>
  {#each ONDE.faux as phrase}<p class="petit">{phrase}</p>{/each}
  <p class="petit">{ONDE.sources}</p>
</Carte>

<style>
  .suite { margin-top: 10px; }
  .ajouts { margin-top: 14px; }
  .mode { display: grid; grid-template-columns: 44px 1fr 44px; gap: 8px; align-items: center; margin-top: 8px; text-align: center; }
  .mode button { padding: 0; font-size: 1.3rem; font-weight: 600; }
</style>
