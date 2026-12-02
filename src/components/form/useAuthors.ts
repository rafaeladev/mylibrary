import { useCallback, useEffect, useState } from "react";
import axios from "axios";

export interface Author {
  id?: number;
  name: string;
}

const byName = (a: Author, b: Author) => a.name.localeCompare(b.name);

/** Liste des auteurs connus (triée) et ajout d'un nouvel auteur. */
export function useAuthors() {
  const [authors, setAuthors] = useState<Author[]>([]);

  useEffect(() => {
    axios
      .get<Author[]>("/api/getAuthors")
      .then(({ data }) => setAuthors([...data].sort(byName)))
      .catch((error) =>
        console.error("Erreur lors de la récupération des auteurs :", error),
      );
  }, []);

  /** Crée l'auteur en base. Renvoie son nom, ou null en cas d'échec. */
  const addAuthor = useCallback(async (rawName: string) => {
    const name = rawName.trim();
    if (!name) return null;
    try {
      const { data } = await axios.post<Author>("/api/addAuthors", { name });
      setAuthors((prev) => [...prev, data].sort(byName));
      return data.name;
    } catch (error) {
      console.error("Erreur lors de l'ajout de l'auteur :", error);
      return null;
    }
  }, []);

  return { authors, addAuthor };
}
