<!--
  ÉPISODE 2 — SCÈNE 3, ÉTAPE « LA FORMULE »
  =========================================
  CADRAGE.md : « En formule, remplacer x par 2x dans F = −k x double tout, sauf le temps. »
  C'est le geste algébrique de l'épisode. Jérôme en a fixé la forme (18 novembre 2026) :
  trois gestes, chacun vérifié par Giac.

    départ                    F  = −k x
    1. remplacer x par 2x     F′ = −k (2 x)      le joueur touche x
    2. sortir le 2            F′ = 2 (−k x)      le joueur touche le 2
    3. reconnaître F          F′ = 2 F           le joueur touche la parenthèse

  F est la force de rappel quand la masse est à l'écart x de sa position de repos.
  F′ (« F prime ») est la force de rappel quand elle est deux fois plus loin.

  COMMENT ÇA MARCHE, comme dans la scène 3 de l'épisode 1 :
    - la formule vit sous forme d'arbre (src/lib/arbre.js) ; chaque lettre, chaque nombre
      et chaque signe moins porte le numéro de son nœud, que le toucher désigne ;
    - un geste fabrique un NOUVEL arbre, et Giac vérifie qu'il dit bien ce que le geste
      annonçait. Si la vérification échouait, le geste serait refusé.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import { sontEgales } from "../../lib/giac.js";
  import {
    symbole, nombre, produit, oppose, egalite, versGiac, versLatex, trouver,
    remplacer, sortirLeNombre
  } from "../../lib/arbre.js";

  // auContinuer : la fonction à appeler quand la formule est établie et que le joueur continue.
  let { auContinuer = null } = $props();

  // ---- Les morceaux de formule dont la scène a besoin ---------------------------
  // La loi de départ : F = −k x. Elle reste affichée en haut, pour mémoire.
  const LOI = egalite(symbole("F"), oppose(produit(symbole("k"), symbole("x"))));
  // « F prime » : pour Giac, la lettre s'appelle F2 ; à l'écran, elle s'écrit F′.
  const F_PRIME = symbole("F2", "F'");

  // ---- L'état -----------------------------------------------------------------
  // $state.raw : une boîte surveillée dont on remplace tout le contenu d'un coup.
  // L'équation de travail part d'une copie de la loi ; chaque geste la remplace.
  let equation = $state.raw(egalite(symbole("F"), oppose(produit(symbole("k"), symbole("x")))));
  let etape = $state(0);                // combien de gestes sont faits : 0, 1, 2 ou 3
  let choisi = $state(null);            // le numéro du nœud touché, ou null
  let occupe = $state(false);           // vrai pendant que Giac vérifie
  let remarque = $state("");            // un mot quand le joueur touche autre chose que ce qu'on attend

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  let latex = $derived(versLatex(equation, { touchable: true, nombresTouchables: true, choisi: choisi }));
  let noeudChoisi = $derived(choisi === null ? null : trouver(equation, choisi));

  // Quel geste le nœud choisi permet-il, à cette étape ? Rend "remplacer", "sortir",
  // "reconnaitre", ou null si ce n'est pas le bon morceau.
  let geste = $derived.by(() => {
    if (noeudChoisi === null) { return null; }
    if (etape === 0 && noeudChoisi.type === "symbole" && noeudChoisi.nom === "x") { return "remplacer"; }
    if (etape === 1 && noeudChoisi.type === "nombre") { return "sortir"; }
    if (etape === 2 && noeudChoisi.type === "oppose") { return "reconnaitre"; }
    return null;
  });

  // La consigne, selon l'étape.
  let consigne = $derived.by(() => {
    if (remarque !== "") { return remarque; }
    if (etape === 0) {
      return "F est la force qui ramène la masse quand elle est à l'écart x de sa position de " +
        "repos : c'est la loi de l'épisode 1, avec son signe moins. Que devient cette force " +
        "si la masse est deux fois plus loin ? Touche, dans la formule, la lettre qui double.";
    }
    if (etape === 1) {
      return "F′ est la force quand la masse est deux fois plus loin : on a écrit 2 x à la place " +
        "de x, et Giac a vérifié. Dans un produit, on peut changer l'ordre des facteurs : " +
        "touche le 2 pour le sortir devant.";
    }
    if (etape === 2) {
      return "Le 2 est devant, l'égalité tient toujours. Regarde ce qui reste dans la " +
        "parenthèse : tu l'as déjà vu. Touche-la.";
    }
    return "F′ = 2 F : deux fois plus loin de sa position de repos, la masse est ramenée par une " +
      "force double, à chaque instant. Poussée deux fois plus fort, sa vitesse change deux " +
      "fois plus vite : elle va deux fois plus vite. Tout est doublé, le chemin comme la " +
      "vitesse. Tout, sauf la durée.";
  });

  // ---- Les actions du joueur --------------------------------------------------

  // Le joueur touche un morceau de la formule.
  function toucher(numero) {
    if (occupe || etape === 3) { return; }
    remarque = "";
    let noeud = trouver(equation, numero);
    // À l'étape 2, toucher une lettre DANS la parenthèse (k ou x) désigne la parenthèse
    // entière : on cherche le nœud « opposé » qui contient la lettre touchée.
    if (etape === 2 && noeud.type !== "oppose") {
      const parenthese = equation.droite.type === "produit" ? equation.droite.droite : null;
      if (parenthese !== null && trouver(parenthese, numero) !== null) { noeud = parenthese; }
    }
    // Toucher une seconde fois le même morceau annule le choix.
    choisi = choisi === noeud.id ? null : noeud.id;

    // Un mot si ce n'est pas le morceau attendu : on dit pourquoi, sans dire « faux ».
    if (choisi !== null) {
      if (etape === 0 && !(noeud.type === "symbole" && noeud.nom === "x")) {
        remarque = noeud.type === "symbole" && noeud.nom === "k"
          ? "k est le nombre du ressort : c'est le même ressort, il ne change pas. C'est l'écart de la masse qui double."
          : "Ce n'est pas ce morceau qui double : on a écarté la masse deux fois plus loin de sa position de repos.";
        choisi = null;
      }
      if (etape === 1 && noeud.type !== "nombre") {
        remarque = "C'est le nombre 2 que l'on veut sortir du produit : touche-le.";
        choisi = null;
      }
    }
  }

  // Remplace l'équation par "nouvelle", APRÈS vérification par Giac.
  //   a, b : deux écritures Giac qui doivent être égales.
  async function appliquer(nouvelle, a, b) {
    occupe = true;
    remarque = "";
    try {
      if (await sontEgales(a, b)) {
        equation = nouvelle;
        etape = etape + 1;
      } else {
        remarque = "Giac n'a pas pu vérifier ce geste : il n'est pas appliqué.";
      }
    } catch (erreur) {
      remarque = "Giac n'a pas répondu : le geste n'est pas appliqué.";
    }
    choisi = null;
    occupe = false;
  }

  // Geste 1 : remplacer x par 2x. À gauche, F devient F′.
  // On demande à Giac : le nouveau membre de droite vaut-il bien l'ancien, où l'on a
  // mis 2 × x à la place de x ? (subst est la commande de Giac pour remplacer.)
  async function remplacerXPar2X() {
    const deuxX = produit(nombre(2), symbole("x"));
    const droite = remplacer(equation.droite, symbole("x"), deuxX);
    await appliquer(
      egalite(F_PRIME, droite),
      versGiac(droite),
      "subst(" + versGiac(equation.droite) + ",x=" + versGiac(deuxX) + ")"
    );
  }

  // Geste 2 : sortir le 2 du produit. Le membre de droite doit garder la même valeur.
  async function sortirLeDeux() {
    const droite = sortirLeNombre(equation.droite);
    await appliquer(egalite(F_PRIME, droite), versGiac(droite), versGiac(equation.droite));
  }

  // Geste 3 : reconnaître F dans la parenthèse. On demande à Giac : 2 × F, où l'on remet
  // −k x à la place de F, vaut-il bien l'ancien membre de droite ?
  async function reconnaitreF() {
    const droite = remplacer(equation.droite, LOI.droite, symbole("F"));
    await appliquer(
      egalite(F_PRIME, droite),
      "subst(" + versGiac(droite) + ",F=" + versGiac(LOI.droite) + ")",
      versGiac(equation.droite)
    );
  }

  // Remet la formule à son point de départ.
  function recommencer() {
    equation = egalite(symbole("F"), oppose(produit(symbole("k"), symbole("x"))));
    etape = 0;
    choisi = null;
    remarque = "";
  }
