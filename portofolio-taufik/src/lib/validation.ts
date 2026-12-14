import { normalizeTechStackList } from "@/lib/tech-stacks";

export const ALLOWED_SETTING_KEYS = new Set([
  "cvUrl",
  "aboutText",
  "heroSubtitle",
  "aboutImageUrl",
]);

export function isSafeUrl(url: string, allowRelative = false): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (allowRelative && trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  return trimmed.startsWith("/") && !trimmed.startsWith("//");
}

type ValidationResult<T> = { ok: true; data: T } | { ok: false; error: string };

export function validateSettingPayload(
  body: unknown
): ValidationResult<{ key: string; value: string }> {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Payload tidak valid." };
  }

  const record = body as Record<string, unknown>;
  const { key, value } = record;

  if (typeof key !== "string" || !ALLOWED_SETTING_KEYS.has(key)) {
    return { ok: false, error: "Key pengaturan tidak diizinkan." };
  }

  if (typeof value !== "string") {
    return { ok: false, error: "Value pengaturan harus berupa teks." };
  }

  const trimmed = value.trim();
  if (trimmed.length > 10000) {
    return { ok: false, error: "Value pengaturan terlalu panjang." };
  }

  if (key === "cvUrl" && trimmed !== "" && !isSafeUrl(trimmed, true)) {
    return { ok: false, error: "URL CV harus menggunakan http(s) atau path relatif yang valid." };
  }

  if (key === "aboutImageUrl" && trimmed !== "" && !isSafeImageUrl(trimmed)) {
    return {
      ok: false,
      error: "URL gambar harus berupa path relatif yang valid (contoh: /api/files/...).",
    };
  }

  return { ok: true, data: { key, value: trimmed } };
}

export interface ValidatedProjectInput {
  title: string;
  description: string;
  techStack: string[];
  features: string[];
  images: string[];
  liveDemoUrl: string | null;
  githubUrl: string | null;
  isTopProject: boolean;
}

function validateStringList(
  value: unknown,
  fieldLabel: string,
  maxItems: number,
  maxLength: number
): ValidationResult<string[]> {
  if (!Array.isArray(value)) {
    return { ok: false, error: `${fieldLabel} harus berupa array.` };
  }
  if (value.length > maxItems) {
    return { ok: false, error: `${fieldLabel} maksimal ${maxItems} item.` };
  }
  const normalized: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") {
      return { ok: false, error: `Setiap item ${fieldLabel} harus berupa teks.` };
    }
    const trimmed = item.trim();
    if (!trimmed) continue;
    if (trimmed.length > maxLength) {
      return { ok: false, error: `Item ${fieldLabel} maksimal ${maxLength} karakter.` };
    }
    normalized.push(trimmed);
  }
  return { ok: true, data: normalized };
}

function normalizeOptionalUrl(value: unknown, fieldLabel: string): ValidationResult<string | null> {
  if (value === null || value === undefined) {
    return { ok: true, data: null };
  }
  if (typeof value !== "string") {
    return { ok: false, error: `${fieldLabel} harus berupa teks.` };
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return { ok: true, data: null };
  }
  if (trimmed.length > 2048 || !isSafeUrl(trimmed, false)) {
    return { ok: false, error: `${fieldLabel} harus berupa URL http:// atau https:// yang valid.` };
  }
  return { ok: true, data: trimmed };
}

export function validateProjectPayload(body: unknown): ValidationResult<ValidatedProjectInput> {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Payload proyek tidak valid." };
  }

  const record = body as Record<string, unknown>;

  if (typeof record.title !== "string" || !record.title.trim()) {
    return { ok: false, error: "Judul proyek wajib diisi." };
  }
  const title = record.title.trim();
  if (title.length > 200) {
    return { ok: false, error: "Judul proyek maksimal 200 karakter." };
  }

  if (typeof record.description !== "string" || !record.description.trim()) {
    return { ok: false, error: "Deskripsi proyek wajib diisi." };
  }
  const description = record.description.trim();
  if (description.length > 10000) {
    return { ok: false, error: "Deskripsi proyek maksimal 10000 karakter." };
  }

  const techResult = validateStringList(record.techStack ?? [], "Tech Stack", 30, 60);
  if (!techResult.ok) return techResult;

  const featuresResult = validateStringList(record.features ?? [], "Fitur", 50, 300);
  if (!featuresResult.ok) return featuresResult;

  const imagesResult = validateStringList(record.images ?? [], "Gambar", 20, 2048);
  if (!imagesResult.ok) return imagesResult;

  for (const img of imagesResult.data) {
    if (!isSafeImageUrl(img)) {
      return {
        ok: false,
        error: "Semua URL gambar harus berupa path relatif yang valid (contoh: /api/files/...).",
      };
    }
  }

  const liveDemoResult = normalizeOptionalUrl(record.liveDemoUrl, "Live Demo URL");
  if (!liveDemoResult.ok) return liveDemoResult;

  const githubResult = normalizeOptionalUrl(record.githubUrl, "GitHub URL");
  if (!githubResult.ok) return githubResult;

  if (record.isTopProject !== undefined && typeof record.isTopProject !== "boolean") {
    return { ok: false, error: "isTopProject harus berupa boolean." };
  }

  return {
    ok: true,
    data: {
      title,
      description,
      techStack: normalizeTechStackList(techResult.data),
      features: featuresResult.data,
      images: imagesResult.data,
      liveDemoUrl: liveDemoResult.data,
      githubUrl: githubResult.data,
      isTopProject: Boolean(record.isTopProject),
    },
  };
}

export interface DetectedUploadType {
  kind: "image" | "pdf";
  contentType: string;
  ext: string;
}

export function detectAllowedUploadType(
  buffer: Buffer,
  mimeType: string
): DetectedUploadType | null {
  const normalizedMime = mimeType.toLowerCase();

  // JPEG: FF D8 FF
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff &&
    (normalizedMime === "image/jpeg" || normalizedMime === "image/jpg" || normalizedMime === "")
  ) {
    return { kind: "image", contentType: "image/jpeg", ext: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a &&
    (normalizedMime === "image/png" || normalizedMime === "")
  ) {
    return { kind: "image", contentType: "image/png", ext: "png" };
  }

  // GIF: 47 49 46 38
  if (
    buffer.length >= 4 &&
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38 &&
    (normalizedMime === "image/gif" || normalizedMime === "")
  ) {
    return { kind: "image", contentType: "image/gif", ext: "gif" };
  }

  // WEBP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50 &&
    (normalizedMime === "image/webp" || normalizedMime === "")
  ) {
    return { kind: "image", contentType: "image/webp", ext: "webp" };
  }

  // PDF: %PDF-
  if (
    buffer.length >= 5 &&
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46 &&
    buffer[4] === 0x2d &&
    (normalizedMime === "application/pdf" || normalizedMime === "")
  ) {
    return { kind: "pdf", contentType: "application/pdf", ext: "pdf" };
  }

  return null;
}
