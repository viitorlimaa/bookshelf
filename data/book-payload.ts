import type { BookMutationPayload } from "./types";

interface OptionalBookFieldsInput {
  year: string;
  pages: string;
  synopsis: string;
}

export function getOptionalBookFields(
  input: OptionalBookFieldsInput,
  isEditing: boolean
): Pick<BookMutationPayload, "year" | "pages" | "synopsis"> {
  const year = input.year.trim();
  const pages = input.pages.trim();
  const synopsis = input.synopsis.trim();

  return {
    ...(year || isEditing ? { year: year ? Number.parseInt(year, 10) : null } : {}),
    ...(pages || isEditing
      ? { pages: pages ? Number.parseInt(pages, 10) : null }
      : {}),
    ...(synopsis || isEditing ? { synopsis: synopsis || null } : {}),
  };
}
