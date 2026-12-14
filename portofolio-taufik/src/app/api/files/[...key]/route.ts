import { NextResponse } from "next/server";
import { FilesError } from "files-sdk";
import { isValidObjectKey, uploadsBucket } from "@/lib/object-storage";

export async function GET(
  req: Request,
  props: { params: Promise<{ key: string[] }> }
) {
  const params = await props.params;
  const key = (params.key || []).join("/");

  if (!isValidObjectKey(key)) {
    return NextResponse.json({ error: "Invalid file key" }, { status: 400 });
  }

  try {
    const file = await uploadsBucket.download(key);
    const arrayBuffer = await file.arrayBuffer();

    const url = new URL(req.url);
    const isAttachment = url.searchParams.get("download") === "1";
    const filename = key.split("/").pop() || "file";

    const headers = new Headers();
    headers.set("Content-Type", file.contentType || "application/octet-stream");
    headers.set(
      "Content-Disposition",
      `${isAttachment ? "attachment" : "inline"}; filename="${filename}"`
    );
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
    if (file.etag) {
      headers.set("ETag", file.etag);
    }

    return new NextResponse(arrayBuffer, { status: 200, headers });
  } catch (error) {
    if (error instanceof FilesError && error.code === "NotFound") {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }
    console.error(`Failed to serve object ${key}:`, error);
    return NextResponse.json({ error: "Failed to load file" }, { status: 500 });
  }
}
