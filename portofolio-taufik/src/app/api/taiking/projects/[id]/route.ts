import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { deleteObjectStorageAssets } from "@/lib/object-storage";
import { validateProjectPayload } from "@/lib/validation";

// PUT: Update Data
export async function PUT(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const params = await props.params;

  try {
    const body = await req.json();
    const validation = validateProjectPayload(body);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const existing = await prisma.project.findUnique({
      where: { id: params.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });
    }

    const updated = await prisma.project.update({
      where: { id: params.id },
      data: validation.data,
    });

    const removedImages = existing.images.filter(
      (img) => !validation.data.images.includes(img)
    );
    await deleteObjectStorageAssets(removedImages);

    revalidatePath("/");
    revalidatePath(`/projects/${params.id}`);

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update Error:", error);
    return NextResponse.json({ error: "Error updating" }, { status: 500 });
  }
}

// DELETE: Hapus Data
export async function DELETE(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const params = await props.params;

  try {
    const existing = await prisma.project.findUnique({
      where: { id: params.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Proyek tidak ditemukan" }, { status: 404 });
    }

    await prisma.project.delete({
      where: { id: params.id },
    });

    await deleteObjectStorageAssets(existing.images);

    revalidatePath("/");
    revalidatePath(`/projects/${params.id}`);

    return NextResponse.json({ message: "Deleted" });
  } catch (error) {
    console.error("Delete Error:", error);
    return NextResponse.json({ error: "Error deleting" }, { status: 500 });
  }
}
