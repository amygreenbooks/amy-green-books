import { notFound, redirect } from "next/navigation";

import { getBooks } from "@/lib/content";

export default async function Books() {
  const books = await getBooks();
  if (books.length === 0) {
    notFound();
  }
  redirect(`/books/${books[0].id}`);
}
