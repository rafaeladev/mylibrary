import { describe, expect, it } from "vitest";
import { coverImageProps } from "./coverImage";

describe("coverImageProps", () => {
  it("laisse next/image optimiser une couverture d'un domaine autorisé", () => {
    expect(
      coverImageProps("http://books.google.com/books/content?id=abc"),
    ).toEqual({
      src: "http://books.google.com/books/content?id=abc",
      unoptimized: false,
    });
  });

  it("affiche telle quelle une couverture d'un autre domaine", () => {
    expect(coverImageProps("https://exemple.fr/couverture.jpg")).toEqual({
      src: "https://exemple.fr/couverture.jpg",
      unoptimized: true,
    });
  });

  it.each([[""], [null], ["pas-une-url"]])(
    "remplace une couverture absente ou invalide (%j) par l'image par défaut",
    (img) => {
      expect(coverImageProps(img)).toEqual({
        src: "/default-placeholder.png",
        unoptimized: false,
      });
    },
  );
});
