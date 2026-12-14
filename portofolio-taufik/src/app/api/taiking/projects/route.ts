import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { validateProjectPayload } from "@/lib/validation";

async function isAuthenticated() {
  const session = await getServerSession(authOptions);
  return !!session;
}

// GET: Ambil semua data (Public)
export async function GET() {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(projects);
  } catch (error) {
    console.error("Fetch Projects Error:", error);
    return NextResponse.json({ error: "Error fetching data" }, { status: 500 });
  }
}

// POST: Tambah data (Admin Only)
export async function POST(req: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const validation = validateProjectPayload(body);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const newProject = await prisma.project.create({
      data: validation.data,
    });

    revalidatePath("/");

    return NextResponse.json(newProject);
  } catch (error) {
    console.error("Create Error:", error);
    return NextResponse.json({ error: "Error creating data" }, { status: 500 });
  }
}
