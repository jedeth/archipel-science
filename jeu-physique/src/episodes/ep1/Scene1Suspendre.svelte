<!--
  ÉPISODE 1 — SCÈNE 1 « SUSPENDRE »
  =================================
  CADRAGE.md : « le joueur accroche des masses, chaque allongement pose un point sur le
  graphique. Avant la quatrième masse, il touche l'endroit où le point tombera. »

  LE DÉROULEMENT est une suite de PHASES. À chaque instant, la scène est dans une seule phase,
  qui décide de la consigne affichée et de ce que le joueur a le droit de faire :

    "lire"        toucher le repère pour lire la position du bout du ressort ;
    "suspendre"   prendre une masse dans la réserve et l'accrocher ;
    "soustraire"  calculer l'allongement à partir de deux lectures ;
    "parier"      toucher le graphique, avant la quatrième masse ;
    "fin"         la scène est terminée.

  L'enchaînement :
    lire (à vide) → suspendre → lire → soustraire → suspendre → lire → soustraire → …
    … → parier → suspendre → lire → soustraire → fin

  À la fin, un bouton propose de continuer vers la scène 2. La scène 1 transmet alors
  son carnet (la lecture à vide et les lignes de mesure) au composant parent, par la
  fonction "auContinuer" : les scènes suivantes en ont besoin.
