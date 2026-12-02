import "./globals.css";
import kiki from "/public/images/kikis-broom-nuage 3.svg";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MaxWidthWrapper from "@/components/MaxWidthWrapper";
import KikisImage from "@/components/KikisImage";
import { INTRO_SCRIPT } from "@/lib/introScript";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // suppressHydrationWarning : la classe "js" est ajoutée par le script ci-dessous
    <html lang="fr" suppressHydrationWarning>
      <head>
        {/* Signale que JavaScript tourne, avant l'affichage : les éléments animés
            au scroll (Reveal) peuvent alors être cachés sans scintillement. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
        {/* Rideau d'arrivée : décidé avant l'affichage (une fois par visite) */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      </head>
      <body>
        <div className="grid-rows-layout grid min-h-screen">
          <header className=" w-full">
            <Navbar />
          </header>

          <MaxWidthWrapper>{children}</MaxWidthWrapper>

          <div className="relative mt-20 flex h-96 flex-col justify-center overflow-hidden align-middle sm:h-auto">
            <KikisImage />
            <Footer />
          </div>
        </div>
      </body>
    </html>
  );
}
