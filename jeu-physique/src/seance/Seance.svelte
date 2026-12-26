<!--
  « MA SÉANCE » : L'ÉCRAN
  =======================
  La tranche E2 du recadrage (10 décembre 2026). Dix exercices de vecteurs, choisis un par un
  par l'engin d'après ce que l'élève sait déjà (seance.js), chacun avec sa figure dans le petit
  repère de l'Olympiade et des cases à remplir : deux pour un couple (x ; y), une pour un nombre.
  Pas de QCM, pas de chronomètre : le temps de réponse est mesuré, jamais montré.

      <Seance auQuitter={…} />

  RÉPONDRE, de l'une de trois façons que l'engin choisit d'après la compétence (item.facon,
  tranche E3 du 11 décembre 2026, voir modes.js) :
    les trous  on tape la réponse avec le clavier mathématique (../clavier/SaisieMath.svelte,
               tranche E2 bis) : les cases s'écrivent comme dans le cahier, un pavé dessous ;
    les tuiles on pose la réponse avec des tuiles (Tuiles.svelte) ;
    la chasse  on choisit le calcul juste parmi quatre (Chasse.svelte).
  Une ligne sous l'énoncé dit quoi faire pour les tuiles et la chasse.
  CORRIGER : jugerDesChamps (../olympiade/gabarits.js), avec Giac, pour les trous ; jugerTuiles
  et jugerChasse (modes.js), sans Giac, pour les tuiles et la chasse. Une réponse illisible, une
  valeur approchée (4,24 pour √18, depuis la tranche E2 ter du 11 décembre 2026) ou une panne de
  Giac ne sont pas enregistrées : l'élève corrige sa réponse, ou réessaie ; la phrase qui dit
  pourquoi vient de messageAReprendre (une case vide, une lettre, la valeur exacte à écrire).
  RETENIR : chaque réponse est rangée dans la progression de l'appli de la famille, quand elle a
  ouvert le jeu (chez-l-hote.js). Sinon, la séance se joue quand même, et un bandeau le dit.

  LA SÉANCE COMMUNE (20 décembre 2026, journal/2026-12-20-seance-commune.md). La séance tire dans le
  PROGRAMME de la classe de l'élève (programmes.js) : les vecteurs en 2nde, d'autres exercices ailleurs.
  La classe vient de l'hôte (chez-l-hote.js), sinon du dépôt du jeu (retenue pour les visites sans
  réseau). Une classe sans programme a une phrase et le retour au jeu. Un exercice sans figure (tout
  ce qui n'est pas un vecteur) prend toute la largeur. Au bilan, le journal note « seance-finie » :
  l'écran « Ta séance » sait alors que l'entraînement du jour est fait.

  PLUSIEURS PROGRAMMES (22 décembre 2026, V2-E·a : la physique de 2nde). « Ta séance » désigne le programme
  du jour (aujourdhui.js) et l'ouvre par son nom : <Seance etapeDeDepart="physique-2nde" />, ou l'adresse
  « #seance-physique-2nde ». Ouverte sans programme désigné (depuis les portes), la séance mêle ceux de la
  classe (melangeDesProgrammes). Dans la physique, seuls les gabarits dont la notion est découverte sont
  tirés (entrainablesDe, le pont découverte → entraînement). Une réponse de physique a sa grandeur et son
  unité autour de la case : « v = ☐ m/s ».

  L'INVITATION À LA SALLE D'ARCADE (23 décembre 2026, V2-E·b·1). Quand une réponse juste porte la série
  de bonnes réponses d'affilée à 15, puis 30, 45… (bonusPropose, ../arcade/arcade.js ; la série est celle
  de la progression, réponses en attente comprises), la séance PROPOSE une partie bonus des astéroïdes,
  sous la correction : « Jouer » ou « Plus tard ». Jamais imposée. « Jouer » ouvre la salle par-dessus la
  séance, qui reste où elle était (cachée, pas défaite) ; « Revenir à ma séance » la retrouve. La partie
  ne touche à rien de la séance ni de la progression. Pas d'invitation pour une classe dont la salle n'a
  pas de partie (le CE2).
