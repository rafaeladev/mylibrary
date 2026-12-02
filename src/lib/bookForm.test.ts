import { describe, expect, it } from "vitest";
import {
  bookFormSchema,
  bookToFormValues,
  formValuesToPayload,
  type BookFormValues,
} from "./bookForm";

const validValues: BookFormValues = {
  title: "L'Amant",
  imgUrl: "",
  authors: ["Marguerite Duras"],
  rate: 5,
  description: "Court et intense.",
  type: "Livre",
  category: "Roman",
  status: true,
  favorite: true,
};

describe("formValuesToPayload", () => {
  it("envoie les noms d'auteurs nettoyés et les autres champs tels quels", () => {
    const payload = formValuesToPayload({
      title: "Torto arado",
      imgUrl: "https://books.google.com/cover.jpg",
      authors: ["  Itamar Vieira Junior ", "Autre Autrice"],
      rate: 4,
      description: "Un très beau roman.",
      type: "Livre",
      category: "Roman",
      status: true,
      favorite: false,
    });

    expect(payload).toEqual({
      title: "Torto arado",
      imgUrl: "https://books.google.com/cover.jpg",
      authors: ["Itamar Vieira Junior", "Autre Autrice"],
      rate: 4,
      description: "Un très beau roman.",
      type: "Livre",
      category: "Roman",
      status: true,
      favorite: false,
    });
  });

  it("écarte les noms d'auteur vides", () => {
    const payload = formValuesToPayload({
      ...validValues,
      authors: ["Marguerite Duras", "   ", ""],
    });

    expect(payload.authors).toEqual(["Marguerite Duras"]);
  });
});

describe("bookToFormValues", () => {
  it("donne un formulaire vide, livre présent et non favori, pour un nouveau livre", () => {
    expect(bookToFormValues(null)).toEqual({
      title: "",
      imgUrl: "",
      authors: [],
      rate: 0,
      description: "",
      type: "",
      category: "",
      status: true,
      favorite: false,
    });
  });

  it("préremplit le formulaire avec le livre à modifier", () => {
    const values = bookToFormValues({
      id: 3,
      title: "petit prince",
      description: "Un classique.",
      imgUrl: "https://books.google.com/pp.jpg",
      favorite: true,
      authors: ["Antoine de Saint-Exupéry"],
      type: "Livre",
      category: "Conte",
      status: false,
      rate: 5,
    });

    expect(values).toEqual({
      title: "petit prince",
      imgUrl: "https://books.google.com/pp.jpg",
      authors: ["Antoine de Saint-Exupéry"],
      rate: 5,
      description: "Un classique.",
      type: "Livre",
      category: "Conte",
      status: false,
      favorite: true,
    });
  });
});

describe("bookFormSchema", () => {
  it("accepte un livre complet", () => {
    expect(bookFormSchema.safeParse(validValues).success).toBe(true);
  });

  it.each([
    ["title", { title: "L" }, "Le titre doit faire au moins 2 caractères."],
    ["authors", { authors: [] }, "Ajoutez au moins un auteur ou une autrice."],
    [
      "authors",
      { authors: ["  "] },
      "Ajoutez au moins un auteur ou une autrice.",
    ],
    ["rate", { rate: 6 }, "La note va de 0 à 5 étoiles."],
    ["rate", { rate: -1 }, "La note va de 0 à 5 étoiles."],
    [
      "description",
      { description: "Bof" },
      "L'avis doit faire au moins 5 caractères.",
    ],
    ["type", { type: "" }, "Choisissez un type."],
    ["category", { category: "" }, "Choisissez une catégorie."],
  ] as const)(
    "refuse un champ %s invalide avec un message clair",
    (field, override, message) => {
      const result = bookFormSchema.safeParse({ ...validValues, ...override });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.flatten().fieldErrors[field]).toEqual([message]);
      }
    },
  );
});