-->
<script>
  import Montage from "../../composants/Montage.svelte";
  import Graphique from "../../composants/Graphique.svelte";
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { creerRessort, positionDuBout, lireRegle } from "../../lib/ressort.js";
  import { calculerAvecUnites } from "../../lib/giac.js";
  import { enTexte, formaterNombre, nombreEnLatex } from "../../lib/valeurs.js";
  import {
    MASSE_MARQUEE, NOMBRE_DE_MASSES, MASSE_DU_PARI,
    creerMasseMarquee, creerLecture, creerMasseTotale, creerAllongement
  } from "./donnees.js";

  // Ce que le composant parent nous donne :
  //   auContinuer : la fonction à appeler quand le joueur veut passer à la scène 2.
  //                 On lui transmet le carnet de la scène. Si le parent n'en donne pas
  //                 (null), le bouton « Continuer » n'est pas affiché.
  let { auContinuer = null } = $props();

  // ---- Le monde ---------------------------------------------------------------
  const ressort = creerRessort();

  // La plus grande valeur de l'axe vertical du graphique, en centimètres.
  // Un pari ne peut pas la dépasser : il sortirait du graphique.
  const ALLONGEMENT_MAX = 25;

  // ---- L'état de la scène -----------------------------------------------------
  // Tout ce qui peut changer pendant la scène est rangé dans des boîtes $state :
  // quand l'une change, l'écran se met à jour tout seul.
  let phase = $state("lire");
  let nbSuspendues = $state(0);         // combien de masses pendent au ressort
  let loupeVisible = $state(false);
  let lectureAVide = $state(null);      // la valeur lue sans masse
  let lectureCourante = $state(null);   // la dernière valeur lue avec des masses
  let masseTotale = $state(null);       // la masse totale actuellement suspendue
  let mesures = $state([]);             // les lignes du carnet : { masse, lecture, allongement }
  let choisies = $state([]);            // les lectures déjà touchées pendant la soustraction
  let pari = $state(null);              // { x, y } : le pari du joueur
  let pariValide = $state(false);
  let saisiePari = $state("");          // ce que le joueur a écrit dans la case du pari
  let remarqueSaisie = $state("");      // une remarque si ce qu'il a écrit n'est pas utilisable
  let message = $state("");           // une remarque ponctuelle (par exemple après une erreur)
  let calculEnCours = $state(false);    // vrai pendant que Giac calcule

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  // La position exacte du bout du ressort, selon le nombre de masses suspendues.
  let position = $derived(positionDuBout(ressort, nbSuspendues * MASSE_MARQUEE));

  // Le texte montré sous la loupe : la dernière lecture faite.
  let lectureTexte = $derived.by(() => {
    if (!loupeVisible) { return null; }
    const derniere = nbSuspendues === 0 ? lectureAVide : lectureCourante;
    return derniere === null ? null : enTexte(derniere);
  });

  // Les points du graphique : un par ligne du carnet.
  let points = $derived(mesures.map((m) => ({ x: m.masse.nombre, y: m.allongement.nombre })));

  // La consigne affichée en haut de l'écran, selon la phase.
  // Règle du cadrage : toute consigne énonce d'abord la situation physique.
  let consigne = $derived.by(() => {
    if (phase === "lire" && nbSuspendues === 0) {
      return "Le ressort ne porte rien. Touche le repère rouge pour lire sa position sur la règle.";
    }
    if (phase === "lire") {
      return "Le ressort s'est allongé, puis la masse s'est immobilisée. Touche le repère rouge pour lire la nouvelle position.";
    }
    if (phase === "suspendre" && nbSuspendues === 0) {
      return "Prends une masse de " + MASSE_MARQUEE + " g dans la réserve et fais-la glisser jusqu'au crochet du ressort.";
    }
    if (phase === "suspendre") {
      return "Ajoute une masse de " + MASSE_MARQUEE + " g sous les précédentes.";
    }
    if (phase === "soustraire" && nbSuspendues === 1) {
      return "De combien le bout du ressort est-il descendu ? Construis la soustraction : touche les deux lectures, dans l'ordre où tu veux les écrire.";
    }
    if (phase === "soustraire") {
      return "Même calcul qu'avant : la position lue avec les masses, moins la position lue sans masse.";
    }
    if (phase === "parier") {
      return (MASSE_DU_PARI - 1) + " masses pendent au ressort, immobiles. Tu vas en ajouter une quatrième. Avant de le faire : touche la ligne pointillée du graphique, à la hauteur où tu penses que le nouveau point tombera, ou écris l'allongement que tu prévois.";
    }
    return "Les quatre mesures sont faites.";
  });

  // ---- Les actions du joueur --------------------------------------------------

  // Le joueur touche le repère : on relève la position sur la règle.
  function lire() {
    const nombre = lireRegle(position);
    loupeVisible = true;
    message = "";
    if (nbSuspendues === 0) {
      lectureAVide = creerLecture(0, nombre);
      phase = "suspendre";
    } else {
      lectureCourante = creerLecture(nbSuspendues, nombre);
      choisies = [];
      phase = "soustraire";
    }
  }

  // Le joueur accroche une masse : le ressort s'allonge, la masse totale est recalculée.
  // "async" : cette fonction attend la réponse de Giac pour l'addition.
  async function suspendre() {
    if (phase !== "suspendre") { return; }
    nbSuspendues = nbSuspendues + 1;
    loupeVisible = false;
    message = "";
    phase = "lire";

    const ajoutee = creerMasseMarquee(nbSuspendues);
    if (masseTotale === null) {
      // Première masse : rien à additionner.
      masseTotale = creerMasseTotale(1, null, ajoutee, { nombre: ajoutee.nombre, unite: ajoutee.unite });
    } else {
      // Giac additionne les deux masses, avec leurs unités.
      const somme = await calculerAvecUnites(masseTotale, "+", ajoutee);
      masseTotale = creerMasseTotale(nbSuspendues, masseTotale, ajoutee, somme);
    }
  }

  // Pendant la soustraction, le joueur touche une lecture.
  // Cette lecture a-t-elle déjà été touchée ? On compare les numéros (id) des valeurs.
  function dejaChoisie(valeur) {
    return choisies.some((v) => v.id === valeur.id);
  }

  async function choisir(valeur) {
    if (calculEnCours || dejaChoisie(valeur)) { return; }
    choisies.push(valeur);
    message = "";
    // Tant qu'il n'y a qu'une lecture choisie, on attend la seconde.
    if (choisies.length < 2) { return; }
    await soustraire(choisies[0], choisies[1]);
  }

  // Le raccourci proposé à partir de la deuxième masse.
  async function memeCalcul() {
    await soustraire(lectureCourante, lectureAVide);
  }

  // Demande à Giac la différence « premiere − seconde », puis en tire les conséquences.
  async function soustraire(premiere, seconde) {
    calculEnCours = true;
    let resultat;
    // "try … catch" : si Giac échoue, on affiche un message au lieu de bloquer la scène.
    try {
      resultat = await calculerAvecUnites(premiere, "-", seconde);
    } catch (erreur) {
      message = "Le calcul a échoué : " + erreur.message;
      choisies = [];
      calculEnCours = false;
      return;
    }
    calculEnCours = false;

    // L'ordre inverse donne un nombre négatif. On ne dit pas « faux » : on montre
    // ce que le résultat voudrait dire physiquement, et on laisse recommencer.
    if (resultat.nombre < 0) {
      message =
        enTexte(premiere) + " − " + enTexte(seconde) + " = " +
        formaterNombre(resultat.nombre, 1).replace("-", "−") + " " + resultat.unite +
        ". Un allongement négatif voudrait dire que le ressort a raccourci. Or il s'est allongé : essaie dans l'autre ordre.";
      choisies = [];
      return;
    }

    // Le calcul est le bon : on crée la valeur, on l'inscrit au carnet, un point apparaît.
    const allongement = creerAllongement(nbSuspendues, lectureCourante, lectureAVide, resultat);
    mesures.push({ masse: masseTotale, lecture: lectureCourante, allongement: allongement });
    choisies = [];

    // Et ensuite ? Le pari avant la quatrième masse, la fin après la dernière.
    if (nbSuspendues === NOMBRE_DE_MASSES) {
      phase = "fin";
    } else if (nbSuspendues === MASSE_DU_PARI - 1) {
      phase = "parier";
    } else {
      phase = "suspendre";
    }
  }

  // Le joueur touche le graphique : il peut déplacer son pari tant qu'il ne l'a pas validé.
  // La case de saisie est alors mise à jour, pour montrer la même valeur que la croix.
  function parier(point) {
    pari = point;
    saisiePari = formaterNombre(point.y, 1);
    remarqueSaisie = "";
  }

  // Le joueur écrit son pari au clavier : à chaque caractère, on essaie de comprendre
  // ce qu'il a écrit et, si c'est un allongement possible, on place la croix.
  function saisirLePari() {
    const texte = saisiePari.trim();
    remarqueSaisie = "";

    // Case vide : pas de pari.
    if (texte === "") {
      pari = null;
      return;
    }

    // En France on écrit 19,5 ; l'ordinateur attend 19.5 : on remplace la virgule.
    const nombre = Number(texte.replace(",", "."));

    // Number(...) rend NaN (« pas un nombre ») quand le texte n'est pas un nombre.
    if (Number.isNaN(nombre)) {
      pari = null;
      remarqueSaisie = "Écris un nombre, par exemple 12,5.";
      return;
    }
    if (nombre < 0 || nombre > ALLONGEMENT_MAX) {
      pari = null;
      remarqueSaisie = "Le graphique va de 0 à " + ALLONGEMENT_MAX + " cm.";
      return;
    }

    // Comme pour le toucher, le pari est arrondi au dixième de centimètre.
    pari = { x: MASSE_DU_PARI * MASSE_MARQUEE, y: Math.round(nombre * 10) / 10 };
  }

  function validerLePari() {
    pariValide = true;
    phase = "suspendre";
  }

  // Le joueur passe à la scène 2 : on transmet au parent une COPIE du carnet.
  // $state.snapshot fabrique une copie ordinaire d'une boîte surveillée : les scènes
  // suivantes ne dépendent ainsi plus de rien qui appartienne à la scène 1, qui va
  // disparaître de l'écran.
  function continuer() {
    auContinuer($state.snapshot({ lectureAVide: lectureAVide, mesures: mesures }));
  }

  // Remet la scène dans son état de départ.
  function recommencer() {
    phase = "lire";
    nbSuspendues = 0;
    loupeVisible = false;
    lectureAVide = null;
    lectureCourante = null;
    masseTotale = null;
    mesures = [];
    choisies = [];
    pari = null;
    pariValide = false;
    saisiePari = "";
    remarqueSaisie = "";
    message = "";
  }

  // L'écriture de la soustraction en cours de construction, en LaTeX.
  // \square dessine une case vide pour chaque lecture pas encore choisie.
  let soustractionEnCours = $derived.by(() => {
    const a = choisies.length > 0 ? nombreEnLatex(choisies[0]) : "\\square";
    const b = choisies.length > 1 ? nombreEnLatex(choisies[1]) : "\\square";
    return a + " - " + b + " = \\;?";
  });
