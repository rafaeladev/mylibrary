"use client";
import React, { useState, useEffect } from "react";
import axios from "axios";
import BookCard from "../components/BookCard";
import Reveal from "./Reveal";

import { useSession } from "next-auth/react";

interface Books {
  id: number;
  ownerId: number | null;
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

interface BookDetailsProps {
  bookId: number;
}

async function getAuthorsForBook(bookId: number): Promise<string[]> {
  try {
    const authorsResponse = await axios.get<string[]>(
      `/api/getAuthorsForBook?bookId=${bookId}`,
    );
    return authorsResponse.data;
  } catch (error) {
    console.error("Erreur lors de la récupération des auteurs", error);
    return [];
  }
}

export default function BookDetails({ bookId }: BookDetailsProps) {
  const { data: session } = useSession();
  const userId = session?.user?.id;

  const [bookDetails, setBookDetails] = useState<Books | null>(null);

  // Fonction pour chercher les données dans la BD prisma et afficher
  useEffect(() => {
    // console.log("useEffect appellé");
    const fetchData = async () => {
      try {
        let apiUrl = `/api/getUniqueBook?bookId=${bookId}`;

        const response = await axios.get(apiUrl);
        const booksResponse = response.data;

        const typeResponse = await axios.get(
          `/api/getUniqueType?typeId=${booksResponse.typeId}`,
        );
        const type = typeResponse.data;

        // Récupérer le nom de la categorie en utilisant getUniqueCat
        const categoryResponse = await axios.get(
          `/api/getUniqueCategory?categoryId=${booksResponse.categoryId}`,
        );
        const category = categoryResponse.data;

        // Récupérer le nom des auteurs du livre
        const authors = await getAuthorsForBook(booksResponse.id);

        // Transformation du modèle PrismaBook en modèle Book
        const showedBook: Books = {
          id: booksResponse.id,
          ownerId: booksResponse.userId ?? null,
          title: booksResponse.title,
          description: booksResponse.description || "",
          imgUrl: booksResponse.image || "",
          favorite: booksResponse.favorite || false,
          authors: authors || "Unknown Authors",
          type: type?.name || "Unknown Type",
          category: category?.name || "Unknown Category",
          status: booksResponse.status,
          rate: booksResponse.rate,
        };

        setBookDetails(showedBook);
      } catch (error) {
        console.error("Erreur lors de la récupération des données", error);
      }
    };

    fetchData();
  }, [bookId]);

  // Gestion edition
  const [selectedBook, setSelectedBook] = useState<Books | null>(null);

  const handleEditBook = (book: Books) => {
    setSelectedBook(book);
  };

  if (!bookDetails) {
    return <div>Loading...</div>;
  }

  // Mêmes règles que l'API : seul le propriétaire du livre le modifie ou le supprime.
  const canEdit = typeof userId === "number" && bookDetails.ownerId === userId;

  return (
    <Reveal watch={`${bookDetails.id}:${canEdit}`}>
      <BookCard
        canEdit={canEdit}
        handleEditBook={(book) =>
          handleEditBook({
            id: book.id,
            ownerId: bookDetails.ownerId,
            title: book.title,
            description: book.description,
            imgUrl: book.img,
            favorite: book.favorite,
            type: book.type,
            category: book.category,
            authors: book.authors,
            status: book.status,
            rate: book.rate,
          })
        }
        key={bookDetails.id}
        id={bookDetails.id}
        title={bookDetails.title}
        description={bookDetails.description}
        img={bookDetails.imgUrl}
        favorite={bookDetails.favorite}
        type={bookDetails.type}
        category={bookDetails.category}
        authors={bookDetails.authors}
        status={bookDetails.status}
        rate={bookDetails.rate}
      />
    </Reveal>
  );
}
