"use client";
import { useEffect, useState } from "react";
import { useMediaQuery } from "react-responsive";

/**
 * Taille d'écran pour la mise en page (mobile < 768 px, tablette 768-1024 px).
 *
 * Le serveur ne connaît pas la largeur de l'écran : au premier rendu, on renvoie
 * donc toujours « bureau », comme lui, pour que l'hydratation corresponde.
 * La vraie valeur arrive au rendu suivant, une fois la page montée.
 */
export function useScreenSize() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isMobile = useMediaQuery({ query: "(max-width: 767px)" });
  const isTablet = useMediaQuery({
    query: "(min-width: 768px) and (max-width: 1024px)",
  });

  if (!mounted) return { isMobile: false, isTablet: false };
  return { isMobile, isTablet };
}
