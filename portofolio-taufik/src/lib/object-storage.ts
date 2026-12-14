import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";

export const uploadsBucket = new Files({
  adapter: neon({ bucket: "uploads" }),
});

export const FILE_URL_PREFIX = "/api/files/";
export const ALLOWED_OBJECT_PREFIXES = ["media/", "migrated/"] as const;

const SEGMENT_REGEX = /^[a-zA-Z0-9._-]+$/;

export function isValidObjectKey(key: string): boolean {
  if (!key || key.includes("\\") || key.includes("..")) return false;
  if (!ALLOWED_OBJECT_PREFIXES.some((prefix) => key.startsWith(prefix))) {
    return false;
  }

  const segments = key.split("/");
  if (segments.length < 2) return false;

  return segments.every((segment) => segment.length > 0 && SEGMENT_REGEX.test(segment));
}

export function extractObjectStorageKey(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed.startsWith(FILE_URL_PREFIX)) return null;

  const withoutQuery = trimmed.split("?")[0]?.split("#")[0] || "";
  const rawKey = withoutQuery.slice(FILE_URL_PREFIX.length);
  try {
    const decoded = decodeURIComponent(rawKey);
    return isValidObjectKey(decoded) ? decoded : null;
  } catch {
    return null;
  }
}

export async function deleteObjectStorageAssets(urls: string[]): Promise<void> {
  const keys = urls
    .map(extractObjectStorageKey)
    .filter((key): key is string => Boolean(key));

  if (keys.length === 0) return;

  await Promise.all(
    keys.map(async (key) => {
      try {
        await uploadsBucket.delete(key);
      } catch (error) {
        console.error(`Failed to delete Neon Object Storage asset ${key}:`, error);
      }
    })
  );
}
