<!--
  ÉPISODE 4 — SCÈNE 4, « LA PREUVE » (niveau « prouver », facultatif)
  ==================================================================
  CADRAGE.md : « loi de l'ombre a = −(2π/T)² x, loi du ressort a = −(k/m) x. Le joueur les
  égale, isole T : T = 2π √(m/k). » C'est la formule de l'épisode 3b, qui n'avait été
  trouvée que par les unités et les mesures : elle est maintenant DÉMONTRÉE, et le 2π
  s'explique, c'est un tour de disque.

  COMMENT ÇA MARCHE. La preuve est une suite de six égalités, écrites à l'avance dans la
  liste ETAPES ci-dessous. À chaque étape, le joueur choisit un geste parmi trois :
    - le bon geste est appliqué APRÈS que Giac a vérifié que la nouvelle égalité DÉCOULE de
      la précédente par ce geste : on compare la différence de ses deux membres à la
      différence précédente, transformée par le geste (divisée par −x, multipliée par T…).
      Pour la racine, on vérifie que le carré de chaque nouveau membre redonne l'ancien ; le
      choix de la racine POSITIVE, lui, vient de ce qu'une durée est positive (c'est dit
      dans « ce qu'on admet » : Giac ne le sait pas tout seul). Relecture du 20/11 : les
      premières vérifications comparaient des écritures identiques, et ne prouvaient rien ;
    - un autre geste n'est pas interdit pour de faux : la scène dit ce qu'il produirait
      (sa conséquence), et le joueur en choisit un autre.
  C'est plus guidé que la scène « isoler k » de l'épisode 1 (où l'arbre d'expression
  calcule chaque geste) : PROPOSITION DE CLAUDE, pour que la preuve tienne en quelques
  minutes. Le point délicat du cadrage est dit dans « ce qu'on admet » : deux mouvements de
  même loi d'accélération, partis du même endroit, sont identiques.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import Admis from "../../composants/Admis.svelte";
  import { sontEgales } from "../../lib/giac.js";
  import { ADMIS_DE_LA_PREUVE } from "./donnees.js";

  let { auContinuer } = $props();

  // ---- Les étapes de la preuve ---------------------------------------------------------
  // Chaque étape : l'égalité obtenue (latex), et les gestes proposés pour y arriver.
  // Pour le bon geste, « verifications » : des paires d'écritures Giac qui doivent être égales.
  const ETAPES = [
    {
      latex: "-\\left(\\dfrac{2\\pi}{T}\\right)^{2} x = -\\dfrac{k}{m}\\,x",
      question: "Deux lois pour la même accélération a : celle de l'ombre, et celle du ressort. Quel geste ?",
      gestes: [
        { texte: "Égaler les deux écritures de a", bon: true,
          verifications: [],
          explication: "Deux écritures de la même grandeur, au même instant : elles sont égales." },
        { texte: "Multiplier les deux lois l'une par l'autre",
          consequence: "On obtiendrait a² d'un côté, et un produit de deux lois de l'autre : plus compliqué, et T n'est pas plus près." },
        { texte: "Isoler x dans la loi de l'ombre",
          consequence: "x n'est pas ce que l'on cherche : c'est T qu'on veut seul." }
      ]
    },
    {
      latex: "\\left(\\dfrac{2\\pi}{T}\\right)^{2} = \\dfrac{k}{m}",
      question: "Les deux membres contiennent −x. Quel geste ?",
      gestes: [
        { texte: "Diviser les deux membres par −x", bon: true,
          verifications: [["((2*pi/T)^2)-(k/m)", "((-(2*pi/T)^2*x)-(-(k/m)*x))/(-x)"]],
          explication: "Permis, parce qu'on choisit un instant où x n'est pas nul : la masse n'est pas à sa position de repos." },
        { texte: "Multiplier les deux membres par −x",
          consequence: "On obtiendrait des x² des deux côtés : le x ne part pas, il double." },
        { texte: "Prendre la racine des deux membres",
          consequence: "Avec le signe moins et le x, les deux membres peuvent être négatifs : leur racine n'existe pas. Il faut d'abord faire partir −x." }
      ]
    },
    {
      latex: "\\dfrac{2\\pi}{T} = \\sqrt{\\dfrac{k}{m}}",
      question: "Il reste un carré à gauche. Quel geste ?",
      gestes: [
        { texte: "Prendre la racine carrée des deux membres", bon: true,
          verifications: [["(2*pi/T)^2", "(2*pi/T)^2"], ["(sqrt(k/m))^2", "k/m"]],
          // Ci-dessus : à gauche, le carré du nouveau membre 2π/T ; à droite, l'ancien membre.
          explication: "Le carré de 2π/T, c'est k/m : donc 2π/T est la racine de k/m. Une durée est positive : on garde la racine positive." },
        { texte: "Diviser les deux membres par 2π",
          consequence: "Le carré enveloppe encore T : diviser par 2π ne le libère pas." },
        { texte: "Multiplier les deux membres par T",
          consequence: "Sous le carré, T est au bas de la fraction deux fois : multiplier par T n'en enlève qu'une. Défais d'abord le carré." }
      ]
    },
    {
      latex: "2\\pi = T\\,\\sqrt{\\dfrac{k}{m}}",
      question: "T est au bas d'une fraction. Quel geste ?",
      gestes: [
        { texte: "Multiplier les deux membres par T", bon: true,
          verifications: [["(2*pi)-(T*sqrt(k/m))", "((2*pi/T)-(sqrt(k/m)))*T"]],
          explication: "T multiplie et divise à la fois, à gauche : il s'en va, et passe à droite." },
        { texte: "Élever les deux membres au carré",
          consequence: "On reviendrait à l'égalité précédente : un pas en arrière." },
        { texte: "Diviser les deux membres par 2π",
          consequence: "On obtiendrait 1/T à gauche : T resterait au bas de la fraction." }
      ]
    },
    {
      latex: "T = \\dfrac{2\\pi}{\\sqrt{k/m}}",
      question: "T est multiplié par une racine. Quel geste ?",
      gestes: [
        { texte: "Diviser les deux membres par √(k/m), puis les échanger", bon: true,
          verifications: [["(T)-(2*pi/sqrt(k/m))", "-((2*pi)-(T*sqrt(k/m)))/sqrt(k/m)"]],
          explication: "La racine multiplie et divise à la fois : elle s'en va. T est seul." },
        { texte: "Soustraire √(k/m) aux deux membres",
          consequence: "La racine multiplie T : la soustraire ne la fait pas partir, on obtiendrait T√(k/m) − √(k/m)." },
        { texte: "Diviser les deux membres par T",
          consequence: "T disparaîtrait de la droite… et passerait à gauche, au bas d'une fraction : on tourne en rond." }
      ]
    },
    {
      latex: "T = 2\\pi\\,\\sqrt{\\dfrac{m}{k}}",
      question: "T est seul. Reste à écrire la formule comme dans l'épisode 3b. Quel geste ?",
      gestes: [
        { texte: "Retourner la fraction sous la racine : 1 / √(k/m) = √(m/k)", bon: true,
          verifications: [["(T)-(2*pi*sqrt(m/k))", "(T)-(2*pi/sqrt(k/m))"]],
          explication: "Diviser par la racine d'une fraction, c'est multiplier par la racine de la fraction retournée." },
        { texte: "Élever les deux membres au carré",
          consequence: "On obtiendrait T² = 4π² m/k : juste, mais ce n'est plus T qui est seul." },
        { texte: "Ne rien faire de plus",
          consequence: "C'est juste ! Mais la forme de l'épisode 3b se lit mieux : la masse en haut, la raideur en bas." }
      ]
    }
  ];

  // ---- L'état -----------------------------------------------------------------
  let etape = $state(0);            // combien d'égalités ont été obtenues
  let consequence = $state("");     // ce que produirait un geste écarté
  let explication = $state("");     // pourquoi le bon geste est permis
  let verifie = $state(false);      // Giac a-t-il vérifié le dernier geste ?
  let occupe = $state(false);
  let refus = $state("");

  let fini = $derived(etape === ETAPES.length);
  let enCours = $derived(fini ? null : ETAPES[etape]);
  let obtenues = $derived(ETAPES.slice(0, etape));

  async function essayer(geste) {
    if (occupe) { return; }
    refus = "";
    if (!geste.bon) {
      consequence = geste.consequence;
      return;
    }
    occupe = true;
    try {
      for (const [a, b] of geste.verifications) {
        if (!(await sontEgales(a, b))) {
          refus = "Giac n'a pas pu vérifier ce geste : il n'est pas appliqué.";
          occupe = false;
          return;
        }
      }
    } catch (e) {
      refus = "Giac n'a pas répondu : réessaie.";
      occupe = false;
      return;
    }
    consequence = "";
    explication = geste.explication;
    verifie = geste.verifications.length > 0;
    etape = etape + 1;
    occupe = false;
  }
