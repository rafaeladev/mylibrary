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

export const getAuthSession = async () => {
  const authSession = await getServerSession(authOptions);
  return authSession;
};

export const getAuthSessionId = async () => {
  const authSession = await getServerSession(authOptions);
  return authSession?.user?.id ?? null;
};
