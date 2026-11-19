<!--
  COMPOSANT « MONTAGE »
  =====================
  Le dessin de l'expérience : un support, un ressort vertical, une règle graduée,
  un repère rouge au bout du ressort, des masses suspendues, et une réserve de masses.

  Le dessin est fait en SVG : chaque trait est un objet de la page (une ligne, un rectangle),
  que l'on peut donc colorer, animer et rendre touchable.

  REPÈRE DU DESSIN. Le dessin a ses propres unités, indépendantes de la taille de l'écran :
  il mesure 220 de large et 470 de haut (attribut viewBox). L'écran l'agrandit ou le réduit
  d'un seul bloc. Dans ces unités, 1 cm de règle vaut 10, et le zéro de la règle est à y = 30.
  Attention : en SVG, l'axe y pointe vers le BAS.

  Ce composant ne décide de rien : il montre ce qu'on lui dit et prévient son parent
  quand le joueur agit (fonctions "auLire" et "auSuspendre").

  POUR LA SCÈNE 2 (« les flèches »), il sait aussi, si on le lui demande :
    - laisser le joueur saisir les masses suspendues et les déplacer au doigt, par un
      anneau dessiné sous elles (fonctions "auTirer" et "auLacher") ;
    - dessiner les flèches des forces : le poids, la force du ressort et leur somme ;
    - marquer des positions fixes par un trait pointillé (« à vide », « repos »).
  Tous ces réglages sont facultatifs : sans eux, le montage se comporte comme dans la scène 1.