</script>

<div class="ecran">
  <p class="niveau">Niveau « prouver » · 2 sur 2</p>
  <div class="ecran-consigne">
    Deux écritures de la même accélération. Celle de l'ombre, que tu viens d'établir, et
    celle du ressort, F = −k x divisé par la masse :
    <Formule latex={"a = -\\left(\\dfrac{2\\pi}{T}\\right)^{2} x \\qquad a = -\\dfrac{k}{m}\\,x"} bloc />
    Isole T.
  </div>

  <!-- Les égalités obtenues, l'une sous l'autre, comme sur une copie. -->
  <div class="copie" aria-live="polite">
    {#each obtenues as e, i (i)}
      <div class="ligne" class:derniere={i === obtenues.length - 1}>
        <Formule latex={e.latex} bloc />
      </div>
    {/each}
  </div>

  <div class="ecran-panneau">
    {#if explication !== ""}
      <p class="ecran-encadre">{explication}{#if verifie}&#32;<em>Giac a vérifié que cette égalité découle de la précédente.</em>{/if}</p>
    {/if}
    {#if !fini}
      <p class="question">{enCours.question}</p>
      {#each enCours.gestes as g (g.texte)}
        <button class="bouton-secondaire geste" disabled={occupe} onclick={() => essayer(g)}>{g.texte}</button>
      {/each}
      {#if consequence !== ""}
        <p class="ecran-encadre detour" aria-live="polite">{consequence}</p>
      {/if}
      {#if refus !== ""}<p class="ecran-note">{refus}</p>{/if}
    {:else}
      <div class="ecran-encadre fin">
        <p>
          C'est la formule de l'épisode 3b. Là-bas, tu l'avais trouvée par les unités et par
          les mesures, sans savoir d'où venait le 2π. Te voilà renseigné : le 2π du ressort,
          c'est le tour du disque dont la masse suit l'ombre.
        </p>
      </div>
      <Admis phrases={ADMIS_DE_LA_PREUVE} />
      <button class="bouton-principal" onclick={() => auContinuer({ preuveFaite: true })}>Passer au défi</button>
    {/if}
  </div>
</div>

<style>
  .niveau {
    margin: 4px 2px 6px 2px;
    font-size: 13px;
    font-weight: 700;
    color: var(--calculee);
  }

  .copie {
    margin: 8px 0;
    padding: 4px 8px;
    border-radius: 10px;
    background: var(--carte);
    border: 1px solid var(--trait);
    overflow-x: auto;             /* une égalité trop large défile, sans faire déborder l'écran */
  }

  .ligne {
    font-size: 15px;
    opacity: 0.6;
  }

  .ligne.derniere {
    font-size: 18px;
    opacity: 1;
  }

  .question {
    margin: 0;
    font-weight: 700;
  }

  .geste {
    align-self: stretch;
    font-size: 15px;
  }

  .fin p {
    margin: 0;
  }

  .detour {
    border-left: 5px solid #d97706;
    background: #fff6e5;
  }
</style>
