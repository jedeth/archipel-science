<!--
  « AUJOURD'HUI » : L'ÉCRAN DE LA JOURNÉE (18 décembre 2026, V2-C, premier pas)
  ============================================================================
  PROCHAINE-TRANCHE.md du 18/12 à 15 h 30, partie C ; V2-PLAN-DE-REFONTE.md § 3.1. En ouvrant le jeu, un
  enfant trouve sa journée, composée pour lui par src/seance/aujourdhui.js :
    - en haut, la date et une ligne neutre (sans prénom) ;
    - DÉCOUVRIR : la prochaine étape de son parcours (sa nature, son île, son titre), et « Commencer » ;
    - S'ENTRAÎNER : « Ma séance », sur la compétence la plus fragile du moment (ou, avant la 2nde, la
      porte « S'entraîner » des chapitres) ;
    - REVOIR : les cartes dues, trois au plus, en vignettes ; un toucher ouvre la révision. Rien si
      aucune n'est due ;
    - le devoir, en bas, seulement s'il y en a un (jamais pour ce premier pas) ;
    - les TROIS LIEUX : Aujourd'hui, Le monde (les portes, la carte, l'océan : rien n'est retiré),
      Mon album (l'album unifié des cartes gagnées, album/MonAlbum.svelte, depuis le 19 décembre 2026).

      <AujourdHui classe={…} comptes={…} auOuvrir={(etape) => …} auSeance={…} auEntrainer={…}
                  auMonde={…} auAlbum={…} auAncienAccueil={…} />

  NI SCORE, NI VERROU, NI CHRONO : tout se propose, rien ne s'impose. Aucune animation.
  LA DISCIPLINE DU JOUR (maths ou physique-chimie, un jour sur deux) est retenue dans le carnet du
  navigateur ({ jour, discipline }) : le même jour, la journée ne change pas quand on revient.
-->
<script>
  import "../polices/polices-brique.css";
  import { journeeDe, jourLocal } from "../seance/aujourdhui.js";
  import { progression } from "../lib/progression.svelte.js";
  import { journal } from "../lib/journal.svelte.js";
  import { carteDeLEtape } from "../ocean/ocean.js";
  import CarteDuJeu from "../composants/CarteDuJeu.svelte";
  import Revision from "../revision/Revision.svelte";

  let {
    classe = null,          // la classe de l'enfant (« 2nde », « 4e »…), ou null
    comptes = {},           // les comptes de l'hôte, compétence par compétence (hote.lecture.comptes)
    devoir = null,          // le devoir posé par le parent : null pour ce premier pas
    auOuvrir,               // (etape) => … : ouvre une étape, comme depuis la carte
    auSeance,               // ouvre « Ma séance »
    auEntrainer,            // ouvre la porte « S'entraîner » (les chapitres)
    auMonde,                // ouvre « Le monde » : l'ancien accueil, ses portes, la carte, l'océan
    auAlbum,                // ouvre « Mon album » : l'album unifié des cartes gagnées
    auAncienAccueil = null, // revient à l'ancien accueil, le temps de la bascule (null : pas de lien)
  } = $props();

  // ---- Ce que l'écran a retenu : la discipline du jour ------------------------------------
  const CLE = "jeu-physique:aujourd-hui:v1";
  function lireLaVeille() {
    try { const v = JSON.parse(window.localStorage.getItem(CLE)); return v && typeof v.jour === "string" ? v : null; } catch { return null; }
  }
  function retenir(jour, discipline) {
    try { window.localStorage.setItem(CLE, JSON.stringify({ jour, discipline })); } catch { /* sans carnet, l'alternance repart chaque jour des maths */ }
  }

  // ---- La journée, composée à l'ouverture de l'écran, et RECOMPOSÉE quand ce qu'elle lit arrive -----
  // (20 décembre 2026, pré-version V2 : trouvé par essais/pre-version.py.) Composée une seule fois, elle
  // l'était souvent AVANT la première synchronisation : la classe de l'enfant arrive avec elle, un instant
  // après l'ouverture (depot.vue.classe, null jusque-là). Un élève de 2nde recevait alors la journée d'un
  // enfant sans classe, la suite de la carte (« Le lustre de Pise »), jusqu'à sa prochaine visite. De même,
  // un « parcours effacé » reçu du serveur (la case « Repartir de zéro » de la page du parent) ne se voyait
  // qu'à la visite suivante. La journée suit donc la classe, les étapes, le journal et les comptes ; l'heure
  // et la veille, elles, sont lues une fois : le même jour, la discipline reste la même (disciplineDuJour).
  const maintenant = new Date();
  const veille = lireLaVeille();
  const journee = $derived(journeeDe({ classe }, {
    traverses: progression.traverses, faits: journal.faits, comptes: comptes ?? {}, maintenant, devoir,
    hier: veille, dernier: progression.dernier,
  }));
  $effect(() => { if (journee.discipline !== null) retenir(jourLocal(maintenant), journee.discipline); });

  // La date, à la française : « Jeudi 18 décembre ».
  const date = maintenant.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const laDate = date.charAt(0).toUpperCase() + date.slice(1);

  // Les cartes à revoir, et leurs dessins, chargés seulement s'il y en a (ils pèsent lourd), une fois.
  const aRevoir = $derived(journee.revisions.map(carteDeLEtape).filter(Boolean));
  let figures = $state(null);
  let degrades = $state("");
  let dessinsDemandes = false;
  $effect(() => {
    if (aRevoir.length === 0 || dessinsDemandes) return;
    dessinsDemandes = true;
    import("../ocean/figures.js").then((module) => { figures = module.FIGURES; degrades = module.DEGRADES; });
  });
  let blocDesDegrades = $derived(`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${degrades}</defs></svg>`);

  let enRevision = $state(false);
  function revoir() { enRevision = true; window.scrollTo(0, 0); }
</script>

{#if enRevision}
  <Revision auRevenir={() => { enRevision = false; window.scrollTo(0, 0); }} />
{:else}
  <!-- Les dégradés des anciennes cartes, posés une fois dans la page (le dessin vient du programme). -->
  {@html blocDesDegrades}
  <div class="aujourdhui">
    <header>
      <p class="date">{laDate}</p>
      <h1>Ta journée</h1>
      <p class="ligne">Une chose à découvrir, une à travailler, quelques cartes à revoir. Rien n'est obligatoire.</p>
    </header>

    <!-- DÉCOUVRIR -->
    <section class="bloc decouvrir" aria-labelledby="titre-decouvrir">
      <h2 id="titre-decouvrir">Découvrir</h2>
      {#if journee.decouverte}
        {@const d = journee.decouverte}
        <div class="etape" style:--ile={d.couleur ?? "var(--action)"} style:--nature={d.nature?.couleur ?? "var(--encre-douce)"}>
          <p class="ile">{d.nomDeLIle}</p>
          <p class="titre">{d.titre}</p>
          {#if d.nature}<p class="nature"><span aria-hidden="true">{d.nature.icone}</span> {d.nature.nom}</p>{/if}
          <button type="button" class="principal" onclick={() => auOuvrir(d.etape)}>Commencer</button>
        </div>
      {:else}
        <p class="vide">Ton parcours est entièrement découvert. Le monde garde toutes ses îles ouvertes.</p>
        <button type="button" class="secondaire" onclick={auMonde}>Aller dans le monde</button>
      {/if}
    </section>

    <!-- S'ENTRAÎNER -->
    <section class="bloc entrainer" aria-labelledby="titre-entrainer">
      <h2 id="titre-entrainer">S'entraîner</h2>
      {#if journee.entrainement.sorte === "seance"}
        <p class="texte">Ma séance : dix exercices choisis pour toi. Aujourd'hui, elle insiste sur <strong>{journee.entrainement.nom.charAt(0).toLowerCase() + journee.entrainement.nom.slice(1)}</strong>.</p>
        <button type="button" class="principal" onclick={auSeance}>Lancer ma séance</button>
      {:else}
        <p class="texte">Les séries de tes chapitres, à ton rythme.</p>
        <button type="button" class="principal" onclick={auEntrainer}>Choisir une série</button>
      {/if}
    </section>

    <!-- REVOIR : seulement s'il y a des cartes dues. -->
    {#if aRevoir.length > 0}
      <section class="bloc revoir" aria-labelledby="titre-revoir">
        <h2 id="titre-revoir">Revoir</h2>
        <ul class="vignettes">
          {#each aRevoir as carte (carte.etape)}
            <li>
              <button type="button" class="vignette" onclick={revoir} aria-label={"Revoir la carte « " + carte.titre + " »"}>
                <CarteDuJeu {carte} figure={figures?.[carte.etape] ?? null} taille="vignette" />
              </button>
            </li>
          {/each}
        </ul>
        <p class="texte">{aRevoir.length === 1 ? "Une carte revient aujourd'hui." : aRevoir.length + " cartes reviennent aujourd'hui."} Jamais obligé : tu peux {aRevoir.length === 1 ? "la garder" : "les garder"} pour demain.</p>
        <button type="button" class="secondaire" onclick={revoir}>Revoir</button>
      </section>
    {/if}

    <!-- LE DEVOIR : seulement s'il y en a un (jamais pour ce premier pas). -->
    {#if journee.devoir}
      <section class="bloc devoir" aria-labelledby="titre-devoir">
        <h2 id="titre-devoir">Le devoir</h2>
        <p class="texte">{journee.devoir.titre}</p>
      </section>
    {/if}

    <!-- LES TROIS LIEUX : des liens vers ce qui existe. -->
    <nav class="lieux" aria-label="Les lieux">
      <span class="lieu actif" aria-current="page">Aujourd'hui</span>
      <button type="button" class="lieu" onclick={auMonde}>Le monde</button>
      <button type="button" class="lieu" onclick={auAlbum}>Mon album</button>
    </nav>

    {#if auAncienAccueil}
      <p class="ancien"><button type="button" class="lien" onclick={auAncienAccueil}>Revenir à l'ancien accueil</button></p>
    {/if}
  </div>
{/if}

<style>
  .aujourdhui {
    display: grid; gap: 18px; max-width: 620px; margin: 0 auto; padding: calc(20px + env(safe-area-inset-top)) 16px 32px;
    font-family: "Literata", Georgia, serif; color: var(--encre);
  }
  header { display: grid; gap: 4px; }
  .date { margin: 0; font-family: "Bricolage Grotesque", system-ui, sans-serif; font-weight: 600; font-size: 15px; letter-spacing: 0.02em; color: var(--encre-douce); }
  h1 { margin: 0; font-family: "Bricolage Grotesque", system-ui, sans-serif; font-weight: 800; font-size: 34px; line-height: 1.05; }
  .ligne { margin: 4px 0 0; font-size: 16px; line-height: 1.45; color: var(--encre-douce); }

  .bloc { display: grid; gap: 10px; padding: 16px 16px 18px; border: 2px solid var(--trait); border-radius: 18px; background: var(--carte); }
  h2 { margin: 0; font-family: "Bricolage Grotesque", system-ui, sans-serif; font-weight: 800; font-size: 14px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--encre-douce); }
  .texte, .vide { margin: 0; font-size: 16px; line-height: 1.45; }

  /* La carte de la découverte : la couleur de l'île en liseré, la nature dans sa couleur. */
  .etape { display: grid; gap: 6px; padding: 14px 14px 16px; border-left: 8px solid var(--ile); border-radius: 12px; background: color-mix(in srgb, var(--ile) 8%, var(--carte)); }
  .ile { margin: 0; font-family: "Bricolage Grotesque", system-ui, sans-serif; font-weight: 700; font-size: 14px; color: color-mix(in srgb, var(--ile) 75%, var(--encre)); text-transform: uppercase; letter-spacing: 0.04em; }
  .titre { margin: 0; font-family: "Bricolage Grotesque", system-ui, sans-serif; font-weight: 800; font-size: 26px; line-height: 1.1; }
  .nature { margin: 0; font-family: "Bricolage Grotesque", system-ui, sans-serif; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 0.04em; color: color-mix(in srgb, var(--nature) 80%, var(--encre)); }
  .etape .principal { justify-self: start; margin-top: 6px; }

  .principal, .secondaire { justify-self: start; min-height: 44px; padding: 9px 20px; border-radius: 999px; font-family: "Bricolage Grotesque", system-ui, sans-serif; font-size: 16px; font-weight: 700; cursor: pointer; }
  .principal { border: 2px solid var(--action); background: var(--action); color: #ffffff; }
  .secondaire { border: 2px solid var(--action); background: transparent; color: var(--action); }

  /* Les trois vignettes, côte à côte ; chacune ouvre la révision. */
  .vignettes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 0; padding: 0; list-style: none; }
  .vignette { display: block; width: 100%; padding: 0; border: none; background: none; cursor: pointer; border-radius: 10px; }

  /* Les trois lieux : des boutons sobres, celui où l'on est en premier, marqué. */
  .lieux { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding-top: 6px; border-top: 2px solid var(--trait); }
  .lieu { display: grid; place-items: center; min-height: 48px; padding: 6px; border: 2px solid var(--trait); border-radius: 14px; background: var(--carte); color: var(--action); font-family: "Bricolage Grotesque", system-ui, sans-serif; font-size: 15px; font-weight: 700; cursor: pointer; }
  .lieu.actif { border-color: var(--action); background: color-mix(in srgb, var(--action) 12%, var(--carte)); color: var(--encre); cursor: default; }
  .ancien { margin: 0; text-align: center; }
  .lien { padding: 8px; border: none; background: none; color: var(--encre-douce); font: inherit; font-size: 14px; text-decoration: underline; cursor: pointer; }

  button:focus-visible { outline: 3px solid var(--action); outline-offset: 2px; }
</style>
