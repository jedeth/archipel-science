<!--
  ÉPISODE 3b — SCÈNE 3, « ISOLER m »
  ==================================
  CADRAGE.md, le défi de l'épisode : « la chaise de l'astronaute est sur un ressort de
  raideur connue. Le joueur isole m et calcule. » Cette scène prépare le défi : on isole m
  dans T = 2π √(m/k), une fois pour toutes.

  C'est la scène « isoler k » de l'épisode 1 (ep1/Scene3Isoler.svelte), avec UN GESTE
  NOUVEAU : élever les deux membres au carré, pour faire sortir m de sous la racine.
  Le chemin attendu : diviser par 2π, élever au carré, multiplier par k (trois gestes,
  chacun suivi d'une simplification). Tout geste garde l'égalité vraie : rien n'est
  interdit, la scène constate seulement où en est m.

  « 2π » est UNE seule lettre de l'arbre (voir src/lib/arbre.js) : on le touche d'un doigt.

  LA VÉRIFICATION PAR GIAC (renforcée après la relecture du 19 novembre 2026). Comparer le
  nouveau membre à « l'ancien, divisé par d » ne prouvait presque rien : les deux écritures
  étaient fabriquées de la même façon. Désormais Giac vérifie aussi que la NOUVELLE ÉGALITÉ
  EST VRAIE quand la période obéit à la loi, T = 2π √(m/k) : il remplace T par 2π √(m/k)
  (commande subst) et simplifie la différence des deux membres, qui doit valoir 0.
  Une égalité fausse laisse un reste : le geste serait alors refusé.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import Admis from "../../composants/Admis.svelte";
  import { sontEgales } from "../../lib/giac.js";
  import {
    symbole, produit, quotient, racine, egalite, versGiac, versLatex, trouver, estIsole,
    diviserLesDeuxMembres, multiplierLesDeuxMembres, echangerLesMembres, simplifierEquation,
    eleverLesDeuxMembresAuCarre, contient
  } from "../../lib/arbre.js";
  import { ADMIS_DE_L_ISOLEMENT } from "./donnees.js";

  let { auContinuer } = $props();

  // ---- L'état -----------------------------------------------------------------
  const DEPART = egalite(
    symbole("T"),
    produit(symbole("2*pi", "2\\pi"), racine(quotient(symbole("m"), symbole("k"))))
  );
  let equation = $state.raw(DEPART);
  let historique = $state.raw([]);
  let choisi = $state(null);
  let dernierGeste = $state(null);
  let occupe = $state(false);
  let refus = $state("");

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  let latex = $derived(versLatex(equation, { touchable: true, choisi: choisi }));
  let noeudChoisi = $derived(choisi === null ? null : trouver(equation, choisi));
  let lettreChoisie = $derived(noeudChoisi === null ? "" : (noeudChoisi.nom === "2*pi" ? "2π" : noeudChoisi.nom));
  let simplifiable = $derived(simplifierEquation(equation) !== null);
  let mEstIsole = $derived(estIsole(equation, "m"));
  let mEstAGauche = $derived(mEstIsole && equation.gauche.type === "symbole" && equation.gauche.nom === "m");

  // Le membre où se trouve m est-il un carré qui enveloppe encore 2π avec la racine ?
  // C'est l'impasse la plus probable : élever au carré AVANT d'avoir écarté 2π.
  function carreQuiEnveloppe(membre) {
    return membre.type === "carre" && membre.dedans.type === "produit" && contient(membre.dedans, "m");
  }
  let impasseDuCarre = $derived(carreQuiEnveloppe(equation.gauche) || carreQuiEnveloppe(equation.droite));

  // m est-il encore sous la racine ? On descend dans tout l'arbre, carrés compris : seul le
  // carré qui enveloppe DIRECTEMENT une racine la défait (après simplification).
  function sousLaRacine(noeud) {
    if (noeud.type === "racine") { return contient(noeud, "m"); }
    if (noeud.type === "symbole" || noeud.type === "nombre") { return false; }
    if (noeud.type === "carre") {
      return noeud.dedans.type === "racine" ? false : sousLaRacine(noeud.dedans);
    }
    const enfants = noeud.type === "quotient" ? [noeud.haut, noeud.bas] : [noeud.gauche, noeud.droite];
    return enfants.some(sousLaRacine);
  }

  // Un carré qui enveloppe un morceau où la racine n'est pas seule : (2π √(m/k) / 2π)², par
  // exemple. Le carré ne défait plus la racine d'un coup.
  function carreQuiNeDefaitPas(membre) {
    return membre.type === "carre" && membre.dedans.type !== "racine" && sousLaRacine(membre.dedans);
  }
  let carreTropTot = $derived(!impasseDuCarre &&
    (carreQuiNeDefaitPas(equation.gauche) || carreQuiNeDefaitPas(equation.droite)));
  let mSousLaRacine = $derived(sousLaRacine(equation));
  // La racine est-elle seule d'un côté ?
  let racineSeule = $derived(equation.gauche.type === "racine" || equation.droite.type === "racine");

  let consigne = $derived.by(() => {
    if (refus !== "") { return refus; }
    if (historique.length === 0) {
      return "Sur la chaise de Skylab, on lit T et on connaît k. C'est m qu'on cherche : il " +
        "faut l'avoir seul d'un côté. Il est enfermé sous une racine, elle-même multipliée " +
        "par 2π. Commence par libérer la racine : touche ce qui la multiplie, puis choisis un geste.";
    }
    if (mEstAGauche) {
      return "m est seul, à gauche : la masse vaut le carré de la période divisée par 2π, " +
        "multiplié par la raideur. C'est la formule de la chaise de Skylab.";
    }
    if (mEstIsole) {
      return "m est seul d'un côté : c'est gagné. Échange les deux membres pour lire la " +
        "formule dans le sens habituel.";
    }
    if (impasseDuCarre) {
      return "L'égalité tient toujours, Giac l'a vérifié. Mais le carré enveloppe 2π avec la " +
        "racine : elle ne se défait plus d'un coup. Annule, et écarte d'abord 2π.";
    }
    if (carreTropTot) {
      return "L'égalité tient toujours, Giac l'a vérifié. Mais la racine n'était pas seule " +
        "quand tu as élevé au carré : le carré ne la défait plus. Annule, et simplifie " +
        "avant d'élever au carré.";
    }
    if (simplifiable) {
      return dernierGeste === "carre"
        ? "Les deux membres sont élevés au carré : l'égalité tient. Or le carré d'une racine, " +
          "c'est ce qu'il y avait sous la racine. Simplifie."
        : "L'égalité tient toujours, Giac l'a vérifié. D'un côté, quelque chose se défait : simplifie.";
    }
    if (racineSeule && mSousLaRacine) {
      return "La racine est seule d'un côté. Pour la faire disparaître, il y a un geste qui " +
        "défait une racine : élever les deux membres au carré.";
    }
    if (!mSousLaRacine && contient(equation.gauche, "m") !== contient(equation.droite, "m")) {
      return "m est sorti de la racine. Il reste divisé par k : touche k, puis choisis le " +
        "geste qui le fait partir.";
    }
    return "L'égalité tient toujours, Giac l'a vérifié, mais m n'est pas encore seul. Annule, " +
      "ou essaie un autre geste.";
  });

  // ---- Les actions du joueur --------------------------------------------------
  function toucher(numero) {
    if (occupe) { return; }
    refus = "";
    choisi = choisi === numero ? null : numero;
  }

  // La loi de la période, en écriture Giac, pour la commande subst.
  const LOI = "T=2*pi*sqrt(m/k)";

  // Remplace l'équation par "nouvelle", APRÈS vérification par Giac :
  //   1. chaque paire de « verifications » : le geste a fait ce qu'il annonçait ;
  //   2. la nouvelle égalité est vraie quand T obéit à la loi (voir l'en-tête).
  async function appliquer(nouvelle, verifications, geste) {
    occupe = true;
    refus = "";
    const sousLaLoi = [
      "subst(" + versGiac(nouvelle.gauche) + "," + LOI + ")",
      "subst(" + versGiac(nouvelle.droite) + "," + LOI + ")"
    ];
    try {
      for (const paire of [...verifications, sousLaLoi]) {
        if (!(await sontEgales(paire[0], paire[1]))) {
          refus = "Giac n'a pas pu vérifier ce geste : il n'est pas appliqué.";
          occupe = false;
          return;
        }
      }
    } catch (erreur) {
      refus = "Giac n'a pas répondu : le geste n'est pas appliqué.";
      occupe = false;
      return;
    }
    historique = [...historique, equation];
    equation = nouvelle;
    choisi = null;
    dernierGeste = geste;
    occupe = false;
  }

  async function diviser() {
    const d = versGiac(noeudChoisi);
    const nouvelle = diviserLesDeuxMembres(equation, noeudChoisi);
    await appliquer(nouvelle, [
      [versGiac(nouvelle.gauche), "(" + versGiac(equation.gauche) + ")/(" + d + ")"],
      [versGiac(nouvelle.droite), "(" + versGiac(equation.droite) + ")/(" + d + ")"]
    ], "diviser");
  }

  async function multiplier() {
    const f = versGiac(noeudChoisi);
    const nouvelle = multiplierLesDeuxMembres(equation, noeudChoisi);
    await appliquer(nouvelle, [
      [versGiac(nouvelle.gauche), "(" + versGiac(equation.gauche) + ")*(" + f + ")"],
      [versGiac(nouvelle.droite), "(" + versGiac(equation.droite) + ")*(" + f + ")"]
    ], "multiplier");
  }

  // Élever au carré : chaque nouveau membre doit valoir l'ancien, au carré.
  async function elever() {
    const nouvelle = eleverLesDeuxMembresAuCarre(equation);
    await appliquer(nouvelle, [
      [versGiac(nouvelle.gauche), "(" + versGiac(equation.gauche) + ")^2"],
      [versGiac(nouvelle.droite), "(" + versGiac(equation.droite) + ")^2"]
    ], "carre");
  }

  async function simplifier() {
    const nouvelle = simplifierEquation(equation);
    await appliquer(nouvelle, [
      [versGiac(nouvelle.gauche), versGiac(equation.gauche)],
      [versGiac(nouvelle.droite), versGiac(equation.droite)]
    ], "simplifier");
  }

  async function echanger() {
    const nouvelle = echangerLesMembres(equation);
    await appliquer(nouvelle, [
      [versGiac(nouvelle.gauche), versGiac(equation.droite)],
      [versGiac(nouvelle.droite), versGiac(equation.gauche)]
    ], "echanger");
  }

  function annuler() {
    if (historique.length === 0 || occupe) { return; }
    equation = historique[historique.length - 1];
    historique = historique.slice(0, -1);
    choisi = null;
    dernierGeste = null;
    refus = "";
  }
</script>

<p class="ecran-consigne consigne" aria-live="polite">{consigne}</p>

<div class="formule-geante">
  <Formule {latex} bloc auToucher={toucher} />
</div>

<div class="ecran-panneau">
  {#if noeudChoisi !== null}
    <button class="bouton-secondaire geste" onclick={diviser} disabled={occupe}>
      Diviser les deux membres par {lettreChoisie}
    </button>
    <button class="bouton-secondaire geste" onclick={multiplier} disabled={occupe}>
      Multiplier les deux membres par {lettreChoisie}
    </button>
  {/if}

  {#if !mEstIsole}
    <button class="bouton-secondaire geste" onclick={elever} disabled={occupe}>
      Élever les deux membres au carré
    </button>
  {/if}

  {#if simplifiable}
    <button class="bouton-secondaire geste" onclick={simplifier} disabled={occupe}>Simplifier</button>
  {/if}

  {#if mEstIsole && !mEstAGauche}
    <button class="bouton-secondaire geste" onclick={echanger} disabled={occupe}>
      Échanger les deux membres
    </button>
  {/if}

  {#if mEstIsole}
    <Admis phrases={ADMIS_DE_L_ISOLEMENT} />
    <button class="bouton-principal" onclick={auContinuer}>Monter à bord de Skylab</button>
  {/if}

  {#if historique.length > 0}
    <button class="lien" onclick={annuler} disabled={occupe}>Annuler le dernier geste</button>
  {/if}
</div>

<style>
  .consigne {
    min-height: 140px;        /* la hauteur de la plus longue consigne : la formule ne saute pas */
    margin: 0 10px 8px 10px;
  }

  .formule-geante {
    min-height: 150px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    overflow-x: auto;          /* une formule plus large que l'écran défile, sans déborder */
  }

  .ecran-panneau {
    padding: 0 10px 20px 10px;
  }

  .geste {
    align-self: stretch;
    font-size: 15px;
  }

  .lien {
    min-height: 44px;
    border: none;
    background: transparent;
    color: var(--encre-douce);
    font-size: 14px;
    text-decoration: underline;
  }
</style>
