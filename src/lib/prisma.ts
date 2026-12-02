import { PrismaClient } from "@prisma/client";

// Une seule instance partagée par toute l'application.
// En dev, on la garde sur globalThis pour ne pas recréer une connexion à chaque rechargement à chaud.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;
