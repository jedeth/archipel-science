<!--
  LE CONFÉRENCIER
  ===============
  Le film d'un chapitre (prototype du 14 décembre 2026, voir film.js) : un plan par écran, qui
  défile tout seul au rythme de la lecture. En haut, le fil : un trait par plan, et les escales
  du chapitre, l'île où l'on est en couleur. En bas : revenir, mettre en pause, passer. Au
  clavier : ← et → pour changer de plan, l'espace pour la pause, Échap pour sortir.

      <Conferencier {film} auFermer={() => …} auSuivant={(cle) => …} />

  Du texte et des figures, pas de voix : la réponse proposée au § 6 du troisième brief, que
  Jérôme a validée le 14 décembre 2026 avec les trois autres choix (voir film.js). Le recto des cartes est posé comme une image : l'intitulé du plan dit
  ce qu'elle est.
-->
<script>
  import { onMount } from "svelte";
  import CarteDuJeu from "../composants/CarteDuJeu.svelte";
  import PastilleDIle from "../ocean/PastilleDIle.svelte";
  import { ILE } from "../ocean/ocean.js";
  import { dureeDuPlan, dureeDuFilm } from "./film.js";

  let {
    film,        // le film d'un chapitre (filmDuChapitre)
    auFermer,    // on revient à la page du chapitre
    auSuivant,   // (cle) : on passe au film du chapitre suivant
  } = $props();

  let index = $state(0);          // le plan à l'écran ; plans.length : l'écran de fin
  let enLecture = $state(true);
  let ecoule = $state(0);         // les secondes passées sur le plan à l'écran

  let plan = $derived(film.plans[index] ?? null);
  let duree = $derived(plan === null ? 0 : dureeDuPlan(plan));
  let fini = $derived(index >= film.plans.length);
  // L'escale où l'on est : l'ouverture n'en a pas encore, l'écran de fin garde la dernière.
  let escaleCourante = $derived(plan?.escale ?? (fini ? film.escales.length - 1 : -1));

  function aller(nouveau) {
    index = Math.max(0, Math.min(film.plans.length, nouveau));
    ecoule = 0;
  }
  function basculer() {
    if (fini) { aller(0); enLecture = true; return; }
    enLecture = !enLecture;
  }

  // Le défilement : un pas tous les dixièmes de seconde, tant qu'on lit.
  $effect(() => {
    if (!enLecture || fini) return;
    const minuterie = setInterval(() => {
      ecoule += 0.1;
      if (ecoule >= duree) aller(index + 1);
    }, 100);
    return () => clearInterval(minuterie);
  });

  function auClavier(evenement) {
    if (evenement.key === "Escape") auFermer();
    else if (evenement.key === "ArrowRight") aller(index + 1);
    else if (evenement.key === "ArrowLeft") aller(index - 1);
    // L'espace sur un bouton appuie ce bouton : on le laisse faire, sans basculer deux fois.
    else if (evenement.key === " " && !evenement.target?.closest?.("button")) { evenement.preventDefault(); basculer(); }
  }

  // Les dessins des cartes, chargés à part : ils sont lourds (voir Ocean.svelte).
  let figures = $state(null);
  let degrades = $state("");
  onMount(() => {
    import("../ocean/figures.js").then((module) => {
      figures = module.FIGURES;
      degrades = module.DEGRADES;
    });
  });
  // Ce code vient de figures.js, donc du programme lui-même : on a le droit de le poser tel quel.
  let blocDesDegrades = $derived(`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${degrades}</defs></svg>`);

  const minutes = (secondes) => Math.max(1, Math.round(secondes / 60));
</script>

<svelte:window onkeydown={auClavier} />
{@html blocDesDegrades}

