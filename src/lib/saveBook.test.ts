import { describe, expect, it } from "vitest";
import type { BookFormValues } from "./bookForm";
import { saveBook } from "./saveBook";

const values: BookFormValues = {
  title: "L'Amant",
  imgUrl: "",
  authors: [" Marguerite Duras "],
  rate: 5,
  description: "Court et intense.",
  type: "Livre",
  category: "Roman",
  status: true,
  favorite: true,
};

/** Faux fetch qui enregistre les appels et renvoie la réponse donnée. */
function fakeFetch(response: Response | Error = new Response("{}")) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetch = async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    if (response instanceof Error) throw response;
    return response;
  };
  return { fetch, calls };
}

describe("saveBook", () => {
  it("crée un nouveau livre en POST sur /api/createBook", async () => {
    const { fetch, calls } = fakeFetch();

    await saveBook(values, { fetch });

    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("/api/createBook");
    expect(calls[0].init.method).toBe("POST");
    expect(JSON.parse(calls[0].init.body as string)).toEqual({
      title: "L'Amant",
      imgUrl: "",
      authors: ["Marguerite Duras"],
      rate: 5,
      description: "Court et intense.",
      type: "Livre",
      category: "Roman",
      status: true,
      favorite: true,
    });
  });

  it("modifie un livre existant en PUT sur /api/updateBook avec son id", async () => {
    const { fetch, calls } = fakeFetch();

    await saveBook(values, { bookId: 12, fetch });

    expect(calls[0].url).toBe("/api/updateBook");
    expect(calls[0].init.method).toBe("PUT");
    const body = JSON.parse(calls[0].init.body as string);
    expect(body.id).toBe(12);
    expect(body.authors).toEqual(["Marguerite Duras"]);
  });

  it.each([
    [401, "Connectez-vous pour enregistrer un livre."],
    [
      403,
      "Ce livre appartient à un autre compte, vous ne pouvez pas le modifier.",
    ],
    [404, "Ce livre n'existe plus."],
    [500, "L'enregistrement a échoué. Réessayez dans un instant."],
  ])(
    "signale une réponse %i par un message lisible",
    async (status, message) => {
      const { fetch } = fakeFetch(new Response("{}", { status }));

      await expect(saveBook(values, { bookId: 12, fetch })).rejects.toThrow(
        message,
      );
    },
  );

  it("signale une panne réseau par un message lisible", async () => {
    const { fetch } = fakeFetch(new TypeError("Failed to fetch"));

    await expect(saveBook(values, { fetch })).rejects.toThrow(
      "L'enregistrement a échoué. Réessayez dans un instant.",
    );
  });
});
