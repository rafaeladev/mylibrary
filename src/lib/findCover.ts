type Fetch = (url: string) => Promise<Response>;

interface FindCoverOptions {
  fetch?: Fetch;
  /** Clé Google Books ; sans elle, l'appel passe par le quota anonyme partagé. */
  googleApiKey?: string;
}

interface GoogleBooksResponse {
  items?: { volumeInfo?: { imageLinks?: { thumbnail?: string } } }[];
}

interface OpenLibraryResponse {
  docs?: { cover_i?: number }[];
}

/**
 * Cherche une couverture pour ce titre : Google Books d'abord,
 * Open Library en secours. Renvoie son URL (https), ou null.
 */
export async function findCoverUrl(
  title: string,
  { fetch = globalThis.fetch, googleApiKey }: FindCoverOptions = {},
): Promise<string | null> {
  return (
    (await orNull(fromGoogleBooks(title, fetch, googleApiKey))) ??
    (await orNull(fromOpenLibrary(title, fetch)))
  );
}

/** Une source en panne (réseau, JSON invalide) compte comme « rien trouvé ». */
async function orNull(search: Promise<string | null>) {
  try {
    return await search;
  } catch {
    return null;
  }
}

async function fromGoogleBooks(
  title: string,
  fetch: Fetch,
  apiKey?: string,
): Promise<string | null> {
  const params = new URLSearchParams({ q: title });
  if (apiKey) params.set("key", apiKey);

  const response = await fetch(
    `https://www.googleapis.com/books/v1/volumes?${params}`,
  );
  if (!response.ok) return null;

  const data = (await response.json()) as GoogleBooksResponse;
  const thumbnail = data.items?.find(
    (item) => item.volumeInfo?.imageLinks?.thumbnail,
  )?.volumeInfo?.imageLinks?.thumbnail;
  return thumbnail ? thumbnail.replace(/^http:/, "https:") : null;
}

async function fromOpenLibrary(
  title: string,
  fetch: Fetch,
): Promise<string | null> {
  const params = new URLSearchParams({
    title,
    limit: "5",
    fields: "cover_i",
  });
  const response = await fetch(`https://openlibrary.org/search.json?${params}`);
  if (!response.ok) return null;

  const data = (await response.json()) as OpenLibraryResponse;
  const coverId = data.docs?.find((doc) => doc.cover_i)?.cover_i;
  return coverId
    ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
    : null;
}
