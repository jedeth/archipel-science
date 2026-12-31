<!--
  L'ÉTABLI « DES ÉLECTRONS À SCHRÖDINGER »
  ========================================
  Trois scènes à onglets. Des électrons tombent un par un derrière deux fentes ; on règle la
  tension devant un cristal de nickel et on relève les maximums ; puis l'onde de matière avance,
  s'étale, traverse une barrière ou reste dans un puits.

      <EtabliElectrons />

  Portage de la page prototype de claude.ai (31/12/2026) : mêmes parties, dans le même ordre,
  mêmes textes, mêmes réglages. CETTE VUE NE CALCULE RIEN : elle garde les réglages des trois
  scènes, les donne à la lecture (lecture-electrons.js), et pose ce qu'elle reçoit dans les
  pièces du gabarit.
-->
<script>
  import { onDestroy } from "svelte";
  import Formule from "../composants/Formule.svelte";
  import Carte from "./Carte.svelte";
  import Choix from "./Choix.svelte";
  import Curseur from "./Curseur.svelte";
  import Toile from "./Toile.svelte";
  import Legende from "./Legende.svelte";
  import Preuves from "./Preuves.svelte";
  import Marches from "./Marches.svelte";
  import Demontre from "./Demontre.svelte";
  import { ELECTRONS, SCENES, TIRS, MODELES, TENSION, ANGLE, DECORS, DEPART, DIT, LIBELLES } from "./contenu-electrons.js";
  import { voirLaScene } from "./voir.js";
  import { hasard, envoyer, lireLaScene1, noterLaLecture, relever, lireLaScene2, preparerLaScene3, avancerLaScene3, estFinie, lireLaScene3, dessinDeLaScene3, PAS_CALME } from "./lecture-electrons.js";
  import { dessinerLesImpacts, dessinerLeMontage, dessinerLesReleves, dessinerLOndeDeMatiere } from "./dessin-electrons.js";
  import { calme } from "./calme.js";

  // ---- L'état des trois scènes ----
  let scene = $state(DEPART.scene);
  // Scène 1 : les impacts, le modèle choisi, et un tirage au sort qu'on peut rejouer.
  let modele = $state(DEPART.modele);
  let impacts = $state.raw([]);
  const alea = hasard();
  // Scène 2 : la tension, l'angle, les lectures déjà faites et les maximums relevés.
  let V = $state(DEPART.V), theta = $state(DEPART.theta);
  let lectures = $state.raw({}), releves = $state.raw([]);
  // Scène 3 : le décor, le choix fait dans chaque décor, et la simulation.
  let decor = $state(DEPART.decor);
  let choix = $state.raw({ ...DEPART.choix });
  let sim = null;
  let lu3 = $state.raw(null), dessin3 = $state.raw(null), bouton = $state("");
  let joue = false, derniereImage = 0, film = null;

  let lu1 = $derived(lireLaScene1(impacts, modele));
  let lu2 = $derived(lireLaScene2({ V, theta, releves, lectures }));
  // Ce que les parties communes (la loi, les preuves, l'échelle, la fissure) affichent : la scène montrée.
  let lu = $derived(scene === 0 ? lu1 : scene === 1 ? lu2 : lu3);

  // ---- Scène 2 : chaque position du détecteur est une lecture de plus ----
  function noter() { lectures = noterLaLecture(lectures, V, theta); }
  function reglerLaTension(v) { V = v; noter(); }
  function reglerLAngle(a) { theta = a; noter(); }

  // ---- Scène 3 : préparer, lancer, mettre en pause ----
  function montrer3() { lu3 = lireLaScene3(sim); dessin3 = dessinDeLaScene3(sim); }
  function arreter() { joue = false; if (film !== null) cancelAnimationFrame(film); film = null; }
  function rafraichir() {
    arreter();
    sim = preparerLaScene3(decor, choix[decor]);
    bouton = calme() ? LIBELLES.calme : LIBELLES.lancer;
    montrer3();
  }
  function image(maintenant) {
    film = null;
    if (!joue || scene !== 2) { joue = false; bouton = estFinie(sim) ? LIBELLES.fini : LIBELLES.reprendre; montrer3(); return; }
    const ecoule = Math.min(0.05, (maintenant - derniereImage) / 1000); derniereImage = maintenant;
    if (!avancerLaScene3(sim, ecoule)) joue = false;      // une seconde d'écran vaut une femtoseconde
    dessin3 = dessinDeLaScene3(sim);
    if (Math.floor(maintenant / 400) !== Math.floor((maintenant - ecoule * 1000) / 400)) lu3 = lireLaScene3(sim);
    film = requestAnimationFrame(image);
  }
  function basculer() {
    if (estFinie(sim)) return;
    if (calme()) { avancerLaScene3(sim, PAS_CALME.valeur); if (estFinie(sim)) bouton = LIBELLES.fini; montrer3(); return; }   // sans animation : un petit pas à chaque appui
    joue = !joue; bouton = joue ? LIBELLES.pause : LIBELLES.reprendre;
    if (joue) { derniereImage = performance.now(); film = requestAnimationFrame(image); }
  }
  function choisirLeDecor(d) { decor = d; rafraichir(); }
  function choisirDansLeDecor(c) { choix = { ...choix, [decor]: c }; rafraichir(); }

  // Changer de scène arrête le film ; en arrivant devant le cristal, le détecteur fait sa première lecture.
  function choisirLaScene(s) { scene = s; joue = false; if (s === 1) noter(); }

  rafraichir();
  onDestroy(arreter);

  const peindre = (g, L, H, C, police) => {
    if (scene === 0) dessinerLesImpacts(g, L, H, C, lu1.dessin);
    else if (scene === 1) dessinerLeMontage(g, L, H, C, police, lu2.dessin.montage, LIBELLES);
    else dessinerLOndeDeMatiere(g, L, H, C, police, dessin3, LIBELLES);
  };
  const peindreLesReleves = (g, L, H, C, police) => dessinerLesReleves(g, L, H, C, police, lu2.dessin.courbe, LIBELLES);
