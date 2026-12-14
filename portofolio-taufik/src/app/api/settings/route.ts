import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { deleteObjectStorageAssets } from "@/lib/object-storage";
import { ALLOWED_SETTING_KEYS, validateSettingPayload } from "@/lib/validation";

const ASSET_SETTING_KEYS = new Set(["cvUrl", "aboutImageUrl"]);

// GET: Ambil pengaturan publik yang diizinkan
export async function GET() {
  try {
    const settingsList = await prisma.setting.findMany({
      where: {
        key: { in: Array.from(ALLOWED_SETTING_KEYS) },
      },
    });
    const settingsMap = settingsList.reduce((acc, curr) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {} as Record<string, string>);

    return NextResponse.json(settingsMap);
  } catch (error) {
    console.error("Fetch Settings Error:", error);
    return NextResponse.json({ error: "Gagal mengambil data pengaturan" }, { status: 500 });
  }
}

// POST: Buat atau update setting (Admin Only)
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const validation = validateSettingPayload(body);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { key, value } = validation.data;

    const previous = ASSET_SETTING_KEYS.has(key)
      ? await prisma.setting.findUnique({ where: { key } })
      : null;

    const updatedSetting = await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });

    if (previous?.value && previous.value !== value) {
      await deleteObjectStorageAssets([previous.value]);
    }

    revalidatePath("/");

    return NextResponse.json(updatedSetting);
  } catch (error) {
    console.error("Update Setting Error:", error);
    return NextResponse.json({ error: "Gagal memperbarui pengaturan" }, { status: 500 });
  }
}