-->
<script>
  // Tween anime une valeur : au lieu de sauter de 12 à 16,9, elle y glisse en douceur.
  import { Tween } from "svelte/motion";
  // elasticOut : la valeur dépasse un peu sa cible et revient, comme une masse
  // qui oscille brièvement avant de s'immobiliser au bout du ressort.
  import { elasticOut } from "svelte/easing";
  // Le composant qui dessine une flèche de force (scène 2).
  import Fleche from "./Fleche.svelte";

  let {
    positionCible,            // où doit se trouver le bout du ressort, en cm sur la règle
    nbSuspendues = 0,         // combien de masses pendent au ressort
    nbDisponibles = 0,        // combien de masses restent dans la réserve
    masseEnGrammes = 100,     // la valeur gravée sur chaque masse
    gravure = null,           // (scène 4) un autre texte à écrire sur les masses suspendues,
                              // par exemple « ? » pour un objet de masse inconnue
    peutLire = false,         // le repère est-il touchable en ce moment ?
    peutSuspendre = false,    // peut-on prendre une masse dans la réserve ?
    loupe = false,            // la loupe est-elle affichée ?
    lectureTexte = null,      // le texte de la lecture, sous la loupe ("16,9 cm")
    auLire = () => {},        // appelée quand le joueur touche le repère
    auSuspendre = () => {},   // appelée quand le joueur accroche une masse

    // ---- Réglages ajoutés pour la scène 2. Tous facultatifs. ----
    immediat = false,         // true : le dessin suit positionCible sans l'animer (le parent s'en charge)
    peutTirer = false,        // le joueur peut-il saisir les masses suspendues et les déplacer ?
    auTirer = () => {},       // appelée avec la position demandée (en cm) tant que le doigt tient les masses
    auLacher = () => {},      // appelée quand le doigt lâche les masses
    reperes = [],             // positions fixes à marquer : [{ cm: 12, nom: "à vide" }, …]
    // Les flèches de force, ou null pour n'en dessiner aucune. Un objet de la forme :
    //   { poids: 5.9, ressort: -5.9, somme: 0, proposition: false }
    // Chaque nombre est une longueur EN CENTIMÈTRES DE RÈGLE, avec un signe :
    // positif = vers le bas, négatif = vers le haut. Une force à ne pas dessiner vaut null.
    // "proposition" à true dessine le ressort et la somme en pointillés (une hypothèse).
    // "nomSomme" (facultatif) remplace le mot « somme » écrit à côté de sa flèche.
    // "vitesse" (facultatif, épisode 2) : la flèche de la vitesse des masses, dans la même
    // unité de longueur. Ce n'est pas une force : elle a sa propre couleur.
    fleches = null,
    // Scène 3 : dessiner la flèche de l'ÉCART, depuis cette position (en cm) jusqu'au bout
    // du ressort. null pour ne pas la dessiner. Ce n'est pas une force mais un déplacement.
    ecartDepuis = null,
    // Épisode 2 : true quand le joueur n'a rien à faire glisser sur ce montage. Le doigt
    // posé dessus peut alors faire défiler la page, ce qui est interdit par défaut.
    defilable = false,
    // Épisode 3a : true pour dessiner le ressort d'un trait plus épais et plus sombre.
    // C'est ainsi qu'on reconnaît un ressort plus raide.
    ressortRaide = false
  } = $props();

  // ---- Dimensions du dessin -------------------------------------------------
  const Y_ZERO = 30;          // hauteur du zéro de la règle (et du support)
  const PAR_CM = 10;          // unités de dessin par centimètre
  const LONGUEUR_REGLE = 38;  // la règle va de 0 à 38 cm
  const X_RESSORT = 100;      // l'axe vertical du ressort
  const HAUT_MASSE = 22;      // hauteur d'une masse
  const LARG_MASSE = 44;      // largeur d'une masse
  const PAS_MASSE = 24;       // distance entre deux masses empilées

  // Transforme une position en cm sur la règle en hauteur y dans le dessin.
  function y(cm) {
    return Y_ZERO + cm * PAR_CM;
  }

  // ---- Animation du ressort -------------------------------------------------
  // "position.current" est la position affichée à cet instant ; elle rejoint la cible en 1,2 s.
  const position = new Tween(positionCible, { duration: 1200, easing: elasticOut });

  // $effect : un morceau de code que Svelte relance chaque fois qu'une donnée
  // qu'il utilise change. Ici : dès que la cible change, on lance l'animation.
  $effect(() => {
    // En mode « immédiat », c'est le parent qui anime la position : on ne lance rien ici.
    if (!immediat) {
      position.set(positionCible);
    }
  });

  // La position réellement dessinée à cet instant, en cm sur la règle :
  //   - en mode immédiat, exactement celle que le parent demande ;
  //   - sinon, celle de notre animation, en route vers la cible.
  // (L'écriture « condition ? a : b » veut dire : si la condition est vraie, a ; sinon, b.)
  let positionAffichee = $derived(immediat ? positionCible : position.current);

  // La hauteur du bout du ressort dans le dessin, à cet instant.
  let yBout = $derived(y(positionAffichee));

  // ---- Le tracé du ressort --------------------------------------------------
  // Un ressort est dessiné comme une ligne en zigzag entre le support et le bout.
  // On rend la liste des points sous la forme "x1,y1 x2,y2 …" attendue par <polyline>.
  function traceDuRessort(yHaut, yBas) {
    const DROIT = 8;          // petit bout droit à chaque extrémité
    const DEMI_SPIRES = 14;   // nombre de zigzags
    const AMPLITUDE = 13;     // demi-largeur du zigzag
    const points = [[X_RESSORT, yHaut], [X_RESSORT, yHaut + DROIT]];
    const hauteur = yBas - yHaut - 2 * DROIT;
    for (let i = 0; i < DEMI_SPIRES; i = i + 1) {
      // Un point à gauche, le suivant à droite, et ainsi de suite.
      const cote = i % 2 === 0 ? -1 : 1;
      const yPoint = yHaut + DROIT + ((i + 0.5) / DEMI_SPIRES) * hauteur;
      points.push([X_RESSORT + cote * AMPLITUDE, yPoint]);
    }
    points.push([X_RESSORT, yBas - DROIT], [X_RESSORT, yBas]);
    return points.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  }

  // ---- Les graduations de la règle ------------------------------------------
  // Une graduation par centimètre ; plus longue et numérotée tous les 5 cm.
  const graduations = [];
  for (let cm = 0; cm <= LONGUEUR_REGLE; cm = cm + 1) {
    graduations.push({ cm: cm, longue: cm % 5 === 0 });
  }

  // ---- La loupe -------------------------------------------------------------
  // La règle est graduée en millimètres, mais à cette échelle on ne les distingue pas.
  // La loupe montre la règle grossie 5 fois autour du repère.
  const LOUPE = { x: 120, y: 40, largeur: 92, hauteur: 150, parCm: 50 };
  const yCentreLoupe = LOUPE.y + LOUPE.hauteur / 2;

  // Les graduations visibles dans la loupe : tous les millimètres, à 1,6 cm de part et d'autre.
  let graduationsLoupe = $derived.by(() => {
    const centre = positionAffichee;
    const liste = [];
    const premier = Math.ceil((centre - 1.6) * 10);
    const dernier = Math.floor((centre + 1.6) * 10);
    for (let mm = premier; mm <= dernier; mm = mm + 1) {
      liste.push({
        mm: mm,
        y: yCentreLoupe + (mm / 10 - centre) * LOUPE.parCm,
        // 22 pour un centimètre entier, 14 pour un demi-centimètre, 8 pour un millimètre.
        longueur: mm % 10 === 0 ? 22 : mm % 5 === 0 ? 14 : 8,
        numero: mm % 10 === 0 ? String(mm / 10) : null
      });
    }
    return liste;
  });

  // ---- Faire glisser une masse ----------------------------------------------
  let dessin;                       // la balise <svg>, remplie par bind:this plus bas
  let glisse = $state(null);        // null, ou { x, y, departX, departY, aBouge }

  // Où la masse doit-elle être lâchée pour s'accrocher ? Sous la dernière masse suspendue.
  let yCrochet = $derived(yBout + 12 + nbSuspendues * PAS_MASSE);

  // Transforme la position du doigt sur l'écran en position dans le repère du dessin.
  function versLeDessin(evenement) {
    const point = new DOMPoint(evenement.clientX, evenement.clientY);
    return point.matrixTransform(dessin.getScreenCTM().inverse());
  }

  // Le doigt se pose sur la masse du dessus de la réserve.
  function debutGlisse(evenement) {
    if (!peutSuspendre) { return; }
    // setPointerCapture : la masse continue de recevoir les mouvements du doigt
    // même s'il sort de son rectangle.
    evenement.currentTarget.setPointerCapture(evenement.pointerId);
    const p = versLeDessin(evenement);
    glisse = { x: p.x, y: p.y, departX: p.x, departY: p.y, aBouge: false };
  }

  // Le doigt se déplace.
  function suiteGlisse(evenement) {
    if (glisse === null) { return; }
    const p = versLeDessin(evenement);
    glisse.x = p.x;
    glisse.y = p.y;
    // Math.hypot calcule la distance parcourue depuis le départ (théorème de Pythagore).
    if (Math.hypot(p.x - glisse.departX, p.y - glisse.departY) > 6) {
      glisse.aBouge = true;
    }
  }

  // Le doigt se lève.
  function finGlisse() {
    if (glisse === null) { return; }
    const distanceAuCrochet = Math.hypot(glisse.x - X_RESSORT, glisse.y - (yCrochet + HAUT_MASSE / 2));
    // La masse s'accroche si elle est lâchée près du crochet… ou si le joueur l'a
    // simplement touchée sans la déplacer (plus commode pour qui préfère toucher).
    const accrochee = distanceAuCrochet < 60 || !glisse.aBouge;
    glisse = null;
    if (accrochee) { auSuspendre(); }
  }

  // ---- Déplacer les masses suspendues (scène 2) -------------------------------
  // null tant que personne ne tient les masses ; sinon { decalage }.
  let prise = $state(null);

  // Le doigt se pose sur les masses suspendues.
  function debutTirer(evenement) {
    if (!peutTirer) { return; }
    evenement.currentTarget.setPointerCapture(evenement.pointerId);
    const p = versLeDessin(evenement);
    // Le doigt ne se pose pas exactement à la hauteur du bout du ressort. On retient
    // l'écart entre les deux : ainsi les masses ne « sautent » pas sous le doigt.
    prise = { decalage: p.y - yBout };
    // On prévient tout de suite le parent : le doigt tient les masses, là où elles sont.
    auTirer(positionAffichee);
  }

  // Le doigt se déplace en tenant les masses.
  function suiteTirer(evenement) {
    if (prise === null) { return; }
    const p = versLeDessin(evenement);
    // La hauteur où le doigt voudrait amener le bout du ressort, dans le dessin…
    const yVoulu = p.y - prise.decalage;
    // … puis la même en centimètres sur la règle : c'est le calcul de la fonction y(), à l'envers.
    // Le parent décide jusqu'où on a le droit d'aller.
    auTirer((yVoulu - Y_ZERO) / PAR_CM);
  }

  // Le doigt lâche les masses (ou le téléphone interrompt le geste).
  function finTirer() {
    if (prise === null) { return; }
    prise = null;
    auLacher();
  }

  // ---- Où dessiner les flèches (scène 2) --------------------------------------
  // Pour rester lisibles, les flèches sont dessinées À CÔTÉ des masses, pas dessus.
  const X_FLECHES = 136;      // l'axe des flèches du poids et du ressort, juste à droite des masses
  const X_SOMME = 192;        // l'axe de la flèche de la somme, plus à droite

  // La hauteur du milieu de la pile de masses : la flèche du poids part de là.
  // La pile commence 12 sous le bout du ressort (le crochet). Sa hauteur vaut
  // nbSuspendues × PAS_MASSE, moins le petit vide sous la dernière masse.
  let yCentreMasses = $derived(
    yBout + 12 + (nbSuspendues * PAS_MASSE - (PAS_MASSE - HAUT_MASSE)) / 2
  );

  // ---- La poignée (scène 2) ---------------------------------------------------
  // Un doigt posé sur les masses cacherait les flèches. On dessine donc un anneau SOUS les
  // masses : le joueur le saisit, et tout ce qu'il doit regarder reste visible au-dessus.
  // La hauteur du bas de la pile de masses :
  let yBasMasses = $derived(yBout + 12 + nbSuspendues * PAS_MASSE - (PAS_MASSE - HAUT_MASSE));
  const FIL_POIGNEE = 12;     // longueur du petit fil entre la dernière masse et l'anneau
  const RAYON_POIGNEE = 9;    // rayon de l'anneau
  // La hauteur du centre de l'anneau.
  let yPoignee = $derived(yBasMasses + FIL_POIGNEE + RAYON_POIGNEE);

  // Les masses de la réserve, empilées en bas à droite. L'indice 0 est celle du bas.
  const X_RESERVE = 163;
  const Y_RESERVE = 436;
