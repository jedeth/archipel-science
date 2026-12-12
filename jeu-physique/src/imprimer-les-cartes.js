/*
  LE POINT DE DÉPART DE LA PAGE « CARTES À IMPRIMER » (imprimer-les-cartes.html)
  Une page à part, légère : elle n'ouvre ni la carte, ni le journal du joueur. Elle ne
  sert qu'à poser les cartes d'une île sur des feuilles A4 (voir imprimer/planches.js).
*/
import "./app.css";
import { mount } from "svelte";
import ImprimerLesCartes from "./imprimer/ImprimerLesCartes.svelte";

mount(ImprimerLesCartes, { target: document.getElementById("app") });
