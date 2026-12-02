import { z } from "zod";

const AUTHOR_REQUIRED = "Ajoutez au moins un auteur ou une autrice.";
const RATE_RANGE = "La note va de 0 à 5 étoiles.";

export const bookFormSchema = z.object({
  title: z.string().trim().min(2, "Le titre doit faire au moins 2 caractères."),
  imgUrl: z.string(),
  authors: z
    .array(z.string())
    .refine((names) => names.some((name) => name.trim() !== ""), {
      message: AUTHOR_REQUIRED,
    }),
  rate: z.number().int().min(0, RATE_RANGE).max(5, RATE_RANGE),
  description: z
    .string()
    .trim()
    .min(5, "L'avis doit faire au moins 5 caractères."),
  type: z.string().min(1, "Choisissez un type."),
  category: z.string().min(1, "Choisissez une catégorie."),
  status: z.boolean(),
  favorite: z.boolean(),
});

export type BookFormValues = z.infer<typeof bookFormSchema>;

export type BookPayload = BookFormValues;

/** Livre existant tel que la page de modification le transmet au formulaire. */
export interface EditableBook {
  id: number;
  title: string;
  description: string;
  imgUrl: string;
  favorite: boolean;
  authors: string[];
  type: string;
  category: string;
  status: boolean;
  rate: number;
}

/** Valeurs initiales du formulaire : vides pour un nouveau livre. */
export function bookToFormValues(book: EditableBook | null): BookFormValues {
  if (!book) {
    return {
      title: "",
      imgUrl: "",
      authors: [],
      rate: 0,
      description: "",
      type: "",
      category: "",
      status: true,
      favorite: false,
    };
  }
  const { id: _id, ...values } = book;
  return { ...values, authors: [...book.authors] };
}

/** Ce que l'API createBook / updateBook reçoit à partir des valeurs du formulaire. */
export function formValuesToPayload(values: BookFormValues): BookPayload {
  return {
    ...values,
    authors: values.authors
      .map((name) => name.trim())
      .filter((name) => name !== ""),
  };
}
