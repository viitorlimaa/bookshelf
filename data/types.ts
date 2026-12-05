export type ReadingStatus =
  | "QUERO_LER"
  | "LENDO"
  | "LIDO"
  | "PAUSADO"
  | "ABANDONADO";

export interface Genre {
  id: number;
  name: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  genre?: string;
  genres?: string[];
  genreIds?: number[];
  year?: number;
  isbn?: string;
  status?: ReadingStatus;
  pages?: number;
  currentPage?: number;
  rating?: number;
  cover?: string;
  synopsis?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type BookMutationPayload = Omit<
  Partial<Book>,
  "year" | "pages" | "synopsis"
> & {
  year?: number | null;
  pages?: number | null;
  synopsis?: string | null;
};

export interface ApiBook
  extends Omit<Book, "id" | "genres" | "year" | "rating" | "status"> {
  id: string | number;
  genres?: Array<{ id: number; name: string }> | null;
  year?: number | string | null;
  rating?: number | string | null;
  status?: ReadingStatus | null;
}

export const READING_STATUS: { value: ReadingStatus; label: string }[] = [
  { value: "QUERO_LER", label: "Quero Ler" },
  { value: "LENDO", label: "Lendo" },
  { value: "LIDO", label: "Lido" },
  { value: "PAUSADO", label: "Pausado" },
  { value: "ABANDONADO", label: "Abandonado" },
];
