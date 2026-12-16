<!--
  LA RÉVISION : UNE CARTE, PUIS LA SUIVANTE
  =========================================
  (16 décembre 2026, REVISION.md § 4, tranche A2.) Derrière le bouton « Revoir » de la porte
  « Réviser ». Les cartes du jour passent une par une :

    1. LE RECTO, comme dans l'album. La question, c'est la carte elle-même : « Qu'est-ce que
       cette carte dit ? ». L'enfant répond dans sa tête, puis touche « Retourner ».
    2. LE VERSO : la règle. L'enfant dit lui-même s'il savait, avec l'un de trois boutons.
       Personne ne vérifie : ce n'est pas un exercice, c'est une mémoire.
    3. LA SUITE : le fait est noté dans le journal, et une ligne dit quand on reverra la
       carte, sans juger. Puis la carte suivante, ou « C'est tout pour aujourd'hui. »

      <Revision auRevenir={…} />

  CE QUE CET ÉCRAN NE FAIT PAS : ni score, ni série, ni compteur de retard, ni couleur de
  jugement. Quitter au milieu ne perd rien : les cartes pas encore revues restent dues.

  LA CARTE est celle de l'album (CarteDeLOcean), posée comme une image : son recto, puis son
  verso. Le retournement est le sien ; cet écran n'ajoute aucune animation.
  Une carte posée comme une image est cachée aux lecteurs d'écran : c'est à cet écran de
  dire ce qu'elle porte (le paragraphe « pour-lecteur », invisible à l'œil).

  LA BOÎTE (boite.js) calcule tout : quelles cartes sont dues, et quand on reverra chacune.
-->
<script>
  import { onMount } from "svelte";
  import CarteDeLOcean from "../composants/CarteDeLOcean.svelte";
  import { journal } from "../lib/journal.svelte.js";
  import { depot } from "../lib/depot.svelte.js";
  import { SU, A_MOITIE, OUBLIE } from "../lib/journal.js";
  import { carteDeLEtape, cartesGagnees } from "../ocean/ocean.js";
  import { cartesDuJour, etatDeLaCarte, phraseDeLaSuite } from "./boite.js";

  let {
    auRevenir,   // la fonction à appeler pour revenir à l'accueil
  } = $props();

  // Les trois réponses, dans l'ordre où on les pose. Trois boutons sobres, de même taille.
  const REPONSES = [
    { resultat: SU, mots: "Je savais" },
    { resultat: A_MOITIE, mots: "À moitié" },
    { resultat: OUBLIE, mots: "Je ne savais plus" },
  ];

  // Les cartes de la séance : celles qui sont dues à l'ouverture de l'écran. La liste est
  // prise UNE fois : elle ne bouge pas pendant qu'on révise, même si le journal change.
  const aRevoir = cartesDuJour(journal.faits, cartesGagnees(journal.etapes), new Date());
  let rang = $state(0);              // la carte qu'on regarde : 0 pour la première
  let retournee = $state(false);     // voit-on son verso ?
  let suite = $state(null);          // après la réponse : la phrase qui dit quand on la reverra

  let carte = $derived(rang < aRevoir.length ? carteDeLEtape(aRevoir[rang]) : null);
  let derniere = $derived(rang >= aRevoir.length - 1);

  // Les dessins des cartes pèsent lourd : on ne les charge que si cet écran s'ouvre, comme
  // le fait l'océan. Les dégradés dont ils se servent sont posés une fois dans la page.
  let figures = $state(null);
  let degrades = $state("");
  onMount(() => {
    import("../ocean/figures.js").then((module) => {
      figures = module.FIGURES;
      degrades = module.DEGRADES;
    });
  });
  let blocDesDegrades = $derived(`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${degrades}</defs></svg>`);

  // L'enfant a répondu : on note le fait, puis on lit dans le journal quand on reverra la carte.
  function repondre(resultat) {
    journal.noterUneRevision(carte.etape, resultat);
    suite = phraseDeLaSuite(etatDeLaCarte(journal.faits, carte.etape, new Date()));
    // La révision part tout de suite dans le compte de l'enfant (tranche A4, 16/12/2026).
    // Sans cela, elle attendait qu'il repasse par la carte ou rouvre le jeu : la page du
    // parent avait du retard. Sans réseau, rien ne se perd : le fait part au retour.
    depot.deposer();
  }

  function carteSuivante() {
    rang += 1;
    retournee = false;
    suite = null;
    window.scrollTo(0, 0);
  }
</script>

<!-- Ce code vient de figures.js, donc du programme lui-même : on a le droit de le poser tel quel. -->
{@html blocDesDegrades}

