// pages/api/getBookCover.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { findCoverUrl } from "@/lib/findCover";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const title =
    typeof req.query.bookTitle === "string" ? req.query.bookTitle.trim() : "";
  if (!title) {
    return res.status(400).json("Indiquez un titre.");
  }

  const coverUrl = await findCoverUrl(title, {
    googleApiKey: process.env.GOOGLE_BOOKS_API_KEY,
  });

  if (!coverUrl) {
    return res.status(404).json("Aucune couverture trouvée pour ce titre.");
  }
  return res.status(200).json(coverUrl);
}
