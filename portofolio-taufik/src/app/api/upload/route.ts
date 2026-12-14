import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { FILE_URL_PREFIX, uploadsBucket } from "@/lib/object-storage";
import { detectAllowedUploadType, type DetectedUploadType } from "@/lib/validation";

const MAX_FILES = 10;
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const rawEntries = formData.getAll("file");
    const files = rawEntries.filter((entry): entry is File => entry instanceof File);

    if (files.length === 0) {
      return NextResponse.json({ error: "Tidak ada file yang diupload" }, { status: 400 });
    }

    if (files.length > MAX_FILES) {
      return NextResponse.json(
        { error: `Maksimal ${MAX_FILES} file dalam satu unggahan.` },
        { status: 400 }
      );
    }

    const validatedFiles: { buffer: Buffer; detected: DetectedUploadType }[] = [];

    for (const file of files) {
      if (file.size === 0 || file.size > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          { error: `Ukuran file ${file.name} harus antara 1 byte dan 10 MB.` },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const detected = detectAllowedUploadType(buffer, file.type);

      if (!detected) {
        return NextResponse.json(
          {
            error: `Tipe file ${file.name} tidak didukung. Hanya JPEG, PNG, GIF, WEBP, dan PDF yang diizinkan.`,
          },
          { status: 400 }
        );
      }

      validatedFiles.push({ buffer, detected });
    }

    const uploadedUrls = await Promise.all(
      validatedFiles.map(async ({ buffer, detected }) => {
        const key = `media/${crypto.randomUUID()}.${detected.ext}`;
        await uploadsBucket.upload(key, buffer, {
          contentType: detected.contentType,
        });
        return `${FILE_URL_PREFIX}${key}`;
      })
    );

    return NextResponse.json({ urls: uploadedUrls });
  } catch (error) {
    console.error("Upload Error:", error);
    return NextResponse.json({ error: "Gagal upload file" }, { status: 500 });
  }
}
