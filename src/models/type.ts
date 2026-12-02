// models/type.ts
import prisma from "@/lib/prisma";

export const getType = async () => {
  return prisma.type.findMany();
};

export const getUniqueType = async (typeId: number) => {
  return prisma.type.findUnique({ where: { id: typeId } });
};
