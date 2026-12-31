/*
  L'ÉTABLI DES MODÈLES : REMONTER AU DESSIN QUAND ON LANCE (31 décembre 2026)
  ===========================================================================
  Dans chaque établi, le bouton qui lance est sous les réglages, comme dans le prototype : sur un
  téléphone ou un écran bas, il est plus d'un écran sous le dessin. On appuyait, et le film se jouait
  hors de vue (remarque de Jérôme en relecture, le 31/12 : « où est le bouton », « on ne voit pas
  l'onde »). L'ordre des parties ne change pas : c'est l'écran qui remonte au dessin.

  Module sans physique : il n'importe que son voisin calme.js.
*/
import { calme } from "./calme.js";

/**
  Reçoit : le bouton qu'on vient de toucher.
  Renvoie : rien. Si le premier dessin de la carte du bouton n'est pas en entier à l'écran, la page
            défile pour le mettre au milieu ; en douceur, sauf si l'appareil demande moins d'animations.
*/
export function voirLaScene(bouton) {
  const dessin = bouton?.closest?.("section")?.querySelector("canvas");
  if (!dessin) return;
  const cadre = dessin.getBoundingClientRect();
  if (cadre.top >= 0 && cadre.bottom <= window.innerHeight) return;
  dessin.scrollIntoView({ block: "center", behavior: calme() ? "auto" : "smooth" });
}
