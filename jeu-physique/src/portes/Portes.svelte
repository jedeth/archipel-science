<!--
  LES TROIS PORTES
  ================
  La première page de l'application (14 décembre 2026, étape 4 du plan de l'Olympiade de
  seconde) : trois portes, Explorer (la carte, l'océan, la recherche), S'entraîner (l'Olympiade,
  chapitre par chapitre, et le repère), Réviser (le cours de chaque chapitre, tiré des cartes).
  Et, en dessous, le chemin le plus court : reprendre la carte où on l'avait laissée.
  Depuis le 10 décembre 2026 (tranche E2), une quatrième porte, en premier : « Ma séance », dix
  exercices de vecteurs choisis par l'engin d'après ce que l'élève sait déjà (src/seance/).
  « seance » (vrai par défaut) dit si elle apparaît : pas pour une classe d'avant la 2nde
  (seanceConvient, dans src/seance/seance.js ; Saul est en 4e).
  « programme » (25 décembre 2026) : le nom du programme de l'entraînement du jour, le même qu'« Aujourd'hui »
  (entrainementDuJour, dans src/seance/aujourdhui.js : « les puissances », « la course aux maths »…), que la
  carte dit ; null (classe inconnue) : « Dix exercices choisis pour toi », sans nom.

      <Portes auSeance={…} seance={…} auExplorer={…} auEntrainer={…} auReviser={…} auOuvrir={(ecran) => …} dernier={…} retour={…} auAujourdhui={…} />

  « auAujourdhui » (18 décembre 2026, V2-C) : un lien vers l'écran de la journée, « Aujourd'hui », le temps
  de la bascule entre les deux accueils (null : pas de lien).

  « retour » : l'adresse de l'appli qui a ouvert le jeu (src/lib/retour.js), ou null. Avec elle,
  un raccourci de plus : les exercices de calcul et les devoirs, qui vivent chez l'hôte.
-->
<script>
  import { EPISODE } from "../carte/episodes.js";
  import { lienPourQuitterLeJeu } from "../lib/retour.js";
  import Interrupteur from "../relecture/Interrupteur.svelte";
  import RaccourciDeLEtabli from "../etabli/RaccourciDeLEtabli.svelte";

  let { auSeance, seance = true, programme = null, auExplorer, auEntrainer, auReviser, auOuvrir, dernier = null, retour = null, auAujourdhui = null } = $props();
  let titreDuDernier = $derived(dernier && EPISODE[dernier] ? EPISODE[dernier].titre : null);
  // Le programme de la séance, avec sa majuscule (« Les puissances », « Le calcul de 4e »), ou null.
  let nomDuProgramme = $derived(typeof programme === "string" && programme !== "" ? programme.charAt(0).toUpperCase() + programme.slice(1) : null);
</script>

<div class="portes">
  <header>
    <h1>Archipel-science</h1>
    <!-- L'interrupteur du mobilier de relecture (30/12/2026, forme A). Il n'existe que pour
         un compte relecteur, et ne retire aucun droit : il masque le mobilier sur CET
         appareil, pour relire le parcours tel que l'enfant le voit. -->
    <Interrupteur />
    <!-- L'établi des modèles (31/12/2026), en relecture : ce raccourci n'existe que pour un compte
         relecteur, interrupteur allumé. Un enfant ne le voit pas. -->
    <RaccourciDeLEtabli {auOuvrir} />
    <p>Des îles pour comprendre, des séries pour s'entraîner, des cartes pour retenir.</p>
  </header>

  <nav class="trois" aria-label="Les portes">
    {#if seance}
      <button type="button" class="porte seance" onclick={auSeance}>
        <span class="grand">Ma séance</span>
        <!-- Le programme de la classe (25/12/2026) : avant, « Dix exercices de vecteurs » pour tous. -->
        <span class="sous">{nomDuProgramme !== null ? `${nomDuProgramme}. ` : ""}Dix exercices choisis pour toi : ce qui est fragile revient, ce qui est su se repose.</span>
      </button>
    {/if}
    <button type="button" class="porte explorer" onclick={auExplorer}>
      <span class="grand">Explorer</span>
      <span class="sous">La carte, les îles, l'océan. Les étapes se jouent, les lanternes s'allument.</span>
    </button>
    <button type="button" class="porte entrainer" onclick={auEntrainer}>
      <span class="grand">S'entraîner</span>
      <span class="sous">L'Olympiade : des séries de dix, chapitre par chapitre, corrigées exactement. Et le repère.</span>
    </button>
    <button type="button" class="porte reviser" onclick={auReviser}>
      <span class="grand">Réviser</span>
      <span class="sous">Le cours de chaque chapitre, tiré des cartes, et les séries déjà jouées.</span>
    </button>
  </nav>

  <section class="raccourcis">
    {#if auAujourdhui}
      <button type="button" class="raccourci" onclick={auAujourdhui}>Aujourd'hui : ta journée, composée pour toi</button>
    {/if}
    {#if titreDuDernier !== null}
      <button type="button" class="raccourci" onclick={auExplorer}>Reprendre la carte : « {titreDuDernier} »</button>
    {/if}
    <button type="button" class="raccourci" onclick={() => auOuvrir("repere")}>Le repère : courbes, points et vecteurs</button>
    <!-- « Les exercices de calcul et les devoirs » : partis avec l'ancienne appli (23/12/2026) ; les devoirs
         sont dans « Aujourd'hui ». En aperçu, le parent revient à sa page. -->
    {#if lienPourQuitterLeJeu(retour) !== null}
      <a class="raccourci" href={lienPourQuitterLeJeu(retour).adresse}>{lienPourQuitterLeJeu(retour).texte}</a>
    {/if}
  </section>
</div>

<style>
  .portes { min-height: 100vh; display: flex; flex-direction: column; gap: 22px; padding: calc(24px + env(safe-area-inset-top)) 16px 32px; max-width: 760px; margin: 0 auto; width: 100%; }
  header { display: grid; gap: 6px; }
  h1 { margin: 0; font-size: 30px; }
  header p { margin: 0; color: var(--encre-douce); font-size: 16px; }
  .trois { display: grid; gap: 12px; }
  @media (min-width: 720px) { .trois { grid-template-columns: repeat(3, 1fr); } }
  .porte { display: grid; gap: 6px; align-content: start; text-align: left; min-height: 120px; padding: 18px 18px 20px; border: 2px solid var(--trait); border-radius: 18px; background: var(--carte); color: var(--encre); font: inherit; cursor: pointer; }
  .porte .grand { font-size: 24px; font-weight: 800; }
  .porte .sous { font-size: 14px; color: var(--encre-douce); line-height: 1.4; }
  /* « Ma séance » prend toute la largeur de la rangée sur un grand écran : c'est la porte du jour. */
  @media (min-width: 720px) { .porte.seance { grid-column: 1 / -1; min-height: 0; } }
  .porte.seance { border-color: #6a3fb5; } .porte.seance .grand { color: #55309a; }
  .porte.explorer { border-color: #1f9d6b; } .porte.explorer .grand { color: #136f4b; }
  .porte.entrainer { border-color: #b8612a; } .porte.entrainer .grand { color: #8a4518; }
  .porte.reviser { border-color: #1d5fbf; } .porte.reviser .grand { color: #1d5fbf; }
  .porte:focus-visible { outline: 3px solid var(--action); outline-offset: 2px; }
  .raccourcis { display: grid; gap: 8px; }
  .raccourci { display: flex; align-items: center; min-height: 44px; padding: 8px 14px; border: 2px solid var(--trait); border-radius: 22px; background: transparent; color: var(--action); font: inherit; font-weight: 600; text-align: left; text-decoration: none; }
</style>
