/*
  LE POINT DE DÉPART DU PROGRAMME
  ===============================
  C'est le premier fichier JavaScript exécuté (il est appelé par index.html).
  Il fait trois choses : charger les feuilles de style, puis installer le composant
  principal de l'application dans la boîte id="app" de la page.

  "import" va chercher quelque chose dans un autre fichier ou dans une bibliothèque.
*/

// La feuille de style de KaTeX (placement des symboles et polices mathématiques).
// Vite copie les polices dans l'application : rien n'est chargé depuis Internet.
import "katex/dist/katex.min.css";

// Notre feuille de style générale.
import "./app.css";

// "mount" est la fonction de Svelte qui installe un composant dans la page.
import { mount } from "svelte";

// Le composant principal, décrit dans App.svelte.
import App from "./App.svelte";

mount(App, { target: document.getElementById("app") });
