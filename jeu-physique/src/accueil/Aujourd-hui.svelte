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

      <AujourdHui classe={…} comptes={…} auOuvrir={(etape) => …} auSeance={…} auOcean={…} auCarte={…}
                  auMonde={…} auAlbum={…} auAncienAccueil={…} />

  NI SCORE, NI VERROU, NI CHRONO : tout se propose, rien ne s'impose. Aucune animation.
  LA DISCIPLINE DU JOUR (maths ou physique-chimie, un jour sur deux) est retenue dans le carnet du
  navigateur ({ jour, discipline }) : le même jour, la journée ne change pas quand on revient.

  « TA SÉANCE » (la séance commune, 20 décembre 2026, journal/2026-12-20-seance-commune.md). Jérôme veut
  le même écran pour ses trois enfants, à leur niveau, et l'océan en liberté quand il n'y a rien de prévu :
    - TROIS ÉTAPES NUMÉROTÉES, dans une liste : 1. Découvrir, 2. S'entraîner, 3. Revoir. Chacune dit
      si elle est à faire, faite aujourd'hui, ou s'il n'y a rien (etapesDeLaSeance, dans aujourdhui.js) ;
    - LA SUIVANTE EN AVANT : seule la première étape à faire porte le bouton plein ; les autres gardent
      un bouton discret, et s'ouvrent quand même ;
    - S'ENTRAÎNER est « Ma séance » dans le programme de la classe, pour toutes les classes qui en ont
      un ; « Choisir une série » (les chapitres) n'est plus proposé ici ;
    - QUAND IL NE RESTE RIEN À FAIRE : « L'océan est à toi », « Explorer l'océan » (tout ce qui est
      prévu, rangé en mers et en îles) et « La carte des îles » (où l'on joue, rien n'y est verrouillé).
  LE PIED (la synchro pour un serveur intermittent, 20/12/2026) : tout en bas, discret, une nouvelle
  version prête (elle s'ouvre au prochain lancement) et où en est la synchro (« Synchronisé le 20/12 à
  15 h 42. », « Hors ligne depuis le… ») : pour que Jérôme voie que ça marche. Un état, pas une alerte.
  L'étape du jour est retenue avec la discipline ({ jour, discipline, decouverte }) : traversée, elle
  reste « faite » jusqu'au lendemain. Elle ne l'est que si la classe est connue : avant la première
  synchronisation, la journée d'un enfant sans classe ne doit pas devenir la sienne.
