import { useCallback, useState } from "react";
import axios from "axios";

const NOT_FOUND = "Aucune couverture trouvée pour ce titre.";
const INVALID_URL = "Veuillez entrer une URL valide (http ou https).";

/**
 * Aperçu de la couverture : recherche par titre via Google Books,
 * ou validation d'une URL saisie à la main.
 */
export function useCoverSearch() {
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Renvoie l'URL trouvée, ou null si aucune couverture. */
  const searchByTitle = useCallback(async (title: string) => {
    setLoading(true);
    try {
      const { data } = await axios.get<string>("/api/getBookCover", {
        params: { bookTitle: title },
      });
      if (!data) throw new Error("vide");
      setPreview(data);
      setError(null);
      return data;
    } catch {
      setPreview("");
      setError(NOT_FOUND);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /** Affiche l'URL saisie si elle est valide. Renvoie true si acceptée. */
  const applyUrl = useCallback((url: string) => {
    if (!/^https?:\/\/\S+\.\S+$/.test(url.trim())) {
      setError(INVALID_URL);
      return false;
    }
    setPreview(url.trim());
    setError(null);
    return true;
  }, []);

  const reset = useCallback((url = "") => {
    setPreview(url);
    setError(null);
  }, []);

  return { preview, loading, error, searchByTitle, applyUrl, reset };
}
