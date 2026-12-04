import { ContentManifestSchema, EMPTY_MANIFEST, type ContentManifest } from "./schemas.js";

/** Load and validate a content manifest from a raw JSON value. */
export function loadContentManifest(
  raw: unknown
): { ok: true; manifest: ContentManifest } | { ok: false; errors: string[] } {
  const result = ContentManifestSchema.safeParse(raw);
  if (result.success) {
    return { ok: true, manifest: result.data };
  }
  return {
    ok: false,
    errors: result.error.issues.map((e) => `${e.path.join(".")}: ${e.message}`),
  };
}

/** Returns the empty manifest — baseline for an empty content set. */
export function emptyManifest(): ContentManifest {
  return structuredClone(EMPTY_MANIFEST);
}
