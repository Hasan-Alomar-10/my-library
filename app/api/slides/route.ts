// app/api/slides/route.ts
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const slides = await prisma.slide.findMany({
      orderBy: { order: "asc" },
      select: { id: true, imageUrl: true, description: true },
    });
    return NextResponse.json(slides);
  } catch {
    return NextResponse.json({ error: "فشل جلب الصور" }, { status: 500 });
  }
}