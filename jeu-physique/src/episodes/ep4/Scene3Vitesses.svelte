<!--
  ÉPISODE 4 — SCÈNE 3, « LE CERCLE DES VITESSES » (niveau « prouver », facultatif)
  ===============================================================================
  CADRAGE.md : « la flèche vitesse, redessinée depuis un point fixe, fait un tour en T sur
  un cercle de rayon v. Comme v = 2πA/T, l'accélération vaut 2πv/T = (2π/T)² A. »
  Point fragile du cadrage : cette scène est abstraite. L'appui choisi par le scénario :
  « le même calcul, sur un autre cercle » (la question 2 de l'échauffement).

  QUATRE PHASES :
    1. « recopier »  : la flèche vitesse est recopiée depuis un point fixe ; ses pointes
                       tracent un second cercle, de rayon v, parcouru en un tour pendant T ;
    2. « formule »   : le joueur choisit l'écriture de l'accélération ; Giac juge par les
                       unités (2πvT n'est pas une accélération : refus, qui enseigne) ;
    3. « remplacer » : v remplacé par 2πA/T (geste de l'épisode 2) ; Giac vérifie ;
    4. « nombres »   : à partir de la période LUE à la scène 1, Giac calcule v, puis
                       l'accélération par le cercle ; et par le ressort, (k/m) A. Le même nombre.
-->
<script>
  import { onDestroy } from "svelte";
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { calculerEnUnite, sontEgales } from "../../lib/giac.js";
  import { creerValeurCalculee, nombreEnLatex, formaterNombre } from "../../lib/valeurs.js";
  import { vitesseDuPlot } from "../../lib/disque.js";
  import {
    CRANS_PAR_TOUR, RAYON, ADMIS_DE_LA_PREUVE, creerAmplitude, creerMasse, creerRaideur, creerPeriode
  } from "./donnees.js";

  // carnet : on y lit les mesures de la scène 1 (la durée de cinq allers-retours).
  let { carnet, auContinuer } = $props();

  // ---- Les formules proposées -------------------------------------------------------
  // giac : l'écriture du calcul avec v = 25,3 cm/s et T = 0,994 s, que Giac doit pouvoir
  // convertir en m/s² si c'est une accélération.
  const FORMULES = [
    { id: "bonne", latex: "a = \\dfrac{2\\pi\\,v}{T}", giac: "2*pi*25.3_(cm/s)/0.994_s", bonne: true,
      commentaire: "Oui : en un temps T, la pointe de la flèche vitesse fait le tour d'un cercle de rayon v, soit 2πv. La vitesse à laquelle la vitesse change, c'est l'accélération." },
    { id: "produit", latex: "a = 2\\pi\\,v\\,T", giac: "2*pi*25.3_(cm/s)*0.994_s",
      commentaire: "Giac refuse d'en faire des m/s² : des centimètres par seconde, multipliés par des secondes, donnent des centimètres. Ce n'est pas une accélération." },
    { id: "sansTour", latex: "a = \\dfrac{v}{T}", giac: "25.3_(cm/s)/0.994_s",
      commentaire: "Les unités passent : ce sont bien des m/s². Mais en un temps T, la pointe ne parcourt pas le rayon v : elle fait tout le tour, 2πv. Il manque le tour." }
  ];

  // ---- L'état -----------------------------------------------------------------
  let phase = $state("recopier");
  let cran = $state(0);              // combien de copies de la flèche vitesse sont tracées
  let anime = $state(false);
  let choisie = $state(null);
  let reponseGiac = $state(null);    // ce que Giac répond pour la formule choisie
  let occupe = $state(false);
  let erreur = $state("");
  let valeurs = $state.raw(null);    // { T, v, aCercle, aRessort }

  let juste = $derived(choisie !== null && choisie.bonne === true);

  // ---- Le dessin du cercle des vitesses ------------------------------------------------
  // À gauche, le disque et sa flèche vitesse ; à droite, un point fixe d'où partent les
  // copies de cette flèche. Rayon du disque : 40 points ; longueur des flèches : 34 points.
  const L = 34;
  function copie(i) {
    const v = vitesseDuPlot(RAYON, 1, i / CRANS_PAR_TOUR);
    const n = Math.hypot(v.x, v.y);
    return { x: (v.x / n) * L, y: (v.y / n) * L };
  }
  let copies = $derived(Array.from({ length: cran + 1 }, (_, i) => copie(i)));
  let plot = $derived({ x: 70 + 40 * Math.sin((2 * Math.PI * cran) / CRANS_PAR_TOUR), y: 75 + 40 * Math.cos((2 * Math.PI * cran) / CRANS_PAR_TOUR) });
  let vActuelle = $derived(copie(cran));

  // Fait tracer les copies une à une, sur un tour. La minuterie est gardée pour pouvoir
  // l'arrêter si le joueur quitte la scène pendant le tour (onDestroy, plus bas).
  let minuterie = null;
  onDestroy(() => { if (minuterie !== null) { clearInterval(minuterie); } });
  function unTour() {
    anime = true;
    cran = 0;
    minuterie = setInterval(() => {
      cran = cran + 1;
      if (cran >= CRANS_PAR_TOUR) { clearInterval(minuterie); anime = false; }
    }, 120);
  }

  // ---- Les actions ------------------------------------------------------------
  async function choisir(formule) {
    choisie = formule;
    reponseGiac = null;
    occupe = true;
    try {
      const r = await calculerEnUnite(formule.giac, "m/s^2");
      reponseGiac = "Giac : " + formaterNombre(r.nombre, 3) + " m/s²";
    } catch (e) {
      // Deux cas : Giac refuse (les unités ne vont pas), ou Giac n'a pas répondu du tout.
      if (String(e.message).startsWith("Giac refuse")) {
        reponseGiac = "Giac refuse : ce ne sont pas des m/s².";
      } else {
        choisie = null;
        erreur = "Giac n'a pas répondu : réessaie.";
      }
    }
    occupe = false;
  }

  // Les gestes proposés pour faire disparaître v (relecture du 20/11 : c'est le joueur qui
  // choisit le geste, comme à la scène 4 ; un autre geste est montré par sa conséquence).
  const GESTES_DE_REMPLACEMENT = [
    { id: "v", texte: "Remplacer v par 2πA / T", bon: true },
    { id: "T", texte: "Remplacer T par 2πA / v",
      consequence: "On ferait disparaître T, alors que c'est lui qui règle le mouvement : on veut garder T et A, et faire partir v." },
    { id: "A", texte: "Remplacer A par v",
      consequence: "A est une longueur, v une vitesse : on ne remplace pas l'un par l'autre. Les unités ne seraient plus les mêmes." }
  ];
  let consequenceDuGeste = $state("");

  async function remplacer(geste) {
    if (!geste.bon) { consequenceDuGeste = geste.consequence; return; }
    consequenceDuGeste = "";
    occupe = true;
    erreur = "";
    try {
      if (await sontEgales("2*pi*(2*pi*A/T)/T", "(2*pi/T)^2*A")) {
        phase = "remplacer";
      } else {
        erreur = "Giac n'a pas pu vérifier ce geste.";
      }
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }

  // Les nombres : tout part de la durée LUE à la scène 1 (cinq allers-retours).
  async function calculer() {
    occupe = true;
    erreur = "";
    try {
      const duree = carnet.mesuresDeLaScene1.allersRetours;
      const rT = await calculerEnUnite(duree.nombre.toFixed(2) + "_s/5", "s");
      const T = creerPeriode(duree, rT.nombre);
      const A = creerAmplitude();
      const rv = await calculerEnUnite("2*pi*4_cm/(" + T.nombre + "_s)", "cm/s");
      const v = creerValeurCalculee({
        symbole: "v", nom: "vitesse du plot", nombre: rv.nombre, unite: "cm/s", decimales: 2,
        detail: "Un tour, 2πA, parcouru en un temps T. Calculé par Giac.",
        operation: "v = \\dfrac{2\\pi A}{T} = \\dfrac{2\\pi \\times " + nombreEnLatex(A) + "}{" + nombreEnLatex(T) + "}",
        parents: [A, T]
      });
      const ra = await calculerEnUnite("(2*pi/(" + T.nombre + "_s))^2*4_cm", "m/s^2");
      const aCercle = creerValeurCalculee({
        symbole: "a", nom: "accélération du plot, par le cercle", nombre: ra.nombre, unite: "m/s^2", decimales: 2,
        detail: "La formule que tu viens d'établir, (2π/T)² A. Calculé par Giac.",
        operation: "a = \\left(\\dfrac{2\\pi}{T}\\right)^{2} A = \\left(\\dfrac{2\\pi}{" + nombreEnLatex(T) + "}\\right)^{2} \\times " + nombreEnLatex(A),
        parents: [T, A]
      });
      const k = creerRaideur();
      const m = creerMasse();
      const rr = await calculerEnUnite("4_(N/m)/(100_g)*4_cm", "m/s^2");
      const aRessort = creerValeurCalculee({
        symbole: "a'", nom: "accélération de la masse, par le ressort, aux extrémités", nombre: rr.nombre, unite: "m/s^2", decimales: 2,
        detail: "La force du ressort, k A, divisée par la masse : F = m a, repris de l'épisode 3a. Calculé par Giac.",
        operation: "a' = \\dfrac{k}{m} A = \\dfrac{" + nombreEnLatex(k) + "}{" + nombreEnLatex(m) + "} \\times " + nombreEnLatex(A),
        parents: [k, m, A]
      });
      valeurs = { T, v, aCercle, aRessort };
      phase = "nombres";
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }
</script>

<div class="ecran">
  <p class="niveau">Niveau « prouver » · 1 sur 2</p>
  <div class="ecran-consigne">
    {#if phase === "recopier"}
      On recopie la flèche vitesse du plot à chaque instant, en la faisant toujours partir
      du même point fixe, à côté du disque. Que tracent les pointes des copies ?
    {:else if phase === "formule"}
      À la question 2 de l'échauffement, un point faisait le tour d'un cercle de rayon A en
      un temps T ; sa vitesse était 2πA/T. Ici, c'est la pointe de la flèche vitesse qui
      fait le tour d'un cercle de rayon v en un temps T. Ce qui fait changer la vitesse,
      c'est l'accélération : elle vaut…
    {:else if phase === "remplacer"}
      v a disparu : l'accélération ne s'écrit plus qu'avec la durée T d'un tour et le rayon A.
    {:else}
      Deux chemins pour la même accélération, aux extrémités : par le cercle, et par le
      ressort.
    {/if}
  </div>

  <svg viewBox="0 0 300 150" class="dessin" role="img" aria-label="À gauche, le disque et la flèche vitesse du plot. À droite, les copies de cette flèche, partant d'un même point, dont les pointes tracent un cercle.">
    <circle cx="70" cy="75" r="40" class="disque" />
    <circle cx="70" cy="75" r="2.5" class="axe" />
    <line x1={plot.x} y1={plot.y} x2={plot.x + vActuelle.x} y2={plot.y + vActuelle.y} class="f-vitesse" />
    <circle cx={plot.x} cy={plot.y} r="4" class="plot" />
    <text x="70" y="144" class="legende">le disque</text>

    <circle cx="215" cy="75" r="3" class="point-fixe" />
    {#each copies as c, i (i)}
      <line x1="215" y1="75" x2={215 + c.x} y2={75 + c.y} class="copie" class:derniere={i === copies.length - 1} />
      <circle cx={215 + c.x} cy={75 + c.y} r="2" class="pointe-copie" />
    {/each}
    {#if cran >= CRANS_PAR_TOUR}
      <circle cx="215" cy="75" r={L} class="cercle-vitesses" />
    {/if}
    <text x="215" y="144" class="legende">les copies de la flèche vitesse</text>
  </svg>

  <div class="ecran-panneau">
    {#if phase === "recopier"}
      <button class="bouton-secondaire" disabled={anime} onclick={unTour}>{anime ? "Le plot tourne…" : "Faire un tour"}</button>
      {#if cran >= CRANS_PAR_TOUR}
        <p class="ecran-encadre">
          Les pointes tracent un cercle. Son rayon est la longueur de la flèche vitesse, v,
          qui ne change jamais. Et la pointe en fait le tour pendant que le plot fait le sien :
          en un temps T.
        </p>
        <button class="bouton-principal" onclick={() => { phase = "formule"; }}>Le même calcul, sur ce cercle</button>
      {/if}
    {:else if phase === "formule"}
      <div class="formules">
        {#each FORMULES as f (f.id)}
          <button class="bouton-secondaire carte-formule" class:choisie={choisie !== null && choisie.id === f.id}
                  disabled={occupe || juste} onclick={() => choisir(f)}>
            <Formule latex={f.latex} />
          </button>
        {/each}
      </div>
      {#if choisie !== null && reponseGiac !== null}
        <div class="ecran-encadre" class:detour={!juste} aria-live="polite">
          <p class="giac">{reponseGiac}</p>
          <p>{choisie.commentaire}</p>
        </div>
      {/if}
      {#if juste}
        <p class="question-geste">Tu sais aussi que v = 2πA / T. Comment faire disparaître v, pour n'écrire a qu'avec T et A ?</p>
        {#each GESTES_DE_REMPLACEMENT as g (g.id)}
          <button class="bouton-secondaire geste" disabled={occupe} onclick={() => remplacer(g)}>{g.texte}</button>
        {/each}
        {#if consequenceDuGeste !== ""}
          <p class="ecran-encadre detour" aria-live="polite">{consequenceDuGeste}</p>
        {/if}
      {/if}
    {:else if phase === "remplacer"}
      <Formule latex={"a = \\dfrac{2\\pi}{T} \\times \\dfrac{2\\pi A}{T} = \\left(\\dfrac{2\\pi}{T}\\right)^{2} A"} bloc />
      <p class="ecran-note">Giac a vérifié que les deux écritures sont égales.</p>
      <button class="bouton-principal" disabled={occupe} onclick={calculer}>Calculer avec tes mesures</button>
    {:else}
      <div class="releve">
        <p>Un aller-retour, d'après la scène 1 : <ValeurAffichee valeur={valeurs.T} /></p>
        <p>Vitesse du plot : <ValeurAffichee valeur={valeurs.v} /></p>
        <p>Par le cercle : <ValeurAffichee valeur={valeurs.aCercle} /></p>
        <p>Par le ressort : <ValeurAffichee valeur={valeurs.aRessort} /></p>
      </div>
      <p class="ecran-encadre">
        Deux chemins, le même nombre : {formaterNombre(valeurs.aCercle.nombre, 2)} et
        {formaterNombre(valeurs.aRessort.nombre, 2)} m/s². L'accélération de l'ombre, aux
        extrémités, est bien celle que le ressort donne à la masse.
      </p>
      <Admis phrases={ADMIS_DE_LA_PREUVE} />
      <button class="bouton-principal" onclick={() => auContinuer()}>Vers la preuve</button>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .niveau {
    margin: 4px 2px 6px 2px;
    font-size: 13px;
    font-weight: 700;
    color: var(--calculee);
  }

  .dessin {
    display: block;
    width: 100%;
    max-width: 420px;
    margin: 6px auto 0 auto;
  }

  .disque         { fill: #f2f0ea; stroke: #6b5b4b; stroke-width: 2; }
  .axe            { fill: #6b5b4b; }
  .plot           { fill: var(--repere); }
  .f-vitesse      { stroke: var(--fleche-vitesse); stroke-width: 2.4; }
  .point-fixe     { fill: var(--encre); }
  .copie          { stroke: var(--fleche-vitesse); stroke-width: 1; opacity: 0.35; }
  .copie.derniere { stroke-width: 2.4; opacity: 1; }
  .pointe-copie   { fill: var(--fleche-vitesse); }
  .cercle-vitesses { fill: none; stroke: var(--fleche-somme); stroke-width: 1.4; stroke-dasharray: 4 3; }
  .legende        { font-size: 8px; text-anchor: middle; fill: var(--encre-douce); }

  .formules {
    display: grid;
    grid-template-columns: 1fr;
    gap: 8px;
    width: 100%;
  }

  .carte-formule {
    min-height: 56px;
    border-radius: 12px;
    font-size: 18px;
    color: var(--encre);
  }

  .carte-formule.choisie {
    background: #e8f0fb;
  }

  .question-geste {
    margin: 0;
    font-weight: 700;
  }

  .geste {
    align-self: stretch;
    font-size: 15px;
  }

  .giac {
    margin: 0 0 4px 0;
    font-weight: 700;
  }

  .ecran-encadre p {
    margin: 0 0 4px 0;
  }

  .releve {
    align-self: stretch;
    font-size: 15px;
  }

  .releve p {
    margin: 0 0 4px 0;
  }

  .detour {
    border-left: 5px solid #d97706;
    background: #fff6e5;
  }
</style>