</script>

<nav class="grille c3 scenes" aria-label={LIBELLES.scenes}>
  {#each SCENES as s, i}
    <button type="button" class="choix" aria-pressed={i === scene} onclick={() => choisirLaScene(i)}>{s.onglet}</button>
  {/each}
</nav>
<p class="piste" aria-live="polite">{SCENES[scene].piste}</p>

<Carte titre={SCENES[scene].titre}>
  <Toile nom={LIBELLES.toile} hauteur={250} {peindre} />
  <Legende lignes={lu.legende} />
  <p class="suite" aria-live="polite">{lu.recit}</p>

  {#if scene === 0}
    <div class="reglage">
      <span class="nom">{LIBELLES.envoyer}</span>
      <div class="grille c4">
        {#each TIRS as [n, texte]}<button type="button" class="choix" onclick={() => (impacts = envoyer(impacts, n, alea))}>{texte}</button>{/each}
        <button type="button" class="choix" onclick={() => (impacts = [])}>{LIBELLES.effacer}</button>
      </div>
    </div>
    <Choix nom={LIBELLES.modele} options={MODELES} valeur={modele} auChoisir={(m) => (modele = m)} />
  {:else if scene === 1}
    <div class="deuxieme"><Toile nom={LIBELLES.courbe} hauteur={150} peindre={peindreLesReleves} /></div>
    <p class="petit">{lu2.sousCourbe}</p>
    <Curseur nom={LIBELLES.tension} dite={lu2.tensionDite} min={TENSION.min} max={TENSION.max} pas={TENSION.pas} valeur={V}
             moins={LIBELLES.tensionMoins} plus={LIBELLES.tensionPlus} auRegler={reglerLaTension} />
    <Curseur nom={LIBELLES.angle} dite={lu2.angleDit} min={ANGLE.min} max={ANGLE.max} pas={ANGLE.pas} valeur={theta}
             moins={LIBELLES.angleMoins} plus={LIBELLES.anglePlus} auRegler={reglerLAngle} />
    <div class="lancer c2">
      <button type="button" class="bouton-principal" onclick={() => (releves = relever(releves, V, theta))}>{LIBELLES.relever}</button>
      <button type="button" class="bouton-secondaire" onclick={() => (releves = [])}>{LIBELLES.oublier}</button>
    </div>
    <ul class="releves">{#each lu2.releves as ligne}<li>{ligne}</li>{/each}</ul>
  {:else}
    <Choix nom={LIBELLES.decor} options={DECORS} valeur={decor} auChoisir={choisirLeDecor} />
    <Choix nom={lu3.nomDuChoix} options={lu3.options} valeur={choix[decor]} auChoisir={choisirDansLeDecor} />
    <div class="lancer c2">
      <button type="button" class="bouton-principal" onclick={(e) => { if (!joue) voirLaScene(e.currentTarget); basculer(); }}>{bouton}</button>
      <button type="button" class="bouton-secondaire" onclick={rafraichir}>{LIBELLES.depart}</button>
    </div>
  {/if}
</Carte>

<Carte titre={LIBELLES.loi}>
  <p>{lu.loi.dit}</p>
  <div class="formule-encadree"><Formule latex={lu.loi.tex} bloc /></div>
  <Demontre liste={lu.loi.demontre} />
</Carte>

<Carte titre={LIBELLES.preuves}>
  <Preuves preuves={lu.preuves} />
</Carte>

<Carte titre={LIBELLES.echelle}>
  <p class="petit">{DIT.echelle}</p>
  <Marches marches={lu.echelle} />
</Carte>

<Carte titre={LIBELLES.fissure}>
  <p>{lu.casse}</p>
  <p class="petit">{lu.histoire}</p>
</Carte>

<Carte titre={LIBELLES.faux}>
  {#each ELECTRONS.faux as phrase}<p class="petit">{phrase}</p>{/each}
  <p class="petit">{ELECTRONS.sources}</p>
</Carte>

<style>
  .scenes { margin-top: 14px; }
  .suite { margin-top: 10px; }
  .deuxieme { margin-top: 8px; }
  .releves { margin: 6px 0 0; padding-left: 20px; }
</style>
