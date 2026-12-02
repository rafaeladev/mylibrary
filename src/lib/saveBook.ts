import { formValuesToPayload, type BookFormValues } from "./bookForm";

type Fetch = (url: string, init: RequestInit) => Promise<Response>;

interface SaveBookOptions {
  /** Id du livre à modifier ; absent pour une création. */
  bookId?: number;
  fetch?: Fetch;
}

/**
 * Enregistre le livre (création ou modification).
 * En cas d'échec, lève une Error dont le message peut être affiché tel quel.
 */
export async function saveBook(
  values: BookFormValues,
  { bookId, fetch = globalThis.fetch }: SaveBookOptions = {},
): Promise<void> {
  const payload = formValuesToPayload(values);
  const isUpdate = bookId !== undefined;

  let response: Response;
  try {
    response = await fetch(isUpdate ? "/api/updateBook" : "/api/createBook", {
      method: isUpdate ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(isUpdate ? { ...payload, id: bookId } : payload),
    });
  } catch {
    throw new Error(GENERIC_ERROR);
  }

  if (!response.ok) {
    throw new Error(ERRORS_BY_STATUS[response.status] ?? GENERIC_ERROR);
  }
}

const GENERIC_ERROR = "L'enregistrement a échoué. Réessayez dans un instant.";

const ERRORS_BY_STATUS: Record<number, string> = {
  401: "Connectez-vous pour enregistrer un livre.",
  403: "Ce livre appartient à un autre compte, vous ne pouvez pas le modifier.",
  404: "Ce livre n'existe plus.",
};
