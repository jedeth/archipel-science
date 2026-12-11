<!--
  LE CLAVIER MATHÉMATIQUE : UNE CASE DE RÉPONSE
  =============================================
  Tranche E2 bis (10 décembre 2026, conception dans
  olympiade/docs/superpowers/specs/2026-12-10-clavier-mathematique-design.md, § 4).

  Une case où l'élève écrit sa réponse comme dans son cahier : une vraie fraction, une vraie
  racine. C'est un champ MathLive (l'élément <math-field>), réglé pour le jeu :
    - son propre clavier ne s'ouvre jamais : nos touches (Pave.svelte) le remplacent. Le champ
      caché qui reçoit les frappes porte inputmode=none : le clavier du téléphone reste fermé
      lui aussi ;
    - pas de menu, et les deux petits boutons que MathLive met dans le champ sont masqués ;
    - les parenthèses « intelligentes » : taper « ( » pose aussi la fermante, en pâle ;
    - les couleurs du jeu, même si le téléphone est réglé en thème sombre (la case sélectionnée
      comprise : sans réglage, elle passait d'un bleu pâle à un bleu vif).

  MathLive doit être chargé AVANT que cette case n'apparaisse (chargerMathLive, dans mathlive.js) :
  c'est SaisieMath.svelte qui s'en occupe, et qui la montre ensuite.

  Ce que la case sait faire pour SaisieMath (des fonctions « export », appelées par bind:this) :
    ecrire(action)         écrire ce que fait une touche du pavé (touches.js) ;
    curseur()              dire où est le curseur : { position, dernier } ;
    prendreLeCurseurAu(b)  prendre le curseur, au « debut » ou à la « fin » de la case.
-->
<script>
  import { onMount } from "svelte";
  import { effacementBloque } from "./touches.js";

  /*
    Ce que donne l'écran qui utilise la case :
      valeur         le LaTeX de la case, lu et écrit (bind:valeur) ;
      etiquette      ce que dit un lecteur d'écran (« L'abscisse ») ;
      lectureSeule   vrai après la correction : la réponse reste affichée, on ne la change plus ;
      fige           vrai pendant que Giac corrige : on ne peut plus écrire, mais la case garde le
                     curseur (si la réponse est illisible, on reprend là où l'on était) ;
      prendLeCurseur vrai pour la première case : le curseur y est dès qu'elle apparaît ;
      onactif        appelé quand la case reçoit le curseur (les touches écrivent alors dedans) ;
      onentree       appelé quand on appuie sur Entrée, au clavier de l'ordinateur.
  */
  let { valeur = $bindable(""), etiquette, lectureSeule = false, fige = false, prendLeCurseur = false, onactif, onentree } = $props();

  // L'élément <math-field>, donné par bind:this.
  let champ;

  onMount(() => {
    // Le clavier de MathLive ne s'ouvre jamais tout seul (« manual ») : nos touches le remplacent.
    champ.mathVirtualKeyboardPolicy = "manual";
    // Pas de menu (le petit bouton « ≡ » de MathLive, et son menu au clic droit).
    champ.menuItems = [];
    // Taper « ( » pose aussi « ) », en pâle, jusqu'à ce qu'on la tape à son tour.
    champ.smartFence = true;
    // Pas d'exposant « intelligent » : sans ce réglage, MathLive sort le curseur de l'exposant
    // après un chiffre, et « 2^10 » donnait 2¹ suivi de 0 (constat de la relecture). L'exposant
    // s'arrête quand on le quitte soi-même (→).
    champ.smartSuperscript = false;
    champ.value = valeur;
    // preventScroll : prendre le curseur ne fait pas défiler la page (l'énoncé reste en vue).
    if (prendLeCurseur) champ.focus({ preventScroll: true });
  });

  // Après la correction, la case passe en lecture seule (et redevient modifiable si besoin).
  // Elle rend aussi le curseur : sans cela, elle garderait l'allure de la case active.
  // Pendant la correction (fige), elle est aussi en lecture seule, mais garde le curseur : ce
  // qu'on taperait alors ne serait pas jugé, et la case montrerait autre chose que le verdict.
  $effect(() => {
    champ.readOnly = lectureSeule || fige;
    if (lectureSeule) champ.blur();
  });

  // Si l'écran change la valeur lui-même (il la vide, par exemple), la case la suit. Sans
  // « silenceNotifications », ce changement renverrait un événement « input » à l'écran.
  $effect(() => {
    if (champ.value !== valeur) champ.setValue(valeur, { silenceNotifications: true });
  });

  /*
    Écrit dans la case ce que fait une touche du pavé.
    Reçoit : action : l'action d'une touche (touches.js) : « taper », « poser » ou « commande ».
    Renvoie : rien. Le curseur reste dans la case.
  */
  export function ecrire(action) {
    if (action.sorte === "taper") {
      // Une vraie frappe, comme au clavier : MathLive l'interprète (« , » devient « {,} »).
      champ.executeCommand(["typedText", action.texte, { focus: true, feedback: false, simulateKeystroke: true }]);
    } else if (action.sorte === "poser") {
      // Un morceau de LaTeX : « placeholder » met le curseur dans la première case vide (#? ou #0).
      champ.insert(action.latex, { focus: true, selectionMode: "placeholder", format: "latex" });
    } else if (action.sorte === "commande") {
      const avant = champ.value;
      champ.executeCommand(action.nom);
      viderSiEffacementBloque(action, avant);
    }
    champ.focus({ preventScroll: true });
  }

  // Le ⌫ du pavé ou du clavier, pour effacementBloque (touches.js).
  const EFFACER = { sorte: "commande", nom: "deleteBackward" };

  /*
    ⌫ n'a rien changé, et il ne reste que des formes vides : la case se vide. Par exemple
    a/b, 7, ⌫, ⌫ : le 7 s'efface, puis MathLive met le curseur devant la fraction vide, et ⌫ n'y
    peut plus rien (de même après a/b, ←, ⌫).
    Reçoit : action : l'action de la touche ; avant : le LaTeX de la case avant elle.
  */
  function viderSiEffacementBloque(action, avant) {
    if (!effacementBloque(action, avant, champ.value)) return;
    champ.value = "";
    valeur = "";
  }

  /*
    Recopie dans « valeur » ce que la case contient en ce moment.
    Pourquoi : MathLive annonce un changement (l'événement « input ») un peu après la frappe,
    pas tout de suite. Une Entrée tapée juste après la dernière touche faisait juger la valeur
    d'avant cette touche : « sqrt117 » était lu « sqrt » (une lettre !) alors que la case montrait
    √117 (constat de la relecture, reproduit au banc). L'écran appelle donc relire() juste avant
    de valider.
    Renvoie : rien.
  */
  export function relire() {
    if (champ && valeur !== champ.value) valeur = champ.value;
  }

  /*
    Où est le curseur ?
    Renvoie : { position, dernier } : sa position dans la case, et la position tout au bout
              (0 et 0 dans une case vide). Lu par ouVaLaFleche (touches.js).
  */
  export function curseur() {
    return { position: champ.position, dernier: champ.lastOffset };
  }

  /*
    Prend le curseur, au début ou à la fin de la case.
    Reçoit : bout : « debut » ou « fin ».
  */
  export function prendreLeCurseurAu(bout) {
    champ.focus({ preventScroll: true });
    champ.position = bout === "debut" ? 0 : champ.lastOffset;
  }

  // Le clavier de l'ordinateur, écouté « en capture » (avant que MathLive ne traite la touche).
  //   Entrée : MathLive n'en fait rien, elle ne remonte pas plus haut, et l'écran décide
  //            (passer à la case y, ou valider) ;
  //   ⌫     : MathLive l'applique ; juste après (setTimeout), la même règle que pour le ⌫ du
  //            pavé : s'il n'a rien changé devant une forme vide, la case se vide.
  function auClavier(evenement) {
    if (evenement.key === "Backspace" && !lectureSeule) {
      const avant = champ.value;
      setTimeout(() => viderSiEffacementBloque(EFFACER, avant));
      return;
    }
    if (evenement.key !== "Enter") return;
    evenement.preventDefault();
    evenement.stopPropagation();
    onentree?.();
  }
</script>

<math-field
  bind:this={champ}
  class:lecture-seule={lectureSeule}
  aria-label={etiquette}
  oninput={() => (valeur = champ.value)}
  onfocusin={() => onactif?.()}
  onkeydowncapture={auClavier}
></math-field>

<style>
  math-field {
    display: block;
    width: 100%;
    box-sizing: border-box;
    min-height: 48px;
    padding: 6px 10px;
    border: 2px solid var(--trait);
    border-radius: 10px;
    font-size: 22px;
    background: var(--carte);
    color: var(--encre);
    /* Les couleurs de MathLive, posées aux couleurs du jeu : ainsi le thème sombre du téléphone
       ne les change pas (MathLive ne prend ses couleurs sombres que si celles-ci manquent). */
    --caret-color: var(--action);
    --selection-background-color: #c9dcf5;
    --selection-color: var(--encre);
    --contains-highlight-background-color: #eef3fb;
    --placeholder-color: var(--action);
  }
  /* La case qui a le curseur : bordure de la couleur des boutons. */
  math-field:focus-within { outline: none; border-color: var(--action); }
  /* Après la correction : la bordure passe en pointillés, la réponse reste affichée. */
  math-field.lecture-seule { border-style: dashed; }
  /* Les deux boutons que MathLive ajoute dans le champ : son clavier et son menu. */
  math-field::part(virtual-keyboard-toggle),
  math-field::part(menu-toggle) { display: none; }
</style>
