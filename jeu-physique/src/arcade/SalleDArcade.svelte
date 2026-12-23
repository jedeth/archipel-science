<!--
  LA SALLE D'ARCADE : LE LIEU
  ===========================
  V2-E·b·1 (23 décembre 2026, PROCHAINE-TRANCHE.md). Un lieu du jeu où l'on CHOISIT de jouer la partie
  bonus des astéroïdes. On y entre de deux façons, aucune imposée :
    · depuis le monde (la pastille « Salle d'arcade », monde/LeMonde.svelte) ou depuis « Aujourd'hui »,
      ou par l'adresse « #arcade » : <SalleDArcade auQuitter={…} /> ; l'accueil de la salle dit la règle
      et le record, et l'on touche « Jouer » ;
    · par l'invitation de « Ma séance », après 15 bonnes réponses d'affilée (puis 30, 45…) : la séance
      l'ouvre par-dessus elle, <SalleDArcade enSeance auQuitter={…} />, la partie commence tout de suite,
      et « Revenir à ma séance » la retrouve où on l'avait laissée.

  SANS SANCTION. Rien ne se perd : pas de verrou, pas de chrono qui compte ailleurs, et la partie ne
  touche à aucune fenêtre de maîtrise (elle ne lit ni n'écrit la progression : arcade.test.js le
  vérifie). Le seul enjeu est le RECORD, le meilleur score de la salle, relu dans le journal du jeu (le
  fait « partie-arcade », noté à la fin de chaque partie). Pas de compagnon ici : le repère neutre qui
  remplacera le dragon est la tranche d'après (E·b·2).
-->
<script>
  import Asteroides from "./Asteroides.svelte";
  import { gabaritsDeLArcade, recordDansLeJournal, surDUnePartie, REGLAGES } from "./arcade.js";
  import { journal } from "../lib/journal.svelte.js";
  import { depot } from "../lib/depot.svelte.js";
  import { onMount } from "svelte";
  import { salleDArcade } from "./salle-ouverte.svelte.js";

  // La salle dit qu'elle est ouverte : App.svelte cache la calculatrice, même par-dessus « Ma séance ».
  onMount(() => {
    salleDArcade.ouvertes += 1;
    return () => { salleDArcade.ouvertes -= 1; };
  });

  // auQuitter : revenir d'où l'on vient ; enSeance : ouverte par l'invitation de « Ma séance ».
  // etapeDeDepart : l'adresse « #arcade-<graine> » rejoue un tirage (pour les bancs), sinon null.
  let { auQuitter, enSeance = false, etapeDeDepart = null } = $props();

  // La classe arrive avec la synchronisation, un instant après l'ouverture : la liste la suit.
  let gabarits = $derived(gabaritsDeLArcade(depot.vue.classe));
  const graine = /^\d{1,10}$/.test(etapeDeDepart ?? "") ? Number(etapeDeDepart) : null;

  // « accueil » (la règle, le record, Jouer), « partie », « fin ».
  let ecran = $state(enSeance && gabarits.length > 0 ? "partie" : "accueil");
  let parties = $state(0);            // pour repartir d'une partie neuve à « Rejouer »
  let fin = $state(null);             // { score, questions, nouveauRecord, erreurs }

  let record = $derived(recordDansLeJournal(journal.faits, journal.joueur));

  function jouer() {
    fin = null;
    parties += 1;
    ecran = "partie";
    window.scrollTo(0, 0);
  }

  // La partie est finie : le journal la retient (c'est tout ce qu'elle écrit), et l'on dit le score.
  function auFin(partie) {
    const avant = record;
    journal.noterUnePartieDArcade(surDUnePartie(partie));
    const erreurs = Object.values(partie.erreurs).reduce((s, n) => s + n, 0);
    fin = { score: partie.score, questions: partie.questions, nouveauRecord: partie.score > avant && partie.score > 0, erreurs };
    ecran = "fin";
  }
</script>

<div class="salle" data-salle-d-arcade data-ecran={ecran}>
  <header class="barre">
    <button type="button" class="petit-bouton" onclick={auQuitter}>{enSeance ? "← Ma séance" : "← Quitter"}</button>
    <h1>La salle d'arcade</h1>
  </header>

  <main class="contenu">
    {#if gabarits.length === 0}
      <section class="carton">
        <p class="mot">La salle d'arcade n'a pas encore de partie pour ta classe. Elle viendra.</p>
        <button type="button" class="bouton-principal" onclick={auQuitter}>Revenir</button>
      </section>
    {:else if ecran === "accueil"}
      <section class="carton">
        <h2>Les astéroïdes</h2>
        <p class="mot">Un calcul s'affiche avec sa réponse à trous. Des astéroïdes descendent, chacun porte un morceau de réponse : touche le bon pour chaque trou, dans l'ordre.</p>
        <p class="mot">Les autres sont des pièges, les erreurs qu'on fait souvent : un piège coûte une vie et te dit laquelle c'était. Au bout de {REGLAGES.VIES} pièges, la partie s'arrête. Ça accélère à mesure que tu réussis.</p>
        <p class="mot doux">C'est un jeu : rien ne se perd, seul ton record peut monter.</p>
        <p class="record-actuel" data-arcade-record>{record > 0 ? `Ton record : ${record}` : "Pas encore de record."}</p>
        <button type="button" class="bouton-principal" onclick={jouer}>Jouer</button>
      </section>
    {:else if ecran === "partie"}
      {#key parties}
        <Asteroides {gabarits} {record} {auFin} {graine} />
      {/key}
    {:else if fin}
      <section class="carton" data-arcade-fin>
        <h2>{fin.score} points</h2>
        {#if fin.nouveauRecord}
          <p class="nouveau" data-arcade-nouveau-record>Nouveau record !</p>
        {:else if record > 0}
          <p class="mot">Ton record : {record}.</p>
        {/if}
        <p class="mot">{fin.questions === 0 ? "Aucun calcul complété cette fois." : fin.questions === 1 ? "Un calcul complété." : `${fin.questions} calculs complétés.`} Rien n'est perdu : c'était un bonus.</p>
        <button type="button" class="bouton-principal" onclick={jouer}>Rejouer</button>
        <button type="button" class="secondaire" onclick={auQuitter}>{enSeance ? "Revenir à ma séance" : "Revenir"}</button>
      </section>
    {/if}
  </main>
</div>

<style>
  .salle { display: flex; flex-direction: column; min-height: 100vh; background: var(--fond); }
  .barre { display: flex; align-items: center; gap: 10px; padding: calc(10px + env(safe-area-inset-top)) 16px 10px 16px; background: var(--carte); border-bottom: 1px solid var(--trait); }
  .barre h1 { flex: 1; margin: 0; font-size: 18px; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .petit-bouton { display: inline-flex; align-items: center; min-height: 44px; padding: 0 14px; border: 2px solid var(--action); border-radius: 22px; background: transparent; color: var(--action); font: inherit; font-size: 15px; font-weight: 600; white-space: nowrap; }
  .contenu { max-width: 560px; width: 100%; margin: 0 auto; padding: 14px 16px 28px; box-sizing: border-box; }
  .carton { display: grid; gap: 10px; }
  .carton h2 { margin: 4px 0 0; font-size: 26px; }
  .mot { margin: 0; line-height: 1.5; }
  .doux { color: var(--encre-douce); }
  .record-actuel { margin: 4px 0; font-size: 18px; font-weight: 800; }
  .nouveau { margin: 0; font-size: 20px; font-weight: 800; color: #0b6e4f; }
  .secondaire { min-height: 44px; border: 2px solid var(--action); border-radius: 22px; background: transparent; color: var(--action); font: inherit; font-weight: 600; }
</style>