</script>

<div class="scene">
  <!-- La consigne. aria-live : un lecteur d'écran l'annonce quand elle change. -->
  <p class="consigne" aria-live="polite">{consigne}</p>

  <div class="colonnes">
    <!-- Colonne de gauche : le montage. -->
    <div class="colonne-montage">
      <Montage positionCible={position}
               nbSuspendues={nbSuspendues}
               nbDisponibles={NOMBRE_DE_MASSES - nbSuspendues}
               masseEnGrammes={MASSE_MARQUEE}
               peutLire={phase === "lire"}
               peutSuspendre={phase === "suspendre"}
               loupe={loupeVisible}
               lectureTexte={lectureTexte}
               auLire={lire}
               auSuspendre={suspendre} />
    </div>

    <!-- Colonne de droite : le graphique, puis le carnet de mesures. -->
    <div class="colonne-droite">
      <Graphique points={points}
                 titreX="masse suspendue (g)" titreY="allongement (cm)"
                 yMax={ALLONGEMENT_MAX}
                 pari={pari}
                 attendPari={phase === "parier"}
                 xDuPari={MASSE_DU_PARI * MASSE_MARQUEE}
                 auParier={parier} />

      <table class="carnet">
        <thead>
          <tr>
            <th>masse</th>
            <th>position</th>
            <th>allongement</th>
          </tr>
        </thead>
        <tbody>
          {#if lectureAVide !== null}
            <tr>
              <td class="vide">aucune</td>
              <td><ValeurAffichee valeur={lectureAVide} avecSymbole={false} /></td>
              <td class="vide">—</td>
            </tr>
          {/if}
          {#each mesures as m (m.allongement.id)}
            <tr>
              <td><ValeurAffichee valeur={m.masse} avecSymbole={false} /></td>
              <td><ValeurAffichee valeur={m.lecture} avecSymbole={false} /></td>
              <td><ValeurAffichee valeur={m.allongement} avecSymbole={false} /></td>
            </tr>
          {/each}
        </tbody>
      </table>
      {#if lectureAVide !== null}
        <p class="astuce">Touche un nombre pour savoir d'où il vient.</p>
      {/if}
    </div>
  </div>

  <!-- Le panneau du bas : ce que le joueur doit faire maintenant, s'il y a lieu. -->
  <div class="panneau">
    {#if phase === "soustraire"}
      <div class="soustraction"><Formule latex={soustractionEnCours} /></div>
      <div class="choix">
        <!-- La lecture à vide est proposée en premier : c'est l'ordre dans lequel
             les lectures ont été faites, pas l'ordre du calcul. -->
        {#each [lectureAVide, lectureCourante] as lecture (lecture.id)}
          {#if !dejaChoisie(lecture)}
            <ValeurAffichee valeur={lecture} grande auToucher={choisir} />
          {/if}
        {/each}
      </div>
      {#if nbSuspendues > 1}
        <button class="bouton-secondaire" onclick={memeCalcul} disabled={calculEnCours}>
          Même calcul qu'avant
        </button>
      {/if}
    {/if}

    {#if phase === "parier"}
      <!-- La case de saisie : une autre façon de parier que le toucher du graphique.
           bind:value relie la case à la boîte saisiePari, dans les deux sens.
           inputmode="decimal" demande au téléphone son clavier de chiffres, avec la virgule. -->
      <label class="saisie-pari">
        Allongement prévu :
        <input type="text" inputmode="decimal" autocomplete="off" maxlength="5"
               bind:value={saisiePari} oninput={saisirLePari} />
        cm
      </label>
      {#if remarqueSaisie !== ""}
        <p class="note remarque">{remarqueSaisie}</p>
      {/if}

      {#if pari === null}
        <p class="note">Aucun pari pour l'instant.</p>
      {:else}
        <p class="note">Ton pari : un allongement de {formaterNombre(pari.y, 1)} cm pour {pari.x} g. Tu peux encore le déplacer.</p>
        <button class="bouton-principal" onclick={validerLePari}>Je parie</button>
      {/if}
    {/if}

    {#if phase === "fin"}
      {#if pariValide}
        <p class="note">
          Ton pari : {formaterNombre(pari.y, 1)} cm. La mesure : {enTexte(mesures[mesures.length - 1].allongement)}.
        </p>
      {/if}
      <p class="note">Regarde les quatre points du graphique. Que remarques-tu ?</p>
      {#if auContinuer !== null}
        <button class="bouton-principal" onclick={continuer}>Continuer : les flèches</button>
      {:else}
        <p class="suite">Fin de la scène 1.</p>
      {/if}
      <button class="bouton-secondaire" onclick={recommencer}>Recommencer la scène</button>
    {/if}

    {#if message !== ""}
      <p class="message">{message}</p>
    {/if}
  </div>
</div>

<style>
  .scene {
    padding: 0 10px 20px 10px;
  }

  .consigne {
    /* Une hauteur minimale fixe : l'écran ne « saute » pas quand la consigne change de longueur. */
    min-height: 92px;
    margin: 0 0 6px 0;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--carte);
    border: 1px solid var(--trait);
    font-size: 15px;
  }

  .colonnes {
    display: flex;
    gap: 8px;
    align-items: flex-start;
  }

  .colonne-montage {
    flex: 0 0 45%;
  }

  .colonne-droite {
    flex: 1;
    min-width: 0;             /* autorise la colonne à rétrécir sans déborder */
  }

  .carnet {
    width: 100%;
    margin-top: 8px;
    border-collapse: collapse;  /* pas d'espace entre les cases */
    font-size: 12px;
  }

  .carnet th {
    padding: 2px 0;
    font-weight: 600;
    color: var(--encre-douce);
    text-align: center;
  }

  .carnet td {
    padding: 2px 1px;
    text-align: center;
  }

  .carnet .vide {
    color: var(--encre-douce);
  }

  /* Dans le carnet, les étiquettes de valeur sont resserrées pour tenir à trois par ligne.
     :global(…) permet de viser un élément dessiné par un AUTRE composant (ValeurAffichee). */
  .carnet :global(.valeur) {
    min-height: 34px;
    padding: 2px 4px;
    border-left-width: 4px;
    font-size: 12px;
  }

  .astuce {
    margin: 6px 0 0 0;
    font-size: 12px;
    color: var(--encre-douce);
    text-align: center;
  }

  .panneau {
    display: flex;
    flex-direction: column;   /* les éléments s'empilent */
    align-items: center;
    gap: 10px;
    margin-top: 10px;
  }

  .soustraction {
    font-size: 20px;
  }

  .choix {
    display: flex;
    gap: 12px;
    min-height: 52px;
  }

  .note {
    margin: 0;
    text-align: center;
  }

  .remarque {
    font-size: 14px;
    color: #a35a00;
  }

  /* La case où l'on écrit son pari, avec son intitulé et son unité sur une ligne. */
  .saisie-pari {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .saisie-pari input {
    width: 76px;
    min-height: 48px;         /* la taille conseillée pour un doigt */
    padding: 0 8px;
    border: 2px solid var(--action);
    border-radius: 10px;
    background: var(--carte);
    color: var(--encre);
    /* 17px : en dessous de 16px, certains téléphones zooment sur la case quand on la touche. */
    font-size: 17px;
    text-align: center;
  }

  .suite {
    margin: 0;
    font-size: 14px;
    color: var(--encre-douce);
    text-align: center;
  }

  .message {
    margin: 0;
    padding: 10px 12px;
    border-left: 5px solid #d97706;
    border-radius: 8px;
    background: #fff6e5;
    font-size: 14px;
  }
</style>