</script>

<svg bind:this={dessin} viewBox="0 0 220 470" class="montage" class:defilable role="img"
     aria-label="Un ressort vertical accroché à un support, à côté d'une règle graduée">

  <!-- Le support : une barre horizontale fixe, à la hauteur du zéro de la règle. -->
  <rect x="40" y={Y_ZERO - 12} width="110" height="12" class="support" />
  <!-- Des hachures au-dessus du support, signe conventionnel d'un objet fixe. -->
  {#each [0, 1, 2, 3, 4, 5, 6, 7] as i (i)}
    <line x1={48 + i * 13} y1={Y_ZERO - 12} x2={56 + i * 13} y2={Y_ZERO - 20} class="hachure" />
  {/each}

  <!-- La règle graduée. -->
  <rect x="10" y={Y_ZERO} width="34" height={LONGUEUR_REGLE * PAR_CM} class="regle" />
  {#each graduations as g (g.cm)}
    <line x1={g.longue ? 30 : 37} y1={y(g.cm)} x2="44" y2={y(g.cm)} class="graduation" />
    {#if g.longue}
      <text x="27" y={y(g.cm) + 3.5} class="numero">{g.cm}</text>
    {/if}
  {/each}
  <text x="27" y={Y_ZERO + LONGUEUR_REGLE * PAR_CM + 14} class="unite-regle">cm</text>

  <!-- Scène 2 : des positions fixes, marquées par un trait pointillé et un nom. -->
  {#each reperes as r (r.nom)}
    <line x1="44" y1={y(r.cm)} x2="126" y2={y(r.cm)} class="trait-fixe" />
    <text x="50" y={y(r.cm) - 3} class="nom-fixe">{r.nom}</text>
  {/each}

  <!-- Le ressort, du support jusqu'à son bout. -->
  <polyline points={traceDuRessort(Y_ZERO, yBout)} class="ressort" class:raide={ressortRaide} />

  <!-- Le repère rouge : un trait horizontal fixé au bout du ressort, qui pointe la règle. -->
  <line x1="44" y1={yBout} x2={X_RESSORT + 16} y2={yBout} class="repere" />
  <polygon points="44,{yBout} 52,{yBout - 4} 52,{yBout + 4}" class="pointe-repere" />

  <!-- Le crochet sous le bout du ressort. -->
  <line x1={X_RESSORT} y1={yBout} x2={X_RESSORT} y2={yBout + 12} class="crochet" />

  <!-- Les masses suspendues, empilées sous le crochet. -->
  {#each Array(nbSuspendues) as _, i (i)}
    <!-- class:prenable entoure les masses de la couleur d'action quand on peut les saisir. -->
    <g transform="translate({X_RESSORT - LARG_MASSE / 2}, {yBout + 12 + i * PAS_MASSE})"
       class:prenable={peutTirer}>
      <rect width={LARG_MASSE} height={HAUT_MASSE} rx="3" class="masse" class:inconnue={gravure !== null} />
      <!-- « ?? » : si aucune autre gravure n'est demandée, on écrit la masse en grammes. -->
      <text x={LARG_MASSE / 2} y="15" class="gravure">{gravure ?? masseEnGrammes + " g"}</text>
    </g>
  {/each}

  <!-- Scène 2 : les flèches des forces. Leur longueur arrive en centimètres de règle :
       on la multiplie par PAR_CM pour l'avoir en unités du dessin. -->
  {#if fleches !== null}
    {#if fleches.ressort !== null}
      <!-- La force du ressort part du bout du ressort : c'est là qu'il tient les masses. -->
      <Fleche x={X_FLECHES} y={yBout} longueur={fleches.ressort * PAR_CM}
              sorte="ressort" proposition={fleches.proposition} />
      <text x={X_FLECHES + 8} y={yBout - 5} class="nom-fleche de-ressort">ressort</text>
    {/if}
    {#if fleches.poids !== null}
      <!-- Le poids part du milieu des masses. -->
      <Fleche x={X_FLECHES} y={yCentreMasses} longueur={fleches.poids * PAR_CM} sorte="poids" />
      <text x={X_FLECHES + 8} y={yCentreMasses + 30} class="nom-fleche de-poids">poids</text>
    {/if}
    {#if fleches.somme !== null}
      <!-- La somme des deux forces, dessinée à part, à la hauteur du milieu des masses. -->
      <Fleche x={X_SOMME} y={yCentreMasses} longueur={fleches.somme * PAR_CM}
              sorte="somme" proposition={fleches.proposition} />
      <!-- « ?? » : si aucun autre nom n'est donné (nomSomme), on écrit « somme ».
           Quand la flèche de la vitesse est dessinée aussi (épisode 2), ce nom est écrit
           plus bas, pour ne pas chevaucher le mot « vitesse ». -->
      <text x={X_SOMME - 8} y={yCentreMasses + ((fleches.vitesse ?? null) !== null ? 16 : 3.5)}
            class="nom-fleche de-somme">{fleches.nomSomme ?? "somme"}</text>
    {/if}
    <!-- Épisode 2 : la flèche de la vitesse, à la place habituelle du poids.
         « ?? null » : les scènes de l'épisode 1 ne donnent pas ce champ ; il vaut alors
         « undefined », que l'on traite comme « pas de flèche ». -->
    {#if (fleches.vitesse ?? null) !== null}
      <Fleche x={X_FLECHES} y={yCentreMasses} longueur={fleches.vitesse * PAR_CM} sorte="vitesse" />
      <text x={X_FLECHES + 8} y={yCentreMasses - 8} class="nom-fleche de-vitesse">vitesse</text>
    {/if}
  {/if}

  <!-- Scène 3 : la flèche de l'écart, entre la règle et le ressort. Elle part de la position
       de référence et va jusqu'au bout du ressort : sa longueur est donc yBout moins le départ. -->
  {#if ecartDepuis !== null}
    <Fleche x={76} y={y(ecartDepuis)} longueur={yBout - y(ecartDepuis)} sorte="ecart" />
    <text x="66" y={(y(ecartDepuis) + yBout) / 2 + 4} class="nom-fleche de-ecart">x</text>
  {/if}

  <!-- Scène 2 : la poignée, puis la zone où le doigt saisit. -->
  {#if peutTirer}
    <!-- Le fil et l'anneau, sous la dernière masse. -->
    <line x1={X_RESSORT} y1={yBasMasses} x2={X_RESSORT} y2={yBasMasses + FIL_POIGNEE} class="fil-poignee" />
    <circle cx={X_RESSORT} cy={yPoignee} r={RAYON_POIGNEE} class="anneau-poignee" />
    <!-- Tant que personne ne tient l'anneau, un halo bat autour de lui pour inviter à le saisir. -->
    {#if prise === null}
      <circle cx={X_RESSORT} cy={yPoignee} r={RAYON_POIGNEE} class="halo halo-poignee" />
    {/if}

    <!-- La zone sensible : invisible, elle couvre les masses ET l'anneau, avec de la marge,
         pour être facile à attraper. Elle est dessinée en dernier pour passer par-dessus.
         onlostpointercapture : si le téléphone retire le geste au doigt, on lâche proprement. -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <rect x={X_RESSORT - LARG_MASSE / 2 - 14} y={yBout + 2}
          width={LARG_MASSE + 28} height={yPoignee + RAYON_POIGNEE + 12 - (yBout + 2)}
          class="zone-touchable poignee" class:tenue={prise !== null}
          onpointerdown={debutTirer}
          onpointermove={suiteTirer}
          onpointerup={finTirer}
          onpointercancel={finTirer}
          onlostpointercapture={finTirer} />
  {/if}

  <!-- La zone touchable du repère, plus grande que le trait pour être facile à viser.
       Elle n'existe que quand une lecture est attendue. -->
  {#if peutLire}
    <circle cx={X_RESSORT + 16} cy={yBout} r="9" class="halo" />
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <rect x="44" y={yBout - 24} width="92" height="48" class="zone-touchable"
          role="button" tabindex="0" aria-label="Lire la position du repère sur la règle"
          onclick={auLire} />
  {/if}

  <!-- La loupe. -->
  {#if loupe}
    <!-- clipPath : tout ce qui dépasse du cadre de la loupe est caché. -->
    <clipPath id="cadre-loupe">
      <rect x={LOUPE.x} y={LOUPE.y} width={LOUPE.largeur} height={LOUPE.hauteur} rx="10" />
    </clipPath>
    <g clip-path="url(#cadre-loupe)">
      <rect x={LOUPE.x} y={LOUPE.y} width={LOUPE.largeur} height={LOUPE.hauteur} class="fond-loupe" />
      <!-- Le morceau de règle grossi, sur la gauche de la loupe. -->
      <rect x={LOUPE.x} y={LOUPE.y} width="52" height={LOUPE.hauteur} class="regle" />
      {#each graduationsLoupe as g (g.mm)}
        <line x1={LOUPE.x + 52 - g.longueur} y1={g.y} x2={LOUPE.x + 52} y2={g.y} class="graduation" />
        {#if g.numero !== null}
          <text x={LOUPE.x + 16} y={g.y + 5} class="numero-loupe">{g.numero}</text>
        {/if}
      {/each}
      <!-- Le repère, vu dans la loupe : toujours au milieu. -->
      <line x1={LOUPE.x} y1={yCentreLoupe} x2={LOUPE.x + LOUPE.largeur} y2={yCentreLoupe} class="repere" />
    </g>
    <rect x={LOUPE.x} y={LOUPE.y} width={LOUPE.largeur} height={LOUPE.hauteur} rx="10" class="cadre-loupe" />
    {#if lectureTexte !== null}
      <text x={LOUPE.x + LOUPE.largeur / 2} y={LOUPE.y + LOUPE.hauteur + 18} class="lecture">{lectureTexte}</text>
    {/if}
  {/if}

  <!-- La réserve de masses. Seule celle du dessus peut être prise. -->
  {#if nbDisponibles > 0}
    <text x={X_RESERVE + LARG_MASSE / 2} y={Y_RESERVE - nbDisponibles * 26 + 14} class="titre-reserve">masses</text>
  {/if}
  {#each Array(nbDisponibles) as _, i (i)}
    {@const dessus = i === nbDisponibles - 1}
    {@const enMain = dessus && glisse !== null}
    <!-- Si la masse est tenue par le doigt, elle suit le doigt ; sinon elle reste dans la pile. -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <g transform="translate({enMain ? glisse.x - LARG_MASSE / 2 : X_RESERVE}, {enMain ? glisse.y - HAUT_MASSE / 2 : Y_RESERVE - i * 26})"
       class:prenable={dessus && peutSuspendre}
       onpointerdown={dessus ? debutGlisse : null}
       onpointermove={dessus ? suiteGlisse : null}
       onpointerup={dessus ? finGlisse : null}
       onpointercancel={dessus ? finGlisse : null}>
      <!-- Un rectangle invisible plus grand que la masse, pour qu'elle soit facile à saisir. -->
      {#if dessus && peutSuspendre}
        <rect x="-10" y="-12" width={LARG_MASSE + 20} height={HAUT_MASSE + 24} class="zone-touchable" />
      {/if}
      <rect width={LARG_MASSE} height={HAUT_MASSE} rx="3" class="masse" />
      <text x={LARG_MASSE / 2} y="15" class="gravure">{masseEnGrammes} g</text>
    </g>
  {/each}
</svg>

<style>
  .montage {
    display: block;
    width: 100%;
    height: auto;
    /* Le doigt posé sur le dessin ne fait pas défiler la page : indispensable
       pour pouvoir faire glisser une masse. */
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
  }

  /* Épisode 2 : un montage où rien ne se fait glisser laisse le doigt faire défiler la page
     de haut en bas (pan-y). */
  .montage.defilable {
    touch-action: pan-y;
  }

  .support   { fill: #6b5b4b; }
  .hachure   { stroke: #6b5b4b; stroke-width: 1.5; }
  .regle     { fill: #f6e7a8; stroke: #b59b3a; stroke-width: 1; }
  .graduation { stroke: #4a3f18; stroke-width: 0.8; }
  .numero    { font-size: 9px; text-anchor: end; fill: #4a3f18; }
  .unite-regle { font-size: 9px; text-anchor: middle; fill: #4a3f18; }
  .ressort   { fill: none; stroke: #55606e; stroke-width: 2.2; stroke-linejoin: round; }
  /* Épisode 3a : le ressort plus raide, au fil plus épais et plus sombre. */
  .ressort.raide { stroke: #2b3440; stroke-width: 3.6; }
  .repere    { stroke: var(--repere); stroke-width: 2; }
  .pointe-repere { fill: var(--repere); }
  .crochet   { stroke: #55606e; stroke-width: 2.2; }
  .masse     { fill: #b9bec6; stroke: #5c6370; stroke-width: 1.2; }
  /* Scène 4 : l'objet de masse inconnue a une autre couleur que les masses marquées. */
  .masse.inconnue { fill: #e8c58a; stroke: #8a5a14; }
  .gravure   { font-size: 10px; text-anchor: middle; fill: #2b2f36; font-weight: 600; pointer-events: none; }
  .titre-reserve { font-size: 9px; text-anchor: middle; fill: var(--encre-douce); }

  /* Un rectangle invisible mais sensible au toucher. */
  .zone-touchable { fill: transparent; cursor: pointer; }

  /* Le halo qui bat autour du repère pour inviter à le toucher. */
  .halo {
    fill: none;
    stroke: var(--repere);
    stroke-width: 2;
    animation: battement 1.2s ease-in-out infinite;
    transform-box: fill-box;
    transform-origin: center;
  }

  @keyframes battement {
    0%   { transform: scale(0.7); opacity: 0.9; }
    100% { transform: scale(1.9); opacity: 0; }
  }

  /* La masse que l'on peut prendre est entourée de la couleur d'action. */
  .prenable .masse { stroke: var(--action); stroke-width: 2.4; }
  .prenable { cursor: grab; }

  /* Scène 2 : les positions fixes (« à vide », « repos »). */
  .trait-fixe { stroke: var(--encre-douce); stroke-width: 1; stroke-dasharray: 3 3; }
  .nom-fixe   { font-size: 8.5px; font-style: italic; fill: var(--encre-douce); }

  /* Scène 2 : le nom écrit à côté de chaque flèche, de la même couleur qu'elle. */
  .nom-fleche { font-size: 9.5px; font-weight: 700; pointer-events: none; }
  .nom-fleche.de-poids   { fill: var(--fleche-poids); }
  .nom-fleche.de-ressort { fill: var(--fleche-ressort); }
  .nom-fleche.de-vitesse { fill: var(--fleche-vitesse); }
  /* text-anchor: end : le texte se termine au point indiqué, au lieu d'y commencer. */
  .nom-fleche.de-somme   { fill: var(--fleche-somme); text-anchor: end; }
  .nom-fleche.de-ecart   { fill: var(--fleche-ecart); text-anchor: end; font-style: italic; font-size: 12px; }

  /* Scène 2 : l'anneau à saisir, de la couleur de tout ce qui se touche. */
  .fil-poignee    { stroke: var(--action); stroke-width: 1.6; }
  .anneau-poignee { fill: var(--fond); stroke: var(--action); stroke-width: 3; }
  /* Le halo de l'anneau reprend l'animation du repère, dans la couleur d'action. */
  .halo-poignee   { stroke: var(--action); }

  /* Scène 2 : la main ouverte quand on peut saisir les masses, fermée quand on les tient. */
  .poignee       { cursor: grab; }
  .poignee.tenue { cursor: grabbing; }

  .fond-loupe  { fill: #ffffff; }
  .cadre-loupe { fill: none; stroke: var(--encre); stroke-width: 2; }
  .numero-loupe { font-size: 14px; text-anchor: middle; fill: #4a3f18; font-weight: 600; }
  .lecture     { font-size: 14px; text-anchor: middle; fill: var(--lue); font-weight: 700; }
</style>
