// models/category.ts
import prisma from "@/lib/prisma";

export const getCategory = async () => {
  return prisma.category.findMany();
};

export const getUniqueCategory = async (categoryId: number) => {
  return prisma.category.findUnique({ where: { id: categoryId } });
};