<div class="salle" role="dialog" aria-modal="true" aria-label="Le conférencier : {film.titre}">
  <header class="haut">
    <div class="traits" aria-hidden="true">
      {#each film.plans as _, i (i)}
        <span class="trait"><span class="plein" style="width: {i < index ? 100 : i === index ? Math.min(100, (ecoule / duree) * 100) : 0}%"></span></span>
      {/each}
    </div>
    <div class="fil">
      <p class="ou">Chapitre {film.numero} sur {film.total} · {film.titre}</p>
      <button type="button" class="fermer" onclick={auFermer} aria-label="Fermer le conférencier">✕</button>
    </div>
    <ol class="escales" aria-label="Les escales du chapitre">
      {#each film.escales as escale, i (i)}
        <li class:ici={i === escaleCourante} class:passee={i < escaleCourante} aria-current={i === escaleCourante ? "step" : undefined}>
          <PastilleDIle ile={ILE[escale.ile] ?? null} taille={i === escaleCourante ? 26 : 18} />
          <span class="nom">{escale.nom}</span>
        </li>
      {/each}
    </ol>
  </header>

  <main class="ecran" aria-live="polite">
    {#key index}
      {#if fini}
        <div class="plan fin">
          <p class="intitule">Fin du chapitre {film.numero}</p>
          <h2 class="bd">{film.titre}</h2>
          <div class="choix">
            {#if film.suivant}
              <button type="button" class="principal" onclick={() => auSuivant(film.suivant.cle)}>Chapitre suivant : {film.suivant.titre}</button>
            {:else}
              <p class="texte">C'était le dernier chapitre du parcours.</p>
            {/if}
            <button type="button" class="second" onclick={() => { aller(0); enLecture = true; }}>Revoir le film</button>
            <button type="button" class="second" onclick={auFermer}>Revenir au chapitre</button>
          </div>
        </div>
      {:else if plan.genre === "ouverture"}
        <div class="plan ouverture">
          <p class="numero bd">{film.numero}<span>/{film.total}</span></p>
          <h2 class="bd">{plan.titre}</h2>
          {#if plan.texte}<p class="texte grand">{plan.texte}</p>{/if}
          <p class="duree">{film.plans.length} plans · environ {minutes(dureeDuFilm(film))} min</p>
        </div>
      {:else if plan.genre === "escale"}
        <div class="plan escale">
          <PastilleDIle ile={ILE[plan.ile] ?? null} taille={84} />
          <div class="mots">
            <p class="intitule">{plan.intitule}</p>
            <h2 class="bd">{plan.titre}</h2>
            <p class="sous">{plan.etapes.length > 1 ? `On y joue ${plan.etapes.length} étapes :` : "On y joue une étape :"}</p>
            <ol class="etapes">
              {#each plan.etapes as titre, i (i)}<li>{titre}</li>{/each}
            </ol>
          </div>
        </div>
      {:else if plan.genre === "histoire"}
        <div class="plan histoire">
          <div class="carte"><CarteDuJeu carte={plan.carte} figure={figures?.[plan.etape] ?? null} taille="petite" /></div>
          <div class="mots">
            <p class="intitule">{plan.intitule}</p>
            <h2>{plan.titre}</h2>
            <p class="texte grand">{plan.texte}</p>
          </div>
        </div>
      {:else}
        <div class="plan aparte">
          <div class="traversee" aria-hidden="true">
            <PastilleDIle ile={ILE[plan.ile] ?? null} taille={52} />
            <span class="fleche">⟶</span>
            <PastilleDIle ile={plan.versIle ? ILE[plan.versIle.ile] ?? null : null} taille={52} />
          </div>
          <p class="intitule">{plan.intitule}{plan.versIle ? ` · vers « ${plan.versIle.nom} »` : ""}</p>
          <h2>{plan.titre}</h2>
          <p class="texte grand">{plan.texte}</p>
        </div>
      {/if}
    {/key}
  </main>

  <footer class="commandes">
    <button type="button" onclick={() => aller(index - 1)} disabled={index === 0} aria-label="Plan précédent">◀</button>
    <button type="button" class="lecture" onclick={basculer} aria-label={fini ? "Revoir le film" : enLecture ? "Mettre en pause" : "Reprendre"}>{fini ? "↺" : enLecture ? "❚❚" : "▶"}</button>
    <button type="button" onclick={() => aller(index + 1)} disabled={fini} aria-label="Plan suivant">▶▶</button>
  </footer>
</div>

<style>
  .salle {
    position: fixed;
    inset: 0;
    z-index: 50;
    display: flex;
    flex-direction: column;
    background: radial-gradient(ellipse at 50% 30%, #2a3557 0%, #141a2c 75%);
    color: #f4efe3;
  }
  .bd { font-family: "Bangers", Impact, sans-serif; font-weight: 400; letter-spacing: 1px; }

  /* Le fil, en haut. */
  .haut { padding: calc(8px + env(safe-area-inset-top)) 14px 6px; display: grid; gap: 6px; }
  .traits { display: flex; gap: 3px; }
  .trait { flex: 1; height: 4px; border-radius: 2px; background: rgb(255 255 255 / 0.22); overflow: hidden; }
  .plein { display: block; height: 100%; background: #f2b705; }
  .fil { display: flex; align-items: center; gap: 10px; }
  .ou { flex: 1; margin: 0; font-size: 14px; opacity: 0.85; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .fermer { width: 40px; height: 40px; border-radius: 20px; border: 2px solid rgb(255 255 255 / 0.5); background: transparent; color: inherit; font-size: 18px; }
  .escales { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; }
  .escales li { display: flex; align-items: center; gap: 2px; opacity: 0.45; font-size: 12px; }
  .escales li.passee { opacity: 0.7; }
  .escales li.ici { opacity: 1; font-weight: 700; font-size: 13px; }
  /* Seul le nom de l'île où l'on est se lit à l'écran ; les autres restent pour les lecteurs d'écran. */
  .escales li:not(.ici) .nom { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

  /* L'écran : un plan à la fois. */
  .ecran { flex: 1; min-height: 0; overflow-y: auto; display: grid; place-items: center; padding: 10px 18px; }
  .plan { width: 100%; max-width: 860px; display: grid; gap: 12px; justify-items: center; text-align: center; animation: apparaitre 0.45s ease-out; }
  @keyframes apparaitre { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .plan { animation: none; } }
  h2 { margin: 0; font-size: 24px; line-height: 1.2; }
  h2.bd { font-size: 40px; line-height: 1; }
  .intitule { margin: 0; font-size: 13px; text-transform: uppercase; letter-spacing: 1.5px; color: #f2b705; }
  .texte { margin: 0; line-height: 1.55; max-width: 62ch; }
  .texte.grand { font-size: 19px; }
  .sous, .duree { margin: 0; opacity: 0.75; font-size: 14px; }

  .numero { margin: 0; font-size: 72px; line-height: 1; color: #f2b705; }
  .numero span { font-size: 32px; opacity: 0.7; }

  .escale { grid-template-columns: auto 1fr; align-items: center; text-align: left; justify-items: start; gap: 18px; }
  .escale .mots { display: grid; gap: 6px; }
  .etapes { margin: 0; padding-left: 22px; display: grid; gap: 3px; font-size: 17px; }

  .histoire { grid-template-columns: minmax(170px, 260px) 1fr; align-items: center; text-align: left; justify-items: start; gap: 22px; }
  .histoire .carte { width: 100%; }
  .histoire .mots { display: grid; gap: 8px; }

  .traversee { display: flex; align-items: center; gap: 12px; }
  .fleche { font-size: 34px; color: #f2b705; }

  .fin .choix { display: grid; gap: 10px; justify-items: center; }
  .principal, .second { min-height: 46px; padding: 0 20px; border-radius: 23px; font: inherit; font-weight: 700; }
  .principal { border: none; background: #f2b705; color: #141210; }
  .second { border: 2px solid rgb(255 255 255 / 0.55); background: transparent; color: inherit; }

  /* Les commandes, en bas. */
  .commandes { display: flex; justify-content: center; gap: 18px; padding: 8px 14px calc(12px + env(safe-area-inset-bottom)); }
  .commandes button { width: 54px; height: 54px; border-radius: 27px; border: 2px solid rgb(255 255 255 / 0.55); background: transparent; color: inherit; font-size: 17px; }
  .commandes button.lecture { width: 64px; height: 64px; border-radius: 32px; border: none; background: #f2b705; color: #141210; font-size: 20px; }
  .commandes button:disabled { opacity: 0.3; }

  /* Sur un téléphone tenu droit : la carte au-dessus du texte. */
  @media (max-width: 640px) {
    h2.bd { font-size: 32px; }
    .texte.grand { font-size: 17px; }
    .escale, .histoire { grid-template-columns: 1fr; justify-items: center; text-align: center; }
    .histoire .carte { width: min(200px, 55vw); }
    .etapes { padding-left: 0; list-style-position: inside; }
  }
</style>