-->
<script>
  import "../polices/polices-brique.css";
  import { journeeDe, jourLocal, etapesDeLaSeance } from "../seance/aujourdhui.js";
  import { progression } from "../lib/progression.svelte.js";
  import { journal } from "../lib/journal.svelte.js";
  import { depot } from "../lib/depot.svelte.js";
  import { hote } from "../lib/hote.svelte.js";
  import { horsLigne } from "../hors-ligne/hors-ligne.svelte.js";
  import { carteDeLEtape } from "../ocean/ocean.js";
  import CarteDuJeu from "../composants/CarteDuJeu.svelte";
  import Revision from "../revision/Revision.svelte";
  import BoutonLire from "../composants/BoutonLire.svelte";
  import { texteALire } from "../lib/voix.js";
  import { devoirAMontrer, comptesGardes } from "../lib/devoirs.js";
  import { adresseDeRetour, lienPourQuitterLeJeu } from "../lib/retour.js";
  import Interrupteur from "../relecture/Interrupteur.svelte";
  import RaccourciDeLEtabli from "../etabli/RaccourciDeLEtabli.svelte";

  // « ← Ma page » quand le parent regarde l'écran de l'enfant (l'aperçu, 25/12/2026) ; null sinon.
  const quitter = lienPourQuitterLeJeu(adresseDeRetour(window.location.search));

  let {
    classe = null,          // la classe de l'enfant (« 2nde », « 4e »…), ou null
    comptes = {},           // les comptes de l'hôte, compétence par compétence (hote.lecture.comptes)
    devoir = undefined,     // le devoir à montrer ; sans rien, celui des devoirs de l'hôte (23/12/2026)
    auOuvrir,               // (etape) => … : ouvre une étape, comme depuis la carte
    auSeance,               // (programme) => … : ouvre « Ma séance » dans ce programme (« physique-2nde »)
    auOcean,                // ouvre l'océan : tout ce qui est prévu, en mers et en îles
    auCarte,                // ouvre la carte des îles, où l'on joue
    auMonde,                // ouvre « Le monde » : l'ancien accueil, ses portes, la carte, l'océan
    auAlbum,                // ouvre « Mon album » : l'album unifié des cartes gagnées
    auArcade = null,        // ouvre la salle d'arcade (23/12/2026), ou null : pas de partie pour cette classe
    auAncienAccueil = null, // revient à l'ancien accueil, le temps de la bascule (null : pas de lien)
  } = $props();

  // ---- Ce que l'écran a retenu : la discipline du jour ------------------------------------
  const CLE = "jeu-physique:aujourd-hui:v1";
  function lireLaVeille() {
    try { const v = JSON.parse(window.localStorage.getItem(CLE)); return v && typeof v.jour === "string" ? v : null; } catch { return null; }
  }
  function retenir(jour, discipline, decouverte) {
    const veille = { jour, discipline, ...(decouverte ? { decouverte } : {}) };
    try { window.localStorage.setItem(CLE, JSON.stringify(veille)); } catch { /* sans carnet, l'alternance repart chaque jour des maths */ }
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
  // LE DEVOIR (23 décembre 2026, les devoirs dans le jeu : ../lib/devoirs.js) : celui qui reste à faire,
  // parmi ceux que l'hôte a donnés (gardés hors ligne), avec le compte que le jeu tient réponse par réponse
  // (même hors ligne). Rien les jours sans devoir, ni pour un devoir fini.
  function compteDuJeu() {
    try { return comptesGardes(window.localStorage); } catch { return {}; }
  }
  const leDevoir = $derived(devoir !== undefined ? devoir : devoirAMontrer(hote.devoirs, compteDuJeu(), maintenant.getTime()));
  // La date de l'échéance, en toutes lettres : « vendredi 17 octobre » (midi : pas de décalage de fuseau).
  const dateDe = (jour) => new Date(`${jour}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  // chapitres : le chapitre du moment réglé par le parent (23/12/2026), lu chez l'hôte et gardé hors ligne.
  const journee = $derived(journeeDe({ classe, chapitres: hote.chapitresDuMoment }, {
    traverses: progression.traverses, faits: journal.faits, comptes: comptes ?? {}, maintenant, devoir: leDevoir,
    hier: veille, dernier: progression.dernier,
  }));
  // On retient la discipline, et l'étape du jour quand la classe est connue (voir l'en-tête).
  $effect(() => {
    const etape = classe !== null ? journee.decouverte?.etape ?? null : null;
    if (journee.discipline !== null || etape !== null) retenir(jourLocal(maintenant), journee.discipline, etape);
  });
  // Les trois étapes : leur état, la prochaine, et si la séance est finie.
  const seance = $derived(etapesDeLaSeance(journee));
  const etatDe = (cle) => seance.etapes.find((e) => e.cle === cle).etat;
  const rienDePrevu = $derived(seance.etapes.every((e) => e.etat === "rien"));
  // Le bouton d'une étape : plein pour la prochaine, discret pour les autres.
  const sorteDeBouton = (cle) => (seance.prochaine === cle ? "principal" : "secondaire");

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
      <h1>Ta séance</h1>
      <!-- L'interrupteur du mobilier de relecture (30/12/2026) : l'autre écran d'accueil le
           porte aussi, sinon Jérôme devrait passer par « Les portes » pour l'atteindre. -->
      <Interrupteur />
      <!-- L'établi des modèles (31/12/2026), en relecture : ce raccourci n'existe que pour un compte
           relecteur, interrupteur allumé. Un enfant ne le voit pas. -->
      <RaccourciDeLEtabli {auOuvrir} />
      {#if !seance.finie}
        <p class="ligne">Trois étapes : commence par celle qui est en avant, ou choisis. Rien n'est obligatoire.</p>
      {/if}
    </header>

    <!-- QUAND IL NE RESTE RIEN À FAIRE : l'océan, en liberté, tout en haut (sans défiler sur un téléphone). -->
    {#if seance.finie}
      <section class="bloc ocean" aria-labelledby="titre-ocean">
        <h2 id="titre-ocean">L'océan est à toi</h2>
        <p class="texte">{rienDePrevu ? "Rien de prévu aujourd'hui." : "Ta séance est faite."} Toutes les îles sont ouvertes : va où tu veux, découvre ce qui te plaît.</p>
        <div class="boutons">
          <button type="button" class="principal" onclick={auOcean}>Explorer l'océan</button>
          <button type="button" class="secondaire" onclick={auCarte}>La carte des îles</button>
        </div>
      </section>
    {/if}

    <ol class="etapes">
      <!-- 1. DÉCOUVRIR -->
      <li class="bloc decouvrir" class:prochaine={seance.prochaine === "decouvrir"} class:faite={etatDe("decouvrir") === "faite"} aria-labelledby="titre-decouvrir">
        <div class="tete"><span class="numero" aria-hidden="true">1</span><h2 id="titre-decouvrir">Découvrir</h2>{#if etatDe("decouvrir") === "faite"}<span class="fait">Fait</span>{/if}</div>
        {#if journee.decouverte}
          {@const d = journee.decouverte}
          <div class="etape" style:--ile={d.couleur ?? "var(--action)"} style:--nature={d.nature?.couleur ?? "var(--encre-douce)"}>
            <p class="ile">{d.nomDeLIle}</p>
            <!-- Le 🔊 de la découverte (V2-J, 21/12/2026) : l'île et le titre de l'étape, quand le parent l'a allumé. -->
            <div class="titre-et-voix">
              <p class="titre">{d.titre}</p>
              <BoutonLire texte={texteALire(`Découvrir. ${d.nomDeLIle}. ${d.titre}.`)} />
            </div>
            {#if d.nature}<p class="nature"><span aria-hidden="true">{d.nature.icone}</span> {d.nature.nom}</p>{/if}
            <button type="button" class={sorteDeBouton("decouvrir")} onclick={() => auOuvrir(d.etape)}>{d.faite ? "Y retourner" : "Commencer"}</button>
          </div>
        {:else}
          <p class="vide">Rien de nouveau à découvrir à ta hauteur pour l'instant.</p>
        {/if}
      </li>

      <!-- 2. S'ENTRAÎNER -->
      <li class="bloc entrainer" class:prochaine={seance.prochaine === "entrainer"} class:faite={etatDe("entrainer") === "faite"} aria-labelledby="titre-entrainer">
        <div class="tete"><span class="numero" aria-hidden="true">2</span><h2 id="titre-entrainer">S'entraîner</h2>{#if etatDe("entrainer") === "faite"}<span class="fait">Fait</span>{/if}</div>
        {#if journee.entrainement}
          {@const e = journee.entrainement}
          <!-- Le nom du programme en tête, avec sa majuscule : « Ma séance — La course aux maths ». (La
               phrase d'avant, « dix exercices sur la course aux maths », se lisait mal ; 20/12/2026.) -->
          <p class="texte">Ma séance — {e.nomDuProgramme.charAt(0).toUpperCase() + e.nomDuProgramme.slice(1)} : dix exercices choisis pour toi. Aujourd'hui, elle insiste sur <strong>{e.nom.charAt(0).toLowerCase() + e.nom.slice(1)}</strong>.</p>
          <button type="button" class={sorteDeBouton("entrainer")} onclick={() => auSeance(e.programme)}>{e.faite ? "Encore une séance" : "Lancer ma séance"}</button>
        {:else}
          <p class="vide">Pas encore d'exercices pour ta classe.</p>
        {/if}
      </li>

      <!-- 3. REVOIR -->
      <li class="bloc revoir" class:prochaine={seance.prochaine === "revoir"} class:faite={etatDe("revoir") === "faite"} aria-labelledby="titre-revoir">
        <div class="tete"><span class="numero" aria-hidden="true">3</span><h2 id="titre-revoir">Revoir</h2>{#if etatDe("revoir") === "faite"}<span class="fait">Fait</span>{/if}</div>
        {#if aRevoir.length > 0}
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
          <button type="button" class={sorteDeBouton("revoir")} onclick={revoir}>Revoir</button>
        {:else if journee.revisionFaite}
          <p class="vide">Tes cartes du jour sont revues.</p>
        {:else}
          <p class="vide">Aucune carte à revoir aujourd'hui.</p>
        {/if}
      </li>
    </ol>

    <!-- LE DEVOIR : seulement s'il y en a un (23/12/2026 : ceux du parent, lus chez l'hôte). Sa date et ce
         qu'il reste ; un devoir en retard se fait encore, sans reproche. -->
    {#if journee.devoir}
      <section class="bloc devoir" aria-labelledby="titre-devoir" data-devoir>
        <h2 id="titre-devoir">Le devoir</h2>
        <p class="texte">{journee.devoir.titre}</p>
        {#if journee.devoir.reste !== undefined}
          <p class="texte" data-reste>
            {journee.devoir.fait} sur {journee.devoir.nombre} : encore {journee.devoir.reste} exercice{journee.devoir.reste > 1 ? "s" : ""}.
            {journee.devoir.enRetard ? `Il était pour le ${dateDe(journee.devoir.echeance)} : il se fait encore.` : `À faire pour le ${dateDe(journee.devoir.echeance)}.`}
          </p>
          <button type="button" class="bouton-principal" onclick={() => auSeance(`devoir-${journee.devoir.id}`)} data-faire-le-devoir>Faire le devoir</button>
        {/if}
      </section>
    {/if}

    <!-- LES TROIS LIEUX : des liens vers ce qui existe. -->
    <nav class="lieux" aria-label="Les lieux">
      <span class="lieu actif" aria-current="page">Aujourd'hui</span>
      <button type="button" class="lieu" onclick={auMonde}>Le monde</button>
      <button type="button" class="lieu" onclick={auAlbum}>Mon album</button>
    </nav>

    <!-- LA SALLE D'ARCADE (23 décembre 2026, V2-E·b·1) : un jeu, jamais une étape de la journée. Une ligne
         discrète sous les lieux ; elle est aussi dans le monde (sa pastille). -->
    {#if auArcade}
      <p class="arcade"><button type="button" class="lien" onclick={auArcade} data-vers-l-arcade>Envie d'une pause ? La salle d'arcade</button></p>
    {/if}

    {#if auAncienAccueil}
      <p class="ancien"><button type="button" class="lien" onclick={auAncienAccueil}>Revenir à l'ancien accueil</button></p>
    {/if}

    <!-- En aperçu (25 décembre 2026), le parent arrive ici, sur l'écran de l'enfant : un lien le ramène à sa page. -->
    {#if quitter !== null}
      <p class="ancien"><a class="lien quitter" href={quitter.adresse}>{quitter.texte}</a></p>
    {/if}

    <!-- LE PIED : une nouvelle version prête, et où en est la synchro. Rien quand il n'y a rien à dire. -->
    {#if horsLigne.nouvelle !== null || depot.synchro !== null}
      <footer class="pied">
        {#if horsLigne.nouvelle !== null}<p role="status">{horsLigne.nouvelle}</p>{/if}
        {#if depot.synchro !== null}<p>{depot.synchro}</p>{/if}
      </footer>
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

  /* Les trois étapes : une liste numérotée ; la prochaine a le trait de l'action, une étape faite est
     plus calme (pas grisée : elle se rouvre). */
  .etapes { display: grid; gap: 14px; margin: 0; padding: 0; list-style: none; }
  .bloc.prochaine { border-color: var(--action); box-shadow: 0 0 0 2px color-mix(in srgb, var(--action) 18%, transparent); }
  .bloc.faite { background: color-mix(in srgb, var(--carte) 70%, var(--fond)); }
  .tete { display: flex; align-items: center; gap: 10px; }
  .numero { display: grid; place-items: center; width: 30px; height: 30px; flex: none; border-radius: 50%; border: 2px solid var(--trait); font-family: "Bricolage Grotesque", system-ui, sans-serif; font-weight: 800; font-size: 15px; color: var(--encre-douce); }
  .prochaine .numero { border-color: var(--action); background: var(--action); color: #ffffff; }
  .fait { margin-left: auto; padding: 3px 10px; border-radius: 999px; background: color-mix(in srgb, #0b6e4f 14%, var(--carte)); color: #0b6e4f; font-family: "Bricolage Grotesque", system-ui, sans-serif; font-weight: 700; font-size: 13px; }
  .ocean { border-color: var(--action); }
  .ocean h2 { font-size: 22px; letter-spacing: 0; text-transform: none; color: var(--encre); }
  .boutons { display: flex; flex-wrap: wrap; gap: 10px; }
  h2 { margin: 0; font-family: "Bricolage Grotesque", system-ui, sans-serif; font-weight: 800; font-size: 14px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--encre-douce); }
  .texte, .vide { margin: 0; font-size: 16px; line-height: 1.45; }

  /* La carte de la découverte : la couleur de l'île en liseré, la nature dans sa couleur. */
  .etape { display: grid; gap: 6px; padding: 14px 14px 16px; border-left: 8px solid var(--ile); border-radius: 12px; background: color-mix(in srgb, var(--ile) 8%, var(--carte)); }
  .ile { margin: 0; font-family: "Bricolage Grotesque", system-ui, sans-serif; font-weight: 700; font-size: 14px; color: color-mix(in srgb, var(--ile) 75%, var(--encre)); text-transform: uppercase; letter-spacing: 0.04em; }
  .titre-et-voix { display: flex; align-items: flex-start; gap: 10px; }
  .titre-et-voix .titre { flex: 1; min-width: 0; }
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
  .arcade { margin: 0; text-align: center; }
  .arcade .lien { color: var(--action); font-weight: 700; }
  .lien.quitter { display: inline-block; color: var(--action); font-weight: 700; }
  .pied { display: grid; gap: 4px; margin: 0; text-align: center; font-size: 13px; line-height: 1.4; color: var(--encre-douce); }
  .pied p { margin: 0; }
  .lien { padding: 8px; border: none; background: none; color: var(--encre-douce); font: inherit; font-size: 14px; text-decoration: underline; cursor: pointer; }

  button:focus-visible { outline: 3px solid var(--action); outline-offset: 2px; }
</style>
