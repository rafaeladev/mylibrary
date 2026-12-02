import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/nextauth";

/**
 * Renvoie l'id de l'utilisateur connecté, ou répond 401 et renvoie null.
 * L'appelant doit s'arrêter si la valeur est null.
 */
export async function requireUserId(
  req: NextApiRequest,
  res: NextApiResponse,
): Promise<number | null> {
  const session = await getServerSession(req, res, authOptions);
  const userId = session?.user?.id;

  if (typeof userId !== "number") {
    res.status(401).json({ message: "Connexion requise" });
    return null;
  }

  return userId;
}