</script>

<div class="ecran">
  <p class="ecran-consigne consigne" aria-live="polite">{consigne}</p>

  <!-- La loi de départ, rappelée en petit dès que l'équation de travail a changé. -->
  {#if etape > 0}
    <p class="rappel">La loi de départ : <Formule latex={versLatex(LOI)} /></p>
  {/if}

  <!-- La formule de travail, en grand. Ses morceaux sont touchables. -->
  <div class="formule-geante">
    <Formule {latex} bloc auToucher={toucher} />
  </div>

  <div class="ecran-panneau">
    {#if geste === "remplacer"}
      <button class="bouton-secondaire geste" onclick={remplacerXPar2X} disabled={occupe}>Remplacer x par 2 x</button>
    {/if}
    {#if geste === "sortir"}
      <button class="bouton-secondaire geste" onclick={sortirLeDeux} disabled={occupe}>Sortir le 2 devant</button>
    {/if}
    {#if geste === "reconnaitre"}
      <button class="bouton-secondaire geste" onclick={reconnaitreF} disabled={occupe}>Reconnaître F</button>
    {/if}

    {#if etape === 3}
      <!-- Le résumé, en trois lignes : ce qui double, et ce qui ne change pas. -->
      <div class="ecran-encadre">
        <p class="ligne">Écart double → force de rappel double.</p>
        <p class="ligne">Force double → vitesse double, à chaque instant.</p>
        <p class="ligne">Chemin double, vitesse double → <strong>même durée</strong>.</p>
      </div>
      {#if auContinuer !== null}
        <button class="bouton-principal" onclick={auContinuer}>Continuer : est-ce toujours vrai ?</button>
      {/if}
    {/if}

    {#if etape > 0}
      <button class="lien" onclick={recommencer} disabled={occupe}>Recommencer la formule</button>
    {/if}
  </div>
</div>

<style>
  .consigne {
    min-height: 150px;        /* la hauteur de la plus longue consigne : la formule ne saute pas */
  }

  .rappel {
    margin: 0 0 4px 0;
    font-size: 14px;
    color: var(--encre-douce);
    text-align: center;
  }

  /* La formule de travail : grande, pour que ses morceaux soient faciles à toucher. */
  .formule-geante {
    min-height: 96px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 34px;
  }

  .geste {
    align-self: stretch;
  }

  .ligne {
    margin: 0 0 4px 0;
  }

  /* Un bouton discret, dessiné comme un lien. */
  .lien {
    min-height: 44px;
    border: none;
    background: transparent;
    color: var(--action);
    font-size: 14px;
    text-decoration: underline;
  }
</style>