-->
<script>
  import { onMount } from "svelte";
  import { demanderAGiac } from "../lib/giac.js";
  import { adresseDeRetour } from "../lib/retour.js";
  import Formule from "../composants/Formule.svelte";
  import BoutonLire from "../composants/BoutonLire.svelte";
  import { texteALire } from "../lib/voix.js";
  import MiniRepere from "../olympiade/MiniRepere.svelte";
  import { creerHasard } from "../olympiade/hasard.js";
  import SaisieMath from "../clavier/SaisieMath.svelte";
  import { PAVE_CHIFFRES, PAVE_NOMBRES_EXACTS, PAVE_EXPRESSIONS, paveDeFormule } from "../clavier/touches.js";
  import Tuiles from "./Tuiles.svelte";
  import Chasse from "./Chasse.svelte";
  import { jugerTuiles, jugerChasse } from "./modes.js";
  import { jugerDesChamps, messageAReprendre, bilanDUneSerie, messageDe, latexDe, rappelDeCaseVide } from "../olympiade/gabarits.js";
  import { tirerUnItem, gesteARetravailler, EXERCICES_PAR_SEANCE } from "./seance.js";
  import { creerLaSeanceChezLHote, messageDeLEtat, ETATS } from "./chez-l-hote.js";
  import { programmesDeLaClasse, programmeParCle, melangeDesProgrammes, seanceDuChapitre, programmeDuDevoir } from "./programmes.js";
  import { devoirDeLaCle, compterUneReponse } from "../lib/devoirs.js";
  import { hote } from "../lib/hote.svelte.js";
  import VirguleQuiGlisse from "../composants/VirguleQuiGlisse.svelte";
  import { classeRetenue } from "../../../commun/appareil.js";
  import { entrainablesDe } from "./aujourdhui.js";
  import { progression } from "../lib/progression.svelte.js";
  import { depot } from "../lib/depot.svelte.js";
  import { journal } from "../lib/journal.svelte.js";
  import SalleDArcade from "../arcade/SalleDArcade.svelte";
  import { bonusPropose, gabaritsDeLArcade } from "../arcade/arcade.js";

  // etapeDeDepart : la clé du programme désigné par « Ta séance » (« physique-2nde »), ou null.
  let { auQuitter, etapeDeDepart = null } = $props();

  // L'adresse de l'appli qui a ouvert le jeu (« / »), ou null : le jeu tourne seul.
  const retour = adresseDeRetour(window.location.search);

  // Le carnet du navigateur. Certains navigateurs le refusent (navigation privée) : on se
  // rabat alors sur un carnet en mémoire, oublié à la fermeture de la page.
  function carnetDuNavigateur() {
    try {
      const carnet = window.localStorage;
      carnet.getItem("essai");
      return carnet;
    } catch {
      const donnees = new Map();
      return { getItem: (c) => donnees.get(c) ?? null, setItem: (c, v) => donnees.set(c, String(v)), removeItem: (c) => donnees.delete(c) };
    }
  }

  // ---- Ce que dit l'hôte ----
  let etat = $state(ETATS.OUVERTURE);
  const chezLHote = creerLaSeanceChezLHote({
    chercher: (adresse, options) => window.fetch(adresse, options),
    carnet: carnetDuNavigateur(),
    retour,
    surChangement: (nouvelEtat) => (etat = nouvelEtat),
    // Le compte que le jeu a appris de l'hôte pendant cette visite : quand l'hôte ne répond plus,
    // c'est lui qui joue, pas le propriétaire de l'appareil (relecture de H3).
    connu: () => (depot.vue.compte === null ? null : { compte: depot.vue.compte, role: depot.vue.role }),
  });
  // Le compte est lu à chaque changement d'état : il change toujours avant lui.
  let bandeau = $derived(messageDeLEtat(etat, chezLHote.compte));
  // Se reconnecter n'a de sens que chez l'hôte, quand la session manque (le serveur a répondu :
  // le réseau est là).
  let seReconnecter = $derived(retour !== null && (etat === ETATS.PERSONNE || etat === ETATS.DECONNECTE || etat === ETATS.AU_PROPRIETAIRE));

  // ---- L'état de la séance ----
  // Le programme de la classe de l'élève, lu au début de chaque séance (undefined : pas encore lu).
  let programme = $state(undefined);
  // Les gabarits qu'on peut proposer (le pont découverte → entraînement), lus avec le programme.
  let entrainables = null;
  let hasard = null;
  let rang = $state(0);               // l'exercice en cours, de 0 à 9
  let item = $state(null);
  let debut = 0;                      // l'instant où l'exercice est apparu (pour le temps de réponse)
  let resultats = $state([]);         // [{ gabarit, nom, juste, erreur }], les réponses rangées
  let verdict = $state(null);         // { juste, erreur, message } après « Valider », null avant
  let avertissement = $state(null);   // « je n'ai pas su lire… », « je n'arrive pas à corriger… »
  let occupe = $state(false);
  let fini = $state(false);
  let geste = $state(null);           // le geste à retravailler, au bilan
  let saisieX = $state(""), saisieY = $state(""), saisieN = $state("");
  let poses = $state([null, null]);   // les tuiles posées dans les cases (leurs rangs), tranche E3
  let choisie = $state(null);         // le calcul choisi dans la chasse (son rang), tranche E3
  let invitation = $state(null);      // la série qui vaut une partie bonus (15, 30…), ou null (23/12/2026)
  let enArcade = $state(false);       // la salle d'arcade est ouverte par-dessus la séance

  let bilan = $derived(bilanDUneSerie(resultats));

  // Commence une séance : le programme de la classe, un nouveau hasard, et le premier exercice.
  function commencer() {
    // Sans réseau, l'hôte ne dit pas la classe, et celle que l'appareil a retenue n'arrive dans le dépôt
    // qu'après sa synchronisation : on la relit ici (23/12/2026 ; avant, un élève de 4e sans réseau
    // recevait la séance d'une classe inconnue, les vecteurs).
    const classe = chezLHote.classe ?? depot.vue.classe ?? classeRetenue(carnetDuNavigateur(), chezLHote.compte);
    // Un programme désigné par sa clé ; ou le DEVOIR posé par le parent (« devoir-<id> », 23/12/2026 :
    // ../lib/devoirs.js), parmi ceux que l'hôte a donnés, gardés hors ligne.
    const leDevoir = devoirDeLaCle(etapeDeDepart, hote.devoirs);
    const designe = programmeParCle(etapeDeDepart) ?? (leDevoir !== null ? programmeDuDevoir(leDevoir) : null);
    hasard = creerHasard(Math.floor(Math.random() * 4294967295));
    // LE CHAPITRE DU MOMENT (23/12/2026) : quand le parent en a choisi un pour la classe, la séance prend
    // 7 exercices du chapitre et 3 rappels des chapitres vus (seanceDuChapitre) ; ouverte sans programme
    // désigné, ou désignée « quatrieme » ou sur ce chapitre. Le chapitre est ouvert en entier : pas de
    // pont découverte → entraînement. Sans réglage, la séance d'avant.
    const duChapitre = designe === null || programmesDeLaClasse(classe).includes(designe) || designe.chapitreDe !== undefined ? seanceDuChapitre(classe, hote.chapitresDuMoment, hasard) : null;
    if (duChapitre !== null && (designe?.chapitreDe === undefined || designe.cle === duChapitre.cle)) {
      programme = duChapitre;
      entrainables = null;
    } else {
      const programmes = designe !== null ? [designe] : programmesDeLaClasse(classe);
      programme = programmes.length === 0 ? null : melangeDesProgrammes(programmes);
      if (programme === null) return;
      entrainables = entrainablesDe(programmes, progression.traverses, classe);
    }
    rang = 0;
    resultats = [];
    fini = false;
    geste = null;
    tirer();
  }

  // Tire l'exercice suivant d'après la progression à jour (les réponses de la séance comprises).
  function tirer() {
    item = tirerUnItem(chezLHote.vue(), hasard, Date.now(), programme, entrainables, rang);
    verdict = null;
    avertissement = null;
    invitation = null;
    saisieX = ""; saisieY = ""; saisieN = "";
    poses = [null, null];
    choisie = null;
    debut = Date.now();
  }

  onMount(async () => {
    await chezLHote.ouvrir();
    commencer();
  });

  // L'énoncé : du texte avec des bouts de LaTeX entre « $ ».
  function morceaux(enonce) {
    return enonce.split("$").map((m, i) => ({ latex: i % 2 === 1, texte: m })).filter((m) => m.texte !== "");
  }

  // La ligne qui dit quoi faire, pour les tuiles et la chasse (rien pour les cases).
  function consigneDe(item) {
    // Une consigne propre à l'exercice (23/12/2026 : « aff-nature » choisit une réponse, pas un calcul).
    if (item.consigne) return item.consigne;
    if (item.facon === "tuiles") return "Touche les nombres de la réponse, dans l'ordre.";
    if (item.facon === "chasse") return "Un seul de ces calculs est juste. Lequel ?";
    return null;
  }

  // Ce que lit le 🔊 (V2-J, 21/12/2026) : l'énoncé, les formules en mots, puis la ligne qui dit quoi faire.
  let aLire = $derived(item ? [texteALire(item.enonce), consigneDe(item)].filter(Boolean).join(" ") : "");

  let peutValider = $derived.by(() => {
    if (!item || verdict !== null || occupe) return false;
    if (item.facon === "tuiles") return poses.every((p) => p !== null);
    if (item.facon === "chasse") return choisie !== null;
    if (item.attendu.sorte === "couple") return saisieX.trim() !== "" && saisieY.trim() !== "";
    return saisieN.trim() !== "";
  });

  // LE DOUBLE APPUI (relecture d'E3, constat I2). Aux tuiles, « Suivant » apparaît presque à la
  // place de Valider : deux touchers rapides validaient puis passaient aussitôt à l'exercice
  // suivant, et l'élève ne voyait jamais la correction d'une réponse fausse (reproduit au banc).
  // « Suivant » ne répond donc qu'un peu après le verdict : 600 millisecondes, moins qu'il n'en
  // faut pour lire le premier mot.
  const DELAI_AVANT_SUIVANT_MS = 600;
  let verdictLe = 0;   // l'instant du dernier verdict (performance.now(), en millisecondes)

  async function valider() {
    if (!peutValider) return;
    occupe = true;
    // La phrase d'avant s'efface pendant la correction, puis revient si la réponse est encore à
    // reprendre : l'élève voit que Valider a bien relu sa réponse, et un lecteur d'écran la lit
    // de nouveau (role="alert"). Sans cela, la même phrase deux fois de suite ne se voyait pas
    // (relecture d'E2 ter, 11 décembre 2026).
    avertissement = null;
    // Les tuiles et la chasse se corrigent sans Giac (leurs réponses viennent des gabarits). Les
    // cases donnent du LaTeX (« \frac72 ») : jugerDesChamps le traduit pour Giac.
    let jugement;
    if (item.facon === "tuiles") jugement = jugerTuiles(item, poses.map((rang) => item.tuiles[rang]));
    else if (item.facon === "chasse") jugement = jugerChasse(item, choisie);
    else jugement = await jugerDesChamps(item, { x: saisieX, y: saisieY, n: saisieN }, demanderAGiac);
    occupe = false;
    // Ni une réponse illisible, ni une valeur approchée, ni une panne de Giac ne comptent : on dit
    // pourquoi (messageAReprendre rend la phrase, ou null pour une réponse juste ou fausse), et
    // l'élève reprend.
    const aReprendre = messageAReprendre(jugement);
    if (aReprendre !== null) {
      avertissement = aReprendre;
      return;
    }
    avertissement = null;
    const juste = jugement.verdict === "juste";
    // Le message : celui que la correction donne (dans la chasse : la recopie, ou le message de chasse
    // de l'erreur choisie, « Ce calcul fait… », tranche E4), sinon celui de l'erreur (« Tu as calculé… »).
    verdict = { juste, erreur: jugement.erreur, message: jugement.message ?? (jugement.erreur ? messageDe(item, jugement.erreur) : null), remarque: jugement.remarque ?? null };
    verdictLe = performance.now();
    resultats = [...resultats, { gabarit: item.gabarit, nom: item.nom, juste, erreur: jugement.erreur }];
    // L'envoi part sans qu'on l'attende : l'élève passe à la suite, l'état dira s'il a échoué. La réponse
    // est rangée tout de suite dans la vue (vue()) : on y lit la série avant et après, pour l'invitation.
    const serieAvant = chezLHote.vue().serie;
    const date = new Date().toISOString();
    chezLHote.ranger({ item, jugement, tempsMs: Date.now() - debut, date }).catch(() => {});
    // Les devoirs avancent tout de suite, même hors ligne (23/12/2026, « un devoir fini le reste ») : le jeu
    // tient leur compte, réponse par réponse, et le dépose avec la progression.
    compterUneReponse(carnetDuNavigateur(), hote.devoirs, item, date);
    // L'étape se dore tout de suite (23/12/2026) : les compétences que la séance vient de valider vont
    // dans la lecture montrée, même hors ligne ; l'hôte confirmera au retour du réseau.
    hote.noterDesValidees(Object.keys(chezLHote.vue().validees ?? {}));
    const serieApres = chezLHote.vue().serie;
    if (juste && bonusPropose(serieAvant, serieApres) && gabaritsDeLArcade(chezLHote.classe ?? depot.vue.classe).length > 0) invitation = serieApres;
  }

  function suivant() {
    // Un toucher arrivé trop tôt après le verdict est le second d'un double appui : ignoré.
    if (performance.now() - verdictLe < DELAI_AVANT_SUIVANT_MS) return;
    if (rang + 1 >= EXERCICES_PAR_SEANCE) {
      fini = true;
      geste = gesteARetravailler(resultats, chezLHote.vue(), Date.now());
      // La séance est allée jusqu'au bilan : le journal le note (l'écran « Ta séance » le lit).
      const { justes, total } = bilanDUneSerie(resultats);
      if (total > 0) journal.noterUneSeance(programme.cle, justes, total);
      return;
    }
    rang += 1;
    tirer();
  }

  // « Encore une séance » : on renvoie ce qui attend, et si l'hôte ne répondait pas ou que la
  // session a changé, on lui redemande qui joue (chez-l-hote.js). On attend sa réponse avant de
  // tirer : la nouvelle séance part de la bonne progression. Pendant ce temps, l'écran d'attente.
  async function encore() {
    item = null;
    fini = false;
    await chezLHote.relancer().catch(() => {});
    commencer();
  }
