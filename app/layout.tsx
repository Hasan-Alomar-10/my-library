import type { Metadata } from "next";
import { Inter, Geist } from "next/font/google";
import "./globals.css";
import Header from './components/Header'
import Footer from "./components/Footer"; 
import FloatingButton from './components/FloatingButton';

import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { cn } from "@/lib/utils";
// استيراد النوع الصحيح من ملف auth
import { UserPayload } from "@/lib/auth";

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });
const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Library App",
  description: "Library management system",
};

async function getUser(): Promise<UserPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth-token")?.value;

  if (!token) return null;

  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
    const { payload } = await jwtVerify(token, secret);
    return payload as UserPayload;
  } catch {
    return null;
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getUser();

  // استخراج accountType (أو role) حسب هيكلية البيانات
  const accountType = user?.accountType; 
  // أو إذا كان النوع يستخدم role: user?.role

  return (
    <html lang="ar" dir="rtl" className={cn("font-sans", geist.variable)}>
      <body className={inter.className}>
        <Header user={user} /> 
        <main className="container mx-auto px-4 py-8">{children}</main>
        <FloatingButton accountType={accountType} />
        <Footer />
      </body>
    </html>
  );
}