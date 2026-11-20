<!--
  ÉPISODE 5b — DES GESTES ALGÉBRIQUES GUIDÉS
  ==========================================
  Décision de Jérôme (20 novembre 2026) : dans l'épisode 5, les gestes algébriques se font
  « par choix de gestes, comme la preuve de l'épisode 4 » (ep4/Scene4Preuve.svelte).
  Ce composant reprend ce mécanisme pour le servir trois fois (la formule, le niveau
  « prouver », le défi).

  COMMENT ÇA MARCHE. On lui donne une égalité de départ et une liste d'étapes. À chaque
  étape, trois gestes sont proposés :
    - le bon geste est appliqué APRÈS que Giac a vérifié que la nouvelle égalité DÉCOULE de
      la précédente (paires d'écritures Giac qui doivent être égales : la différence des
      membres, transformée par le geste) ;
    - un autre geste est montré par sa conséquence, et le joueur en choisit un autre.

  Une étape : { latex, question, gestes: [{ texte, bon, verifications, explication } |
  { texte, consequence }] }.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import { sontEgales } from "../../lib/giac.js";

  let {
    depart,                 // l'égalité de départ, en LaTeX
    etapes,                 // la liste des étapes
    auFinir = () => {}      // appelée quand la dernière égalité est obtenue
  } = $props();

  let etape = $state(0);
  let consequence = $state("");
  let explication = $state("");
  let verifie = $state(false);
  let occupe = $state(false);
  let refus = $state("");

  let fini = $derived(etape === etapes.length);
  let enCours = $derived(fini ? null : etapes[etape]);
  let obtenues = $derived([depart, ...etapes.slice(0, etape).map((e) => e.latex)]);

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
    if (etape === etapes.length) { auFinir(); }
  }
</script>

<!-- Les égalités obtenues, l'une sous l'autre, comme sur une copie. -->
<div class="copie" aria-live="polite">
  {#each obtenues as e, i (i)}
    <div class="ligne" class:derniere={i === obtenues.length - 1}>
      <Formule latex={e} bloc />
    </div>
  {/each}
</div>

<div class="gestes">
  {#if explication !== ""}
    <p class="ecran-encadre">{explication}{#if verifie}{" "}<em>Giac a vérifié que cette égalité découle de la précédente.</em>{/if}</p>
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
  {/if}
</div>

<style>
  .copie {
    margin: 8px 0;
    padding: 4px 8px;
    border-radius: 10px;
    background: var(--carte);
    border: 1px solid var(--trait);
    overflow-x: auto;            /* une égalité trop large défile, sans faire déborder l'écran */
  }

  .ligne { font-size: 14px; opacity: 0.6; }
  .ligne.derniere { font-size: 17px; opacity: 1; }

  .gestes {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .question { margin: 0; font-weight: 700; }
  .geste { align-self: stretch; font-size: 15px; }

  .detour {
    border-left: 5px solid #d97706;
    background: #fff6e5;
  }
</style>
