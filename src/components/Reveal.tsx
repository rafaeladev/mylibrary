"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface RevealProps {
  children: ReactNode;
  className?: string;
  /**
   * Valeur qui change quand le contenu est remplacé (page de l'étagère,
   * livre chargé...) : les nouveaux éléments sont alors animés à leur tour.
   */
  watch?: unknown;
}

/**
 * Fait apparaître au scroll, en montée douce avec fondu, les éléments marqués
 * `data-reveal-item` qu'il contient. Ceux qui entrent à l'écran en même temps
 * se suivent en décalé.
 *
 * Les éléments sont cachés en CSS dès le chargement (globals.css, classe `js`
 * posée par layout.tsx) pour éviter un scintillement. Avec « réduire les
 * animations » activé, rien n'est caché ni animé.
 */
export default function Reveal({ children, className, watch }: RevealProps) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const items = gsap.utils.toArray<HTMLElement>(
      root.current.querySelectorAll("[data-reveal-item]"),
    );
    if (items.length === 0) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.set(items, { autoAlpha: 0, y: 30 });
      ScrollTrigger.batch(items, {
        start: "top 92%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            duration: 0.6,
            ease: "power2.out",
            stagger: 0.08,
            overwrite: true,
          }),
      });
    });

    return () => mm.revert();
  }, [watch]);

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