</script>

{#if enArcade}
  <SalleDArcade enSeance auQuitter={() => { enArcade = false; invitation = null; window.scrollTo(0, 0); }} />
{/if}
<div class="seance" hidden={enArcade}>
  <header class="barre">
    <button type="button" class="petit-bouton" onclick={auQuitter}>← Quitter</button>
    <!-- Court : à 390 px, le bouton et le compte laissent peu de place (la porte dit « vecteurs »). -->
    <h1>Ma séance</h1>
    {#if item && !fini}<span class="compte">{rang + 1} / {EXERCICES_PAR_SEANCE}</span>{/if}
  </header>

  {#if bandeau}
    <p class="bandeau" role="status">
      {bandeau}
      {#if seReconnecter}<a href={retour}>Se reconnecter</a>{/if}
    </p>
  {/if}

  {#if programme === null}
    <section class="bilan">
      <p class="mot">Il n'y a pas encore d'exercices pour ta classe. Le monde, lui, est ouvert.</p>
      <button type="button" class="bouton-principal" onclick={auQuitter}>Revenir au jeu</button>
    </section>
  {:else if item === null}
    <p class="attente">Je regarde où tu en es…</p>
  {:else if fini}
    <section class="bilan">
      <h2>{bilan.justes} sur {bilan.total}</h2>
      {#if geste}
        <p class="mot">La prochaine fois, on retravaille : <strong>{geste.nom}</strong>.</p>
      {:else}
        <p class="mot">Sans faute. La prochaine séance ira chercher ce qui est le moins sûr.</p>
      {/if}
      <ul class="par-gabarit">
        {#each Object.values(bilan.parGabarit) as g (g.nom)}
          <li class:rate={g.justes < g.total}><span>{g.nom}</span><span>{g.justes} / {g.total}</span></li>
        {/each}
      </ul>
      <button type="button" class="bouton-principal" onclick={encore}>Encore une séance</button>
      <button type="button" class="secondaire" onclick={auQuitter}>Revenir au jeu</button>
    </section>
  {:else}
    <section class="exercice" aria-live="polite">
      <p class="gabarit">{item.nom}</p>
      <!-- L'énoncé, et à sa droite le 🔊 quand le parent a allumé la lecture à voix haute (V2-J). -->
      <div class="tete-enonce">
        <p class="enonce">
          {#each morceaux(item.enonce) as m, i (i)}{#if m.latex}<Formule latex={m.texte} />{:else}{m.texte}{/if}{/each}
        </p>
        <BoutonLire texte={aLire} />
      </div>
      {#if consigneDe(item)}
        <p class="consigne">{consigneDe(item)}</p>
      {/if}
      <div class="corps" class:sans-figure={!item.figure}>
        <!-- Une figure : un repère (les vecteurs), ou la virgule qui glisse (l'écriture scientifique, 23/12/2026). -->
        {#if item.figure?.sorte === "virgule"}<div class="figure">{#key item}<VirguleQuiGlisse ecrit={item.figure.ecrit} />{/key}</div>
        {:else if item.figure}<div class="figure"><MiniRepere figure={item.figure} /></div>{/if}
        <div class="reponse">
          <!-- La façon de répondre : les tuiles, la chasse, ou les cases, la ligne d'aide et le pavé
               (dont Valider). {#key item} : un exercice neuf a des cases neuves (vides,
               modifiables, le curseur dans la première). -->
          {#key item}
            {#if item.facon === "tuiles"}
              <Tuiles tuiles={item.tuiles} bind:poses lectureSeule={verdict !== null} {peutValider} onvalider={valider} />
            {:else if item.facon === "chasse"}
              <Chasse propositions={item.propositions} bind:choisie apres={verdict !== null} {peutValider} onvalider={valider} bonne={item.consigne ? "la bonne réponse" : "le bon calcul"} />
            {:else}
              <!-- Le pavé du programme : des chiffres seuls pour le CE2 (la séance commune, 20/12/2026). -->
              <SaisieMath sorte={item.attendu.sorte} ecriture={item.attendu.ecriture ?? null} grandeur={item.attendu.grandeur ?? null} unite={item.attendu.unite ?? null} bind:x={saisieX} bind:y={saisieY} bind:n={saisieN}
                touches={item.attendu.sorte === "formule" ? paveDeFormule(item.attendu.lettres) : item.attendu.sorte === "expression" ? PAVE_EXPRESSIONS : programme?.pave === "chiffres" ? PAVE_CHIFFRES : PAVE_NOMBRES_EXACTS}
                lectureSeule={verdict !== null} {peutValider} {occupe} onvalider={valider} {avertissement} rappel={verdict === null ? rappelDeCaseVide(item.attendu.sorte, saisieX, saisieY) : null} raccourciCalculatrice />
            {/if}
          {/key}

          {#if verdict !== null}
            <div class="verdict" class:bon={verdict.juste} class:mauvais={!verdict.juste}>
              {#if verdict.juste}
                <p class="titre">Juste.</p>
                <!-- Un 1 écrit devant x (23/12/2026) : « 1 × x s'écrit simplement x. » -->
                {#if verdict.remarque}<p class="pourquoi" data-remarque>{verdict.remarque}</p>{/if}
              {:else}
                <p class="titre">Non. La réponse : <Formule latex={latexDe(item.attendu)} /></p>
                <!-- Le message dessine ses formules comme l'énoncé (« $P = m \times g$ ») : jusqu'au 22/12/2026,
                     il les montrait brutes, « $ » compris (les messages de 4e, puis ceux de la physique). -->
                {#if verdict.message}<p class="pourquoi">{#each morceaux(verdict.message) as m, i (i)}{#if m.latex}<Formule latex={m.texte} />{:else}{m.texte}{/if}{/each}</p>{/if}
              {/if}
              {#if item.explication}
                <p class="pourquoi">{#each morceaux(item.explication) as m, i (i)}{#if m.latex}<Formule latex={m.texte} />{:else}{m.texte}{/if}{/each}</p>
              {/if}
            </div>
            {#if invitation !== null}
              <!-- L'invitation (23/12/2026) : proposée, jamais imposée ; « Plus tard » la ferme. -->
              <div class="invitation" role="status" data-invitation-arcade>
                <p class="titre">{invitation} bonnes réponses d'affilée !</p>
                <p class="mot">Une partie bonus d'astéroïdes, dans la salle d'arcade ? Ta séance t'attendra ici.</p>
                <div class="choix-invitation">
                  <button type="button" class="bouton-principal" onclick={() => { enArcade = true; window.scrollTo(0, 0); }}>Jouer</button>
                  <button type="button" class="secondaire" onclick={() => (invitation = null)}>Plus tard</button>
                </div>
              </div>
            {/if}
            <button type="button" class="bouton-principal" onclick={suivant}>{rang + 1 >= EXERCICES_PAR_SEANCE ? "Voir le bilan" : "Suivant"}</button>
          {/if}
        </div>
      </div>
    </section>
  {/if}
</div>

<style>
  .seance { display: flex; flex-direction: column; min-height: 100vh; background: var(--fond); }
  /* Cachée (pas défaite) pendant une partie de la salle d'arcade : « display: flex » l'emporterait sinon. */
  .seance[hidden] { display: none; }
  .barre { display: flex; align-items: center; gap: 10px; padding: calc(10px + env(safe-area-inset-top)) 16px 10px 16px; background: var(--carte); border-bottom: 1px solid var(--trait); }
  .barre h1 { flex: 1; margin: 0; font-size: 18px; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .petit-bouton { display: inline-flex; align-items: center; min-height: 44px; padding: 0 14px; border: 2px solid var(--action); border-radius: 22px; background: transparent; color: var(--action); font: inherit; font-size: 15px; font-weight: 600; white-space: nowrap; }
  .compte { font-weight: 700; color: var(--encre-douce); }
  .bandeau { max-width: 900px; width: 100%; margin: 10px auto 0; padding: 10px 14px; box-sizing: border-box; border-left: 4px solid #b8612a; border-radius: 8px; background: #fbefe4; color: var(--encre); font-size: 14px; line-height: 1.45; }
  .bandeau a { margin-left: 6px; color: var(--action); font-weight: 700; }
  .attente { margin: 24px 16px; color: var(--encre-douce); }
  .exercice, .bilan { max-width: 900px; width: 100%; margin: 0 auto; padding: 14px 16px 28px; box-sizing: border-box; display: grid; gap: 10px; }
  .gabarit { margin: 0; font-size: 13px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--action); }
  .tete-enonce { display: flex; align-items: flex-start; gap: 10px; }
  .enonce { flex: 1; min-width: 0; margin: 0; font-size: 17px; line-height: 1.5; }
  .consigne { margin: 0; font-size: 15px; font-weight: 600; color: var(--encre-douce); }
  .corps { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
  /* Deux colonnes (la figure, la réponse) quand l'EXERCICE a la place, pas la fenêtre : sur un
     ordinateur, le jeu tient dans une colonne de la largeur d'un téléphone (app.css), où la
     réponse n'aurait que 160 px et le pavé s'écraserait (constat du banc du clavier, 10/12). */
  .exercice { container-type: inline-size; }
  @container (min-width: 720px) { .corps:not(.sans-figure) { grid-template-columns: 320px minmax(0, 1fr); align-items: start; } }
  /* Sans figure, la réponse garde une largeur de cahier, même sur un écran large. */
  .corps.sans-figure { max-width: 560px; }
  .figure { max-width: 320px; }
  .reponse { display: grid; gap: 10px; align-content: start; min-width: 0; }
  .verdict { padding: 10px 12px; border-radius: 10px; border-left: 4px solid; display: grid; gap: 4px; }
  .verdict.bon { border-color: #0b6e4f; background: #e1f3ea; }
  .verdict.mauvais { border-color: #c62828; background: #fbe7ea; }
  .verdict .titre { margin: 0; font-weight: 700; }
  .pourquoi { margin: 0; font-size: 15px; line-height: 1.45; }
  .bilan h2 { margin: 6px 0 0; font-size: 40px; }
  .mot { margin: 0; color: var(--encre-douce); line-height: 1.45; }
  .par-gabarit { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  .par-gabarit li { display: flex; justify-content: space-between; gap: 10px; padding: 8px 12px; background: var(--carte); border: 1px solid var(--trait); border-radius: 8px; }
  .par-gabarit li.rate { border-left: 4px solid #c62828; }
  /* Le compte (« 1 / 1 ») ne se casse jamais sur deux lignes, même à côté d'un nom long. */
  .par-gabarit li span:last-child { white-space: nowrap; }
  .invitation { display: grid; gap: 6px; padding: 12px; border-radius: 12px; background: #101a33; color: #fff; }
  .invitation .titre { margin: 0; font-weight: 800; color: #ffe27a; }
  .invitation .mot { color: #dfe7f5; }
  .choix-invitation { display: flex; flex-wrap: wrap; gap: 8px; }
  .choix-invitation > * { flex: 1 1 140px; }
  .invitation .secondaire { border-color: #dfe7f5; color: #dfe7f5; }
  .secondaire { min-height: 44px; border: 2px solid var(--action); border-radius: 22px; background: transparent; color: var(--action); font: inherit; font-weight: 600; }
</style>
