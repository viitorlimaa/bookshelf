const OPTIMIZABLE_COVER_HOSTS = new Set([
  "covers.openlibrary.org",
  "livraria.senado.leg.br",
  "m.media-amazon.com",
]);

export function getBookCover(source?: string): string {
  return source?.trim() || "/placeholder.svg";
}

export function shouldOptimizeCover(source: string): boolean {
  if (source.startsWith("/") && !source.startsWith("//")) {
    return true;
  }

  try {
    const url = new URL(source);
    return (
      url.protocol === "https:" && OPTIMIZABLE_COVER_HOSTS.has(url.hostname)
    );
  } catch {
    return false;
  }
}
