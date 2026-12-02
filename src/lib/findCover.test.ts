import { describe, expect, it } from "vitest";
import { findCoverUrl } from "./findCover";

type Route = { status?: number; body: unknown };

/** Faux fetch : répond selon l'hôte appelé et garde la trace des URL. */
function fakeFetch(routes: { google?: Route; openLibrary?: Route }) {
  const urls: string[] = [];
  const fetch = async (input: string) => {
    urls.push(input);
    const route = input.includes("googleapis.com")
      ? routes.google
      : routes.openLibrary;
    if (!route) throw new Error(`appel inattendu : ${input}`);
    return new Response(JSON.stringify(route.body), {
      status: route.status ?? 200,
    });
  };
  return { fetch, urls };
}

describe("findCoverUrl", () => {
  it("renvoie la couverture Google en https et transmet la clé", async () => {
    const { fetch, urls } = fakeFetch({
      google: {
        body: {
          items: [
            {
              volumeInfo: {
                imageLinks: {
                  thumbnail:
                    "http://books.google.com/books/content?id=abc&img=1",
                },
              },
            },
          ],
        },
      },
    });

    const url = await findCoverUrl("Torto arado", {
      fetch,
      googleApiKey: "CLE",
    });

    expect(url).toBe("https://books.google.com/books/content?id=abc&img=1");
    const googleUrl = new URL(urls[0]);
    expect(googleUrl.searchParams.get("q")).toBe("Torto arado");
    expect(googleUrl.searchParams.get("key")).toBe("CLE");
  });

  it("ignore les résultats Google sans image", async () => {
    const { fetch } = fakeFetch({
      google: {
        body: {
          items: [
            { volumeInfo: {} },
            {
              volumeInfo: {
                imageLinks: { thumbnail: "https://books.google.com/b.jpg" },
              },
            },
          ],
        },
      },
    });

    expect(await findCoverUrl("petit prince", { fetch })).toBe(
      "https://books.google.com/b.jpg",
    );
  });

  it("se rabat sur Open Library quand le quota Google est épuisé", async () => {
    const { fetch, urls } = fakeFetch({
      google: { status: 429, body: { error: { code: 429 } } },
      openLibrary: {
        body: { docs: [{ title: "Torto Arado" }, { cover_i: 12369648 }] },
      },
    });

    expect(await findCoverUrl("Torto arado", { fetch })).toBe(
      "https://covers.openlibrary.org/b/id/12369648-L.jpg",
    );
    const olUrl = new URL(urls[1]);
    expect(olUrl.hostname).toBe("openlibrary.org");
    expect(olUrl.searchParams.get("title")).toBe("Torto arado");
  });

  it("renvoie null si Google est injoignable et Open Library sans couverture", async () => {
    const fetch = async (url: string) => {
      if (url.includes("googleapis.com")) throw new TypeError("fetch failed");
      return new Response(JSON.stringify({ docs: [{ title: "Inconnu" }] }));
    };

    expect(await findCoverUrl("Livre introuvable", { fetch })).toBeNull();
  });
});
