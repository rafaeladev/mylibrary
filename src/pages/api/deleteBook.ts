// api/deleteBook.ts

import { NextApiRequest, NextApiResponse } from "next";
import { PrismaClient } from "@prisma/client";
import { requireUserId } from "@/lib/apiAuth";

const prisma = new PrismaClient();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const { method } = req;

  if (method !== "DELETE") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  const userId = await requireUserId(req, res);
  if (userId === null) return;

  try {
    const bookId = parseInt(req.query.bookId as string, 10);
    if (Number.isNaN(bookId)) {
      return res.status(400).json({ message: "bookId invalide" });
    }

    // Ne supprime le livre que s'il appartient à l'utilisateur connecté
    const { count } = await prisma.book.deleteMany({
      where: { id: bookId, userId },
    });

    if (count === 0) {
      return res.status(404).json({ message: "Book not found" });
    }

    return res.status(200).json({ message: "Book deleted successfully" });
  } catch (error) {
    console.error("Error deleting book:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  } finally {
    await prisma.$disconnect();
  }
}
