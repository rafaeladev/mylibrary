"use client";
import BookDetails from "@/components/BookDetails";
import PageTitle from "@/components/PageTitle";
import { useParams } from "next/navigation";
import { SessionProvider } from "next-auth/react";

const Page = () => {
  const bookId = Number(useParams<{ id: string }>()?.id);

  return (
    <SessionProvider>
      <div className=" mx-auto flex flex-col justify-center text-center ">
        <PageTitle title="Consulter" color="marrom" />
        <BookDetails bookId={bookId} />
      </div>
    </SessionProvider>
  );
};

export default Page;
