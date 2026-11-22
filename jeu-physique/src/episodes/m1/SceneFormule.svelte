<!--
  ÉPISODE M1 — ÉTAPE 7 : « LA FORMULE », PHASES 7.1 ET 7.2
  ========================================================
  LIGNE-MESURE.md, 3.4, étape 7 :
    Phase 7.1, en mots : le joueur remet dans l'ordre les morceaux de la phrase qui dit ce
               qu'il a trouvé.
    Phase 7.2, en tuiles : il assemble a² + b² = c². Giac vérifie que son égalité dit bien
               la même chose (c² = a² + b² ou c² − a² = b² sont acceptées aussi).

  Mauvaise réponse montrée par sa conséquence : une égalité mal assemblée est essayée sur
  le triangle 3, 4, 5, et les deux membres ne donnent pas le même nombre.

  Le mot « rectangle » (pour le triangle) et le nom du plus long côté ne sont pas dits :
  ils attendent la trouvaille.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import { sontEgales } from "../../lib/giac.js";
  import { MOTS_DE_LA_PHRASE, ORDRE_PROPOSE, TUILES_DE_LA_FORMULE, FORMULE_ATTENDUE } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("mots");               // "mots" (7.1), puis "tuiles" (7.2)

  // ---- Phase 7.1 : les mots ------------------------------------------------------------------
  // Les morceaux déjà posés, dans l'ordre choisi par le joueur : une liste de numéros
  // (les positions dans MOTS_DE_LA_PHRASE). $state.raw : la liste est remplacée à chaque toucher.
  let poses = $state.raw([]);
  // Les morceaux encore à poser, dans l'ordre mélangé où ils sont proposés.
  let restants = $derived(ORDRE_PROPOSE.filter((numero) => !poses.includes(numero)));
  let phraseComplete = $derived(poses.length === MOTS_DE_LA_PHRASE.length);
  // La phrase est juste si le morceau posé en place i est bien le morceau numéro i.
  let phraseJuste = $derived(phraseComplete && poses.every((numero, place) => numero === place));

  function poserLeMot(numero) { poses = [...poses, numero]; }
  // Toucher un morceau déjà posé le retire.
  function retirerLeMot(numero) { poses = poses.filter((n) => n !== numero); }

  // ---- Phase 7.2 : les tuiles ----------------------------------------------------------------
  let assemblees = $state.raw([]);          // les tuiles posées, dans l'ordre (des objets de TUILES_DE_LA_FORMULE)
  let verdict = $state(null);               // null, ou { juste: true/false, texte }
  let occupe = $state(false);               // Giac est-il en train de vérifier ?

  // L'égalité en cours d'assemblage, écrite en LaTeX ; un point d'interrogation tant qu'elle est vide.
  let latex = $derived(assemblees.length === 0 ? "\\,?\\," : assemblees.map((tuile) => tuile.latex).join("\\,"));

  function poserLaTuile(tuile) {
    verdict = null;
    assemblees = [...assemblees, tuile];
  }
  function effacer() {
    verdict = null;
    assemblees = assemblees.slice(0, -1);      // slice(0, -1) : toute la liste sauf son dernier élément
  }

  // Un membre de l'égalité (une suite de tuiles) est-il bien formé ?
  // Il doit alterner : un carré, un signe, un carré… et commencer et finir par un carré.
  function bienForme(membre) {
    if (membre.length === 0 || membre.length % 2 === 0) { return false; }
    return membre.every((tuile, place) => (place % 2 === 0 ? tuile.valeur !== undefined : tuile.id === "plus" || tuile.id === "moins"));
  }

  // Ce que vaut un membre sur le triangle 3, 4, 5 : on additionne ou on retranche ses carrés.
  function valeurSurLeTriangle(membre) {
    let total = membre[0].valeur;
    for (let place = 1; place < membre.length; place = place + 2) {
      total = membre[place].id === "plus" ? total + membre[place + 1].valeur : total - membre[place + 1].valeur;
    }
    return total;
  }

  // Le joueur demande la vérification de son égalité.
  async function verifier() {
    // Où est le signe égal ? Il en faut un, et un seul.
    const egaux = assemblees.filter((tuile) => tuile.id === "egal").length;
    const place = assemblees.findIndex((tuile) => tuile.id === "egal");
    const gauche = assemblees.slice(0, place);
    const droite = assemblees.slice(place + 1);
    if (egaux !== 1 || !bienForme(gauche) || !bienForme(droite)) {
      verdict = { juste: false, texte: "Ce n'est pas encore une égalité : il faut deux membres séparés par un seul signe =, et un signe + ou − entre deux carrés." };
      return;
    }
    // L'écriture que comprend Giac : les tuiles mises bout à bout.
    const enGiac = (membre) => membre.map((tuile) => tuile.giac).join("");
    occupe = true;
    try {
      // L'égalité est bonne si la différence de ses membres est celle de la formule attendue,
      // dans un sens ou dans l'autre (c² = a² + b² vaut a² + b² = c²).
      const directe = await sontEgales("(" + enGiac(gauche) + ")-(" + enGiac(droite) + ")", FORMULE_ATTENDUE);
      const retournee = directe || await sontEgales("(" + enGiac(droite) + ")-(" + enGiac(gauche) + ")", FORMULE_ATTENDUE);
      if (retournee) {
        verdict = { juste: true, texte: "Giac a vérifié : ton égalité dit bien que les deux petits carrés font le grand." };
      } else {
        verdict = { juste: false, texte: "Essaie sur le triangle 3, 4, 5, où a² = 9, b² = 16 et c² = 25 : à gauche " + valeurSurLeTriangle(gauche) + ", à droite " + valeurSurLeTriangle(droite) + ". Ce n'est pas égal." };
      }
    } catch (erreur) {
      verdict = { juste: false, texte: "Giac n'a pas répondu : réessaie." };
    }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "mots"}
      Dis d'abord en mots ce que tu as trouvé.
      <strong>Touche les morceaux dans l'ordre, pour faire une phrase.</strong>
    {:else}
      Appelons a et b les deux petits côtés, et c le plus long.
      <strong>Assemble les tuiles pour écrire la même chose en formule.</strong>
    {/if}
  </div>

  <div class="ecran-panneau">
    {#if phase === "mots"}
      <!-- La phrase en cours : chaque morceau posé est un bouton, qu'un toucher retire. -->
      <div class="phrase" aria-live="polite">
        {#each poses as numero, place (numero)}
          <button class="morceau pose" class:mal-place={phraseComplete && numero !== place} disabled={phraseJuste} onclick={() => retirerLeMot(numero)}>{MOTS_DE_LA_PHRASE[numero]}</button>
        {/each}
        {#if poses.length === 0}<span class="vide">…</span>{/if}
      </div>
      <!-- Les morceaux qui restent à poser. -->
      <div class="reserve">
        {#each restants as numero (numero)}
          <button class="morceau" onclick={() => poserLeMot(numero)}>{MOTS_DE_LA_PHRASE[numero]}</button>
        {/each}
      </div>
      {#if phraseJuste}
        <p class="ecran-encadre" aria-live="polite">Oui. C'est ce que disent les trois carrés, les baguettes et le découpage.</p>
        <button class="bouton-principal" onclick={() => { phase = "tuiles"; }}>L'écrire avec des lettres</button>
      {:else if phraseComplete}
        <p class="ecran-encadre detour" aria-live="polite">Lis ta phrase à voix haute : elle ne dit pas ce que tu as vu. Touche les morceaux orange pour les retirer, puis repose-les.</p>
      {:else}
        <p class="ecran-note">Un morceau mal posé ? Touche-le pour le retirer.</p>
      {/if}

    {:else}
      <!-- L'égalité en cours d'assemblage. -->
      <div class="egalite"><Formule {latex} bloc /></div>
      {#if verdict === null || !verdict.juste}
        <div class="tuiles">
          {#each TUILES_DE_LA_FORMULE as tuile (tuile.id)}
            <button class="tuile" disabled={occupe} onclick={() => poserLaTuile(tuile)} aria-label={tuile.giac}><Formule latex={tuile.latex} /></button>
          {/each}
        </div>
        <div class="commandes">
          <button class="bouton-secondaire" disabled={assemblees.length === 0 || occupe} onclick={effacer}>Effacer la dernière</button>
          <button class="bouton-principal" disabled={assemblees.length < 3 || occupe} onclick={verifier}>Vérifier</button>
        </div>
      {/if}
      {#if verdict !== null}
        <p class="ecran-encadre" class:detour={!verdict.juste} aria-live="polite">{verdict.texte}</p>
        {#if verdict.juste}
          <button class="bouton-principal" onclick={auContinuer}>Se servir de la formule</button>
        {/if}
      {/if}
    {/if}
  </div>
</div>

<style>
  /* La phrase en cours et la réserve : des morceaux qui passent à la ligne quand la place manque. */
  .phrase { display: flex; flex-wrap: wrap; gap: 6px; align-self: stretch; min-height: 52px; padding: 8px; border: 2px dashed #b9b3a3; border-radius: 12px; background: #ffffff; }
  .reserve { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
  .vide { color: #b9b3a3; font-size: 20px; }
  .morceau { padding: 9px 12px; border: 2px solid var(--action); border-radius: 10px; background: #ffffff; color: var(--action); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
  .morceau.pose { border-color: #7a7466; color: var(--encre); background: #f4f1e8; }
  .morceau.mal-place { border-color: #d97706; background: #fff6e5; }

  .egalite { align-self: stretch; min-height: 54px; padding: 4px 8px; border: 2px dashed #b9b3a3; border-radius: 12px; background: #ffffff; font-size: 20px; }
  .tuiles { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .tuile { min-width: 50px; min-height: 48px; padding: 6px 10px; border: 2px solid var(--action); border-radius: 10px; background: #ffffff; font-size: 19px; cursor: pointer; }
  .commandes { display: flex; gap: 10px; justify-content: center; }

  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
