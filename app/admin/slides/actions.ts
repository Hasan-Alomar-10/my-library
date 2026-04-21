"use server";

import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export type SlideActionState = {
  success: boolean;
  error: string | null;
};

async function uploadImageToImgBB(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const base64 = buffer.toString("base64");

  const formData = new URLSearchParams();
  formData.append("key", process.env.IMG_BB_API_KEY!);
  formData.append("image", base64);
  formData.append("name", `slide_${Date.now()}`);

  const res = await fetch("https://api.imgbb.com/1/upload", {
    method: "POST",
    body: formData,
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });

  const data = await res.json();
  if (!data.success) {
    console.error("ImgBB error:", data);
    throw new Error("فشل رفع الصورة إلى ImgBB");
  }
  return data.data.url;
}

export async function addSlide(
  prevState: SlideActionState,
  formData: FormData
): Promise<SlideActionState> {
  try {
    await requireAdmin();
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }

  const imageFile = formData.get("image") as File | null;
  const description = formData.get("description") as string | null;

  if (!imageFile || imageFile.size === 0) {
    return { success: false, error: "يجب اختيار صورة" };
  }

  try {
    const imageUrl = await uploadImageToImgBB(imageFile);
    const lastSlide = await prisma.slide.findFirst({
      orderBy: { order: "desc" },
    });
    const newOrder = (lastSlide?.order ?? 0) + 1;

    await prisma.slide.create({
      data: {
        imageUrl,
        description: description || null,
        order: newOrder,
      },
    });

    revalidatePath("/");
    return { success: true, error: null };
  } catch (error) {
    console.error("Add slide error:", error);
    return { success: false, error: "فشل إضافة الصورة" };
  }
}

export async function deleteSlide(slideId: string) {
  try {
    await requireAdmin();
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }

  try {
    await prisma.slide.delete({ where: { id: slideId } });
    revalidatePath("/");
    return { success: true, error: null };
  } catch (error) {
    console.error("Delete slide error:", error);
    return { success: false, error: "فشل حذف الصورة" };
  }
}