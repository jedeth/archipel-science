<!--
  « MA SÉANCE » : RÉPONDRE AVEC DES TUILES
  ========================================
  La tranche E3 (11 décembre 2026, conception § 3). Quand une compétence progresse (de 50 à
  80 % de réponses justes), l'élève ne tape pas la réponse : il la pose. Les cases ( … ; … )
  ont le dessin de celles du clavier ; sous elles, à la place du pavé, quelques tuiles, chacune
  un nombre écrit comme dans le cahier (7/2 en vraie fraction). Parmi elles, les deux bonnes et
  des nombres faux venus des erreurs connues (modes.js, preparerTuiles).

      <Tuiles tuiles={…} bind:poses lectureSeule={…} {peutValider} onvalider={…} />

  Toucher une tuile la pose dans la case libre suivante (x d'abord, puis y) ; elle se grise,
  elle ne sert qu'une fois. Toucher une case pleine la vide, et sa tuile revient. Après la
  correction (lectureSeule), les tuiles disparaissent et les cases gardent la réponse posée.
-->
<script>
  import Formule from "../composants/Formule.svelte";
  import { latexDe, nombre } from "../olympiade/gabarits.js";

  /*
    Ce que donne l'écran :
      tuiles      les valeurs des tuiles (« 7/2 », « -3 »…), dans l'ordre où les montrer ;
      poses       [rang de la tuile dans la case x, rang dans la case y], null pour une case
                  vide ; « $bindable » : l'écran le lit pour corriger ;
      lectureSeule vrai après la correction ;
      peutValider vrai quand les deux cases sont pleines ;
      onvalider   appelé quand l'élève touche Valider.
  */
  let { tuiles, poses = $bindable([null, null]), lectureSeule = false, peutValider = false, onvalider } = $props();

  // latexDeLaValeur(valeur)
  // Reçoit : une valeur écrite comme les gabarits l'écrivent (« -7/2 »).
  // Renvoie : son LaTeX, comme dans une case du clavier (−7/2 en vraie fraction).
  const latexDeLaValeur = (valeur) => latexDe(nombre(valeur));
  // dire(valeur)
  // Reçoit : une valeur (« -7/2 »). Renvoie : ce qu'un lecteur d'écran en dit (« moins 7 sur 2 »).
  const dire = (valeur) => valeur.replace(/^-/, "moins ").replace("/", " sur ");
  // La case que remplira la prochaine tuile : la première vide (-1 si les deux sont pleines).
  // Elle a la bordure des boutons : l'élève voit où va son prochain toucher.
  let prochaine = $derived(poses.indexOf(null));

  /*
    poser(rang)
    Reçoit : le rang d'une tuile dans le paquet.
    Renvoie : rien ; pose la tuile dans la première case vide. Rien ne se passe après la
              correction, pour une tuile déjà posée, ou si les deux cases sont pleines.
  */
  function poser(rang) {
    if (lectureSeule || poses.includes(rang)) return;
    const libre = poses.indexOf(null);
    if (libre === -1) return;
    poses = poses.map((p, k) => (k === libre ? rang : p));
  }

  /*
    vider(k)
    Reçoit : le rang de la case (0 pour x, 1 pour y).
    Renvoie : rien ; vide la case, et sa tuile redevient libre (sauf après la correction).
  */
  function vider(k) {
    if (lectureSeule) return;
    poses = poses.map((p, j) => (j === k ? null : p));
  }
</script>

<div class="tuiles-reponse">
  <div class="cases">
    <span class="signe">(</span>
    {#each [0, 1] as k (k)}
      {#if k === 1}<span class="signe">;</span>{/if}
      <button type="button" class="case" class:pleine={poses[k] !== null} class:prochaine={!lectureSeule && k === prochaine}
        class:lecture-seule={lectureSeule}
        aria-label={`${k === 0 ? "L'abscisse" : "L'ordonnée"} : ${poses[k] === null ? (!lectureSeule && k === prochaine ? "vide, la prochaine tuile s'y pose" : "vide") : dire(tuiles[poses[k]]) + (lectureSeule ? "" : ", toucher pour l'enlever")}`}
        disabled={lectureSeule || poses[k] === null} onclick={() => vider(k)}>
        {#if poses[k] !== null}<Formule latex={latexDeLaValeur(tuiles[poses[k]])} />{/if}
      </button>
    {/each}
    <span class="signe">)</span>
  </div>

  {#if !lectureSeule}
    <div class="paquet" role="group" aria-label="Les tuiles">
      {#each tuiles as valeur, rang (rang)}
        <button type="button" class="tuile" aria-label={dire(valeur)} disabled={poses.includes(rang)} onclick={() => poser(rang)}>
          <Formule latex={latexDeLaValeur(valeur)} />
        </button>
      {/each}
    </div>
    <button type="button" class="bouton-principal" disabled={!peutValider} onclick={() => onvalider?.()}>Valider</button>
  {/if}
</div>

<style>
  .tuiles-reponse { display: grid; gap: 10px; }
  /* Les cases : le dessin de celles du clavier (ChampMath.svelte). */
  .cases { display: flex; align-items: center; gap: 6px; font-size: 22px; }
  .signe { color: var(--encre); }
  .case {
    flex: 1; min-width: 0; min-height: 48px; padding: 6px 10px; box-sizing: border-box;
    border: 2px solid var(--trait); border-radius: 10px; background: var(--carte); color: var(--encre);
    font: inherit; font-size: 22px; touch-action: manipulation;
  }
  .case:disabled { color: var(--encre); opacity: 1; }
  .case.pleine:not(:disabled) { border-color: var(--action); }
  /* La case qui recevra la prochaine tuile : bordure des boutons, en pointillés. */
  .case.prochaine { border-color: var(--action); border-style: dashed; }
  .case.lecture-seule { border-style: dashed; }
  /* Trois tuiles par rangée, de la taille des touches du pavé. */
  .paquet { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .tuile {
    min-height: 56px; min-width: 0; padding: 4px;
    border: 1px solid var(--trait); border-radius: 10px; background: var(--carte); color: var(--encre);
    font: inherit; font-size: 22px;
    touch-action: manipulation; user-select: none; -webkit-user-select: none;
  }
  .tuile:active { background: #eef3fb; }
  /* Une tuile posée reste à sa place, pâlie : on voit ce qui a déjà servi. */
  .tuile:disabled { opacity: 0.3; }
</style>
