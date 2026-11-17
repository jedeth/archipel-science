<!--
  ÉPISODE 1 — SCÈNE 3, ÉTAPE « ISOLER k »
  =======================================
  C'est le geste algébrique de l'épisode. Le joueur part de F = k x et doit obtenir k seul
  d'un côté. CADRAGE.md : « il choisit un morceau de la formule et un geste. Giac exécute
  le geste sur ce morceau et vérifie que l'égalité tient. »

  COMMENT ÇA MARCHE
    1. La formule vit sous forme d'arbre (src/lib/arbre.js). Chaque lettre affichée porte
       le numéro de son nœud : en la touchant, le joueur désigne ce nœud.
    2. Il choisit un geste : diviser ou multiplier les deux membres par cette lettre.
       Le geste fabrique un NOUVEL arbre ; l'ancien est gardé dans un historique.
    3. Giac vérifie que le nouvel arbre dit bien ce que le geste annonçait. Si la
       vérification échouait, le geste serait refusé.
    4. « Simplifier » retire ce qui multiplie et divise à la fois ; « Annuler » revient
       à l'arbre précédent.

  Le joueur a le droit de se tromper de lettre ou de geste : rien n'est interdit, tout
  geste garde l'égalité vraie. La scène constate seulement que k n'est pas encore seul.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import { sontEgales } from "../../lib/giac.js";
  import {
    symbole, produit, egalite, versGiac, versLatex, trouver, estIsole,
    diviserLesDeuxMembres, multiplierLesDeuxMembres, echangerLesMembres, simplifierEquation
  } from "../../lib/arbre.js";

  // auTerminer : la fonction à appeler quand k est isolé et que le joueur continue.
  let { auTerminer } = $props();

  // ---- L'état -----------------------------------------------------------------
  // $state.raw : une boîte surveillée dont on ne change jamais l'intérieur, seulement
  // le contenu entier. C'est le cas ici : chaque geste remplace l'arbre par un autre.
  let equation = $state.raw(egalite(symbole("F"), produit(symbole("k"), symbole("x"))));
  let historique = $state.raw([]);      // les arbres précédents, du plus ancien au plus récent
  let choisi = $state(null);            // le numéro du nœud touché, ou null
  let dernierGeste = $state(null);      // "diviser", "multiplier", "simplifier", "echanger" ou null
  let occupe = $state(false);           // vrai pendant que Giac vérifie
  let refus = $state("");               // un message si Giac n'a pas pu vérifier un geste

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  // La formule à dessiner : chaque lettre touchable, la lettre choisie mise en valeur.
  let latex = $derived(versLatex(equation, { touchable: true, choisi: choisi }));

  // Le nœud choisi, et son écriture.
  let noeudChoisi = $derived(choisi === null ? null : trouver(equation, choisi));
  let lettreChoisie = $derived(noeudChoisi === null ? "" : noeudChoisi.nom);

  // Y a-t-il quelque chose à simplifier ? k est-il isolé ? Est-il du côté gauche ?
  let simplifiable = $derived(simplifierEquation(equation) !== null);
  let kEstIsole = $derived(estIsole(equation, "k"));
  let kEstAGauche = $derived(kEstIsole && equation.gauche.type === "symbole" && equation.gauche.nom === "k");
  // Le joueur a-t-il isolé x par mégarde ? (F, lui, est isolé dès le départ : on ne le signale pas.)
  let xEstIsole = $derived(estIsole(equation, "x"));

  // La consigne, selon l'endroit où le joueur en est.
  let consigne = $derived.by(() => {
    if (refus !== "") { return refus; }
    if (historique.length === 0) {
      return "Tes mesures donnent F et x. Le nombre k, lui, reste inconnu. Pour le calculer, il " +
        "faut l'avoir seul d'un côté de l'égalité. Touche, dans la formule, la lettre qui t'en " +
        "empêche, puis choisis un geste.";
    }
    if (kEstAGauche) {
      return "k est seul, à gauche : pour le connaître, il suffit de diviser la force par " +
        "l'allongement. C'est la formule qu'il te fallait.";
    }
    if (kEstIsole) {
      return "k est seul d'un côté : c'est gagné. Tu peux échanger les deux membres pour lire la " +
        "formule dans le sens habituel, ou continuer.";
    }
    if (xEstIsole) {
      return "L'égalité est toujours vraie, mais c'est x que tu as isolé, pas k. Annule, puis " +
        "touche une autre lettre.";
    }
    if (dernierGeste === "diviser" && simplifiable) {
      return "Les deux membres ont été divisés par la même lettre : l'égalité tient toujours, Giac " +
        "l'a vérifié. Diviser n'est permis que par une quantité qui n'est pas nulle : c'est le " +
        "cas ici, le ressort est allongé. D'un côté, une lettre multiplie et divise à la fois : simplifie.";
    }
    if (simplifiable) {
      return "L'égalité tient toujours. D'un côté, une lettre multiplie et divise à la fois : simplifie.";
    }
    return "L'égalité tient toujours, Giac l'a vérifié, mais k n'est pas seul. Annule, ou essaie " +
      "un autre geste.";
  });

  // ---- Les actions du joueur --------------------------------------------------

  // Le joueur touche une lettre de la formule.
  function toucher(numero) {
    if (occupe) { return; }
    refus = "";
    // Toucher une seconde fois la même lettre annule le choix.
    choisi = choisi === numero ? null : numero;
  }

  // Remplace l'équation par "nouvelle", APRÈS vérification par Giac.
  //   verifications : une liste de paires d'écritures Giac qui doivent être égales.
  async function appliquer(nouvelle, verifications, geste) {
    occupe = true;
    refus = "";
    try {
      for (const paire of verifications) {
        const egales = await sontEgales(paire[0], paire[1]);
        if (!egales) {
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
    // [...historique, equation] fabrique une nouvelle liste : l'ancienne, plus l'équation actuelle.
    historique = [...historique, equation];
    equation = nouvelle;
    choisi = null;
    dernierGeste = geste;
    occupe = false;
  }

  // Diviser les deux membres par la lettre choisie.
  // On demande à Giac : le nouveau membre gauche vaut-il bien l'ancien, divisé par la lettre ?
  // Et de même à droite.
  async function diviser() {
    const d = versGiac(noeudChoisi);
    const nouvelle = diviserLesDeuxMembres(equation, noeudChoisi);
    await appliquer(nouvelle, [
      [versGiac(nouvelle.gauche), "(" + versGiac(equation.gauche) + ")/(" + d + ")"],
      [versGiac(nouvelle.droite), "(" + versGiac(equation.droite) + ")/(" + d + ")"]
    ], "diviser");
  }

  // Multiplier les deux membres par la lettre choisie.
  async function multiplier() {
    const f = versGiac(noeudChoisi);
    const nouvelle = multiplierLesDeuxMembres(equation, noeudChoisi);
    await appliquer(nouvelle, [
      [versGiac(nouvelle.gauche), "(" + versGiac(equation.gauche) + ")*(" + f + ")"],
      [versGiac(nouvelle.droite), "(" + versGiac(equation.droite) + ")*(" + f + ")"]
    ], "multiplier");
  }

  // Simplifier : chaque membre doit garder la même valeur qu'avant.
  async function simplifier() {
    const nouvelle = simplifierEquation(equation);
    await appliquer(nouvelle, [
      [versGiac(nouvelle.gauche), versGiac(equation.gauche)],
      [versGiac(nouvelle.droite), versGiac(equation.droite)]
    ], "simplifier");
  }

  // Échanger les deux membres : le nouveau gauche est l'ancien droit, et inversement.
  async function echanger() {
    const nouvelle = echangerLesMembres(equation);
    await appliquer(nouvelle, [
      [versGiac(nouvelle.gauche), versGiac(equation.droite)],
      [versGiac(nouvelle.droite), versGiac(equation.gauche)]
    ], "echanger");
  }

  // Annuler le dernier geste : on reprend le dernier arbre de l'historique.
  function annuler() {
    if (historique.length === 0 || occupe) { return; }
    equation = historique[historique.length - 1];
    // slice(0, -1) rend la liste sans son dernier élément.
    historique = historique.slice(0, -1);
    choisi = null;
    dernierGeste = null;
    refus = "";
  }
</script>

<p class="ecran-consigne consigne" aria-live="polite">{consigne}</p>

<!-- La formule, en grand. Chaque lettre est touchable. -->
<div class="formule-geante">
  <Formule {latex} bloc auToucher={toucher} />
</div>

<div class="ecran-panneau">
  <!-- Les gestes sur la lettre choisie. -->
  {#if noeudChoisi !== null}
    <button class="bouton-secondaire geste" onclick={diviser} disabled={occupe}>
      Diviser les deux membres par {lettreChoisie}
    </button>
    <button class="bouton-secondaire geste" onclick={multiplier} disabled={occupe}>
      Multiplier les deux membres par {lettreChoisie}
    </button>
  {/if}

  {#if simplifiable}
    <button class="bouton-secondaire geste" onclick={simplifier} disabled={occupe}>Simplifier</button>
  {/if}

  {#if kEstIsole && !kEstAGauche}
    <button class="bouton-secondaire geste" onclick={echanger} disabled={occupe}>
      Échanger les deux membres
    </button>
  {/if}

  {#if kEstIsole}
    <button class="bouton-principal" onclick={auTerminer}>Continuer</button>
  {/if}

  {#if historique.length > 0}
    <button class="lien" onclick={annuler} disabled={occupe}>Annuler le dernier geste</button>
  {/if}
</div>

<style>
  .consigne {
    min-height: 164px;        /* la hauteur de la plus longue consigne : la formule ne saute pas */
  }

  .formule-geante {
    /* Une hauteur fixe : une fraction est plus haute qu'une ligne simple, et les boutons
       du dessous ne doivent pas bouger quand elle apparaît. */
    min-height: 150px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 34px;
  }

  .geste {
    align-self: stretch;      /* chaque geste prend toute la largeur : facile à toucher */
    font-size: 15px;
  }

  /* Un bouton discret, présenté comme un lien souligné. */
  .lien {
    min-height: 44px;
    border: none;
    background: transparent;
    color: var(--encre-douce);
    font-size: 14px;
    text-decoration: underline;
  }
</style>
