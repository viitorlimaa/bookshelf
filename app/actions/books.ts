"use server";

import type { Book, BookMutationPayload } from "@/data/types";
import { requireAdminSession } from "@/lib/admin-auth";
import { getBooks } from "@/lib/reads";
import { normalizeBook } from "@/data/utils";
import {
  createBook as createBookRequest,
  deleteBook as deleteBookRequest,
  updateBook as updateBookRequest,
} from "@/lib/book-mutations";

export async function refreshBooks() {
  const books = await getBooks();
  return books.map(normalizeBook);
}

export async function createBook(data: BookMutationPayload) {
  await requireAdminSession();
  return createBookRequest(data);
}

export async function updateBook(id: string, data: BookMutationPayload) {
  await requireAdminSession();
  return updateBookRequest(id, data);
}

export async function deleteBook(id: string) {
  await requireAdminSession();
  return deleteBookRequest(id);
}
