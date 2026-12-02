"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/**
 * Rideau d'arrivée sur l'accueil : la nav et le footer, collés au milieu de
 * l'écran, s'écartent pour révéler la page (variante A du prototype
 * prototype/intro-accueil).
 *
 * Joué une fois par visite (onglet) : le script INTRO_SCRIPT (lib/introScript),
 * placé dans le <head>, décide avant le premier affichage et pose la classe `intro` sur
 * <html>. Sans cette classe, le rideau reste masqué (globals.css).
 */
// Mêmes couleurs et bords déchirés que la vraie nav (header.svg) et le vrai
// footer (footer.svg). La couleur pleine s'arrête avant le SVG pour laisser
// voir les creux du bord déchiré.
const TOP_STYLE: React.CSSProperties = {
  backgroundImage:
    "url('/images/header.svg'), linear-gradient(#B07156, #B07156)",
  backgroundRepeat: "repeat-x, no-repeat",
  backgroundPosition: "bottom, top",
  backgroundSize: "1920px 158px, 100% calc(100% - 157px)",
};
const BOTTOM_STYLE: React.CSSProperties = {
  backgroundImage:
    "url('/images/footer.svg'), linear-gradient(#C4A287, #C4A287)",
  backgroundRepeat: "repeat-x, no-repeat",
  backgroundPosition: "top, bottom",
  backgroundSize: "1920px 238px, 100% calc(100% - 237px)",
};

/** Hauteur de la vraie nav (globals.css : 158 px, 150 px jusqu'à 1024 px). */
const navHeight = () => (window.innerWidth <= 1024 ? 150 : 158);

export default function IntroCurtain() {
  const top = useRef<HTMLDivElement>(null);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("intro")) return;

    const tl = gsap
      .timeline({ onComplete: () => html.classList.remove("intro") })
      .to({}, { duration: 0.35 })
      // Le haut se replie jusqu'à la hauteur de la vraie nav, identique et
      // juste dessous, puis s'efface ; le bas descend hors de l'écran.
      .to(top.current, {
        height: navHeight(),
        duration: 1,
        ease: "power3.inOut",
      })
      .to(
        bottom.current,
        { yPercent: 100, duration: 1, ease: "power3.inOut" },
        "<",
      );

    // On n'arrête que l'animation : en développement, React rejoue l'effet
    // aussitôt (mode strict) et doit retrouver la classe `intro`.
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div
      aria-hidden
      className="intro-curtain pointer-events-none fixed inset-0 z-[60] overflow-hidden"
    >
      <div
        ref={bottom}
        className="absolute inset-x-0 bottom-0 h-[calc(50vh+40px)]"
        style={BOTTOM_STYLE}
      />
      <div
        ref={top}
        className="absolute inset-x-0 top-0 h-[calc(50vh+40px)]"
        style={TOP_STYLE}
      />
    </div>
  );
}
