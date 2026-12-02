// Script du <head> qui décide, avant le premier affichage, si le rideau
// d'arrivée (components/IntroCurtain) se joue : sur l'accueil, une fois par
// visite (sessionStorage), jamais avec « réduire les animations ».
// Module sans "use client" : layout.tsx (composant serveur) l'importe.
export const INTRO_STORAGE_KEY = "bibliela-intro-vue";

export const INTRO_SCRIPT = `(function () {
  try {
    if (location.pathname !== "/") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (sessionStorage.getItem("${INTRO_STORAGE_KEY}")) return;
    sessionStorage.setItem("${INTRO_STORAGE_KEY}", "1");
    var html = document.documentElement;
    html.classList.add("intro");
    // Filet de sécurité : si l'animation ne démarre pas, la page reste accessible.
    setTimeout(function () { html.classList.remove("intro"); }, 4000);
  } catch (e) {}
})();`;
