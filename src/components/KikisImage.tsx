"use client";
import React from "react";
import Image from "next/image";
import kiki from "/public/images/kikis-broom-nuage 3.svg";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type KikisImageProps = React.ImgHTMLAttributes<HTMLImageElement>;

const KikisImage: React.FC<KikisImageProps> = (props) => {
  const kikisImage = React.useRef<HTMLImageElement>(null);
  const divKiki = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!kikisImage.current || !divKiki.current) return;

    // Kiki reste cachée puis monte quand le bas de page entre à l'écran.
    // Déclenchement à 85 % de la hauteur : le bas de page n'atteint pas
    // toujours le milieu de l'écran, l'animation ne partirait jamais.
    const ctx = gsap.context(() => {
      gsap.fromTo(
        kikisImage.current,
        { autoAlpha: 0, yPercent: 100 },
        {
          duration: 1.2,
          autoAlpha: 1,
          yPercent: 0,
          ease: "expo.out",
          scrollTrigger: {
            trigger: divKiki.current,
            start: "top 85%",
            once: true,
          },
        },
      );
    });

    return () => ctx.revert();
  }, []);

  return (
    <div ref={divKiki} className="-mb-12 h-full w-full">
      <Image
        ref={kikisImage}
        src={kiki}
        alt="kikis"
        priority={true}
        // bottom-16 (mobile) : les nuages descendent sous la bordure déchirée du footer
        className="absolute -left-2/4 bottom-16 z-30 mx-auto h-64 w-auto sm:static sm:mb-[-75px] sm:h-full sm:w-full"
        style={{
          maxWidth: "1500px",
        }}
      />
    </div>
  );
};

export default KikisImage;
