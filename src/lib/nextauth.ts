import { unstable_rethrow } from "next/navigation";
import { getServerSession } from "next-auth";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import GitHubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import prisma from "@/lib/prisma";

export const authOptions = {
  adapter: PrismaAdapter(prisma),
  // Configure one or more authentication providers
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID ?? "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
  ],
  // Pas de valeur par défaut : sans secret, NextAuth refuse de démarrer en production.
  secret: process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET,
  callbacks: {
    session({ session, user }: any) {
      if (!session.user) return session;
      if (user) {
        session.user.id = user.id;
      }

      return session;
    },
  },
};

/**
 * Session de l'utilisateur pour l'affichage (barre de navigation).
 * Si NextAuth est mal configuré (NEXTAUTH_SECRET absent, par exemple), on
 * journalise l'erreur et on affiche le site comme pour une visiteuse non
 * connectée, au lieu de faire échouer toutes les pages.
 * Les routes d'écriture ne passent pas par ici : elles refusent la requête.
 */
export const getAuthSession = async () => {
  try {
    return await getServerSession(authOptions);
  } catch (error) {
    // Laisse passer les erreurs internes de Next (rendu dynamique, redirections),
    // sinon les pages seraient figées au build en version « non connectée ».
    unstable_rethrow(error);
    console.error("Session indisponible (configuration NextAuth ?)", error);
    return null;
  }
};

export const getAuthSessionId = async () => {
  const authSession = await getAuthSession();
  return authSession?.user?.id ?? null;
};
