export const EDITABLE_PATHS: readonly string[]
export function validateContentDocument(path: string, value: unknown, previous?: unknown): void
export function validateArtworkTranslations(
  manifest: { items: { id: string; category: string; authorNote?: string }[] },
  translations: unknown,
): void
