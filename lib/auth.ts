import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import prisma from "@/lib/prisma";

export type UserPayload = {
  userId: number;
  email: string;
  firstName?: string;
  lastName?: string;
  accountType: "ADMIN" | "USER" | "OWNER"; // ✅ متوافق مع enum Prisma
};

export type UserProfile = {
  userId: number;
  email: string;
  firstName: string;
  lastName: string;
  accountType: "ADMIN" | "USER" | "OWNER";
};

async function getCurrentUser(): Promise<UserPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth-token")?.value;
    if (!token) return null;

    const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
    const { payload } = await jwtVerify(token, secret);
    return payload as UserPayload;
  } catch {
    return null;
  }
}

export async function getCurrentUserProfile(): Promise<UserProfile | null> {
  const payload = await getCurrentUser();
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      accountType: true,
    },
  });

  if (!user || !user.firstName || !user.lastName) return null;

  return {
    userId: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    accountType: user.accountType,
  };
}

export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;
  return user.accountType === "OWNER" || user.accountType === "ADMIN";
}

export async function requireAdmin(): Promise<UserProfile> {
  const profile = await getCurrentUserProfile();
  if (!profile) throw new Error("يجب تسجيل الدخول للوصول إلى هذه الصفحة");

  if (profile.accountType !== "OWNER" && profile.accountType !== "ADMIN") {
    throw new Error("غير مصرح - يتطلب صلاحيات إدارية");
  }
  return profile;
}