<div class="revision">
  <header class="barre">
    <button type="button" class="petit-bouton" onclick={auRevenir}>← Accueil</button>
    <h1>Tes cartes du jour</h1>
  </header>

  <main class="page">
    {#if carte === null}
      <!-- On est arrivé ici sans carte à revoir (une adresse tapée à la main, par exemple). -->
      <p class="tout">Rien à revoir aujourd'hui. Reviens demain.</p>
    {:else}
      <!-- La consigne ne vaut que devant le recto. Une fois la carte retournée, elle est
           cachée mais garde sa place : la carte ne saute pas d'une ligne. -->
      <p class="consigne" class:passee={retournee} aria-hidden={retournee ? "true" : undefined}>Qu'est-ce que cette carte dit ? Dis-le dans ta tête, puis retourne-la.</p>

      <!-- {#key} : une carte neuve à chaque carte, pour que la suivante arrive de face,
           sans se retourner sous les yeux. -->
      {#key carte.etape}
        <div class="la-carte">
          <CarteDeLOcean {carte} figure={figures?.[carte.etape] ?? null} {retournee} />
        </div>
      {/key}
      <!-- Pour les lecteurs d'écran : ce que la face visible porte. -->
      <p class="pour-lecteur">
        {#if retournee}Carte « {carte.titre} », verso. La règle : {carte.regle}{:else}Carte « {carte.titre} », recto. {carte.competence}{/if}
      </p>

      {#if !retournee}
        <button type="button" class="bouton-principal" onclick={() => (retournee = true)}>Retourner</button>
      {:else if suite === null}
        <div class="reponses">
          {#each REPONSES as reponse (reponse.resultat)}
            <button type="button" class="reponse" data-resultat={reponse.resultat} onclick={() => repondre(reponse.resultat)}>{reponse.mots}</button>
          {/each}
        </div>
        <!-- Ce que le testeur-élève a montré le 16/12/2026 : sans cette ligne, on n'apprenait
             qu'APRÈS avoir répondu que le bouton choisi décide du retour de la carte. -->
        <p class="a-quoi-ca-sert">Ton choix décide quand la carte revient.</p>
      {:else}
        <!-- aria-live : un lecteur d'écran lit la phrase dès qu'elle arrive. -->
        <div class="suite" aria-live="polite">
          <p>{suite}</p>
          {#if derniere}
            <p class="tout">C'est tout pour aujourd'hui.</p>
          {:else}
            <button type="button" class="bouton-principal" onclick={carteSuivante}>Carte suivante</button>
          {/if}
        </div>
      {/if}
    {/if}
  </main>
</div>

<style>
  .revision { min-height: 100vh; display: flex; flex-direction: column; background: var(--fond); }
  /* La même barre que les chapitres (Chapitres.svelte). */
  .barre { display: flex; align-items: center; gap: 10px; padding: calc(10px + env(safe-area-inset-top)) 16px 10px 16px; background: var(--carte); border-bottom: 1px solid var(--trait); }
  .barre h1 { flex: 1; margin: 0; font-size: 19px; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .petit-bouton { display: inline-flex; align-items: center; min-height: 44px; padding: 0 14px; border: 2px solid var(--action); border-radius: 22px; background: transparent; color: var(--action); font: inherit; font-size: 15px; font-weight: 600; white-space: nowrap; }

  .page { width: 100%; max-width: 460px; margin: 0 auto; padding: 12px 16px 28px; display: grid; gap: 12px; }
  .consigne { margin: 0; font-size: 15px; line-height: 1.4; color: var(--encre-douce); }
  .consigne.passee { visibility: hidden; }
  /* La carte prend la largeur de l'écran, sans dépasser sa taille de l'album. Sur un
     téléphone couché ou petit, sa hauteur est bornée pour que les boutons restent visibles :
     0.714 est le rapport de la carte, 800 sur 1120. */
  .la-carte { width: min(100%, calc((100vh - 300px) * 0.714)); min-width: 220px; margin: 0 auto; }

  .reponses { display: grid; gap: 8px; }
  /* Trois boutons sobres, de même taille : pas de vert ni de rouge, personne ne juge. */
  .reponse { min-height: 48px; padding: 0 12px; border: 2px solid var(--encre-douce); border-radius: 24px; background: var(--carte); color: var(--encre); font: inherit; font-size: 16px; font-weight: 600; }
  /* Sur un écran large, les trois tiennent côte à côte. */
  @media (min-width: 560px) {
    .reponses { grid-template-columns: repeat(3, 1fr); }
  }

  .a-quoi-ca-sert { margin: 0; font-size: 14px; line-height: 1.4; color: var(--encre-douce); text-align: center; }

  .suite { display: grid; gap: 10px; }
  .suite p { margin: 0; font-size: 17px; line-height: 1.4; text-align: center; }
  .tout { margin: 0; font-size: 17px; font-weight: 700; text-align: center; }

  /* Lu par les lecteurs d'écran, invisible à l'œil. */
  .pour-lecteur { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
</style>
