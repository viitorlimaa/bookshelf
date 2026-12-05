import "server-only";
import { revalidatePath, updateTag } from "next/cache";
import type { BookMutationPayload } from "@/data/types";
import { BOOKS_CACHE_TAG, bookCacheTag } from "@/lib/reads";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE!;
const MUTATION_TIMEOUT_MS = 8_000;
const CREATE_TIMEOUT_MS = 20_000;

function getAdminApiKey(): string {
  const apiKey = process.env.ADMIN_API_KEY;
  if (!apiKey) throw new Error("ADMIN_API_KEY is not configured");
  return apiKey;
}

export async function createBook(data: BookMutationPayload) {
  const res = await fetch(`${BASE_URL}/books`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": getAdminApiKey(),
    },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(CREATE_TIMEOUT_MS),
  });

  if (!res.ok) throw new Error("Erro ao criar livro");
  revalidateBooks();
  return res.json();
}

export async function updateBook(id: string, data: BookMutationPayload) {
  const res = await fetch(`${BASE_URL}/books/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": getAdminApiKey(),
    },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(MUTATION_TIMEOUT_MS),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Erro ao atualizar livro (${res.status})`);
  }

  revalidateBooks(id);
  return res.json();
}

export async function deleteBook(id: string) {
  const res = await fetch(`${BASE_URL}/books/${id}`, {
    method: "DELETE",
    headers: { "x-api-key": getAdminApiKey() },
    signal: AbortSignal.timeout(MUTATION_TIMEOUT_MS),
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("Erro ao deletar livro:", text);
    return { success: false, error: text || "Erro ao deletar livro" };
  }

  revalidateBooks(id);
  return { success: true };
}

function revalidateBooks(id?: string) {
  updateTag(BOOKS_CACHE_TAG);
  if (id) updateTag(bookCacheTag(id));

  revalidatePath("/");
  revalidatePath("/library");

  if (id) {
    revalidatePath(`/book/${id}`);
    revalidatePath(`/edit/${id}`);
  }
}
