<!--
  COMPOSANT « FORMULE CHIMIQUE »
  ==============================
  Affiche une formule ou une équation chimique écrite dans le texte convenu
  (src/lib/formule-chimique.js) : les indices passent en bas, la flèche devient →.

      <FormuleChimique texte="2 H2 + O2 -> 2 H2O" />      2 H₂ + O₂ → 2 H₂O

  POURQUOI PAS LE COMPOSANT « Formule » (KaTeX) ? Celui-ci sert pendant que le joueur écrit :
  le texte est souvent inachevé (« 2 H2 + »), et KaTeX refuserait une formule bancale. Ici le
  texte est découpé en morceaux par decouper(), qui accepte tout, et chaque morceau devient
  une balise HTML ordinaire. On n'utilise jamais {@html} : rien de ce que le joueur tape ne
  peut devenir du code dans la page.

  Pour un lecteur d'écran, la formule est aussi donnée en une seule phrase (aria-label) :
  « 2 H 2 plus O 2 donne 2 H 2 O ».
-->
<script>
  import { decouper } from "../lib/formule-chimique.js";

  let {
    texte,                // la formule, dans le texte convenu : "CH4 + 2 O2"
    symboles = undefined  // (facultatif) les éléments reconnus, si ce ne sont pas C, H, N, O
  } = $props();

  // $derived : recalculé tout seul chaque fois que « texte » change.
  let morceaux = $derived(decouper(texte, symboles));

  /*
    On regroupe les morceaux en MOTS : une molécule avec son coefficient est un mot, un
    « + » ou une flèche en est un autre. Si la ligne est trop longue, elle ne se coupe
    qu'entre deux mots, jamais au milieu de « C6H12O6 ».
  */
  let mots = $derived.by(() => {
    const liste = [];
    for (const m of morceaux) {
      const signe = m.sorte === "plus" || m.sorte === "fleche";
      const dernier = liste[liste.length - 1];
      if (signe || !dernier || dernier.signe) { liste.push({ signe, morceaux: [m] }); }
      else { dernier.morceaux.push(m); }
    }
    return liste;
  });

  let lecture = $derived(
    morceaux.map((m) => (m.sorte === "plus" ? "plus" : m.sorte === "fleche" ? "donne" : m.texte)).join(" ")
  );
</script>

<!-- Tout est écrit sur une seule ligne de code, sans espace entre les balises : une espace
     dans le code deviendrait une espace à l'écran, au milieu de la molécule. -->
<span class="formule" role="img" aria-label={lecture}>{#each mots as mot, i (i)}<span class={mot.signe ? "signe" : "mot"}>{#each mot.morceaux as m, j (j)}{#if m.sorte === "indice"}<sub>{m.texte}</sub>{:else if m.sorte === "coefficient"}<span class="coefficient">{m.texte}</span>{:else}{m.texte}{/if}{/each}</span>{/each}</span>

<style>
  .formule {
    font-variant-numeric: lining-nums;
  }

  /* Un mot ne se coupe pas : inline-block en fait un bloc insécable posé dans la ligne. */
  .mot, .signe {
    display: inline-block;
    white-space: nowrap;
  }

  /* Le coefficient : un peu d'air avant la molécule qu'il multiplie. */
  .coefficient {
    margin-right: 0.22em;
    font-weight: 700;
  }

  .signe {
    margin: 0 0.35em;
  }

  /* L'indice : plus petit, descendu sous la ligne, sans agrandir la hauteur de la ligne. */
  sub {
    font-size: 0.68em;
    line-height: 0;
    vertical-align: baseline;
    position: relative;
    top: 0.32em;
  }
</style>
