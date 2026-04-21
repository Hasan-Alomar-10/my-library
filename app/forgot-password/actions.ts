"use server";

import prisma from "@/lib/prisma";
import { transporter } from "@/lib/email";
import { z } from "zod";
import { redirect } from "next/navigation";
import { ForgotPasswordState } from "@/types/forgot-pass";

async function sendResetPasswordEmail(toEmail: string, code: string): Promise<boolean> {
  const mailOptions = {
    from: `"مكتبتي" <${process.env.GMAIL_USER}>`,
    to: toEmail,
    subject: "رمز إعادة تعيين كلمة المرور",
    text: `رمز إعادة تعيين كلمة المرور الخاص بك هو: ${code}. صالح لمدة  دقيقتين.`,
    html: `
      <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
        <div style="text-align: center; margin-bottom: 20px;">
          <img 
            src="https://i.ibb.co/your-image-id/library-logo.png" 
            alt="مكتبتي" 
            style="width: 80px; height: 80px; border-radius: 50%; object-fit: cover; border: 2px solid #3b82f6;"
          />
        </div>
        <h2 style="color: #1e293b; text-align: center;">إعادة تعيين كلمة المرور</h2>
        <p style="color: #475569;">مرحبًا،</p>
        <p style="color: #475569;">لقد تلقينا طلبًا لإعادة تعيين كلمة المرور لحسابك في <strong>مكتبتي</strong>. استخدم الرمز التالي لإكمال العملية:</p>
        <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
          <h1 style="font-size: 36px; letter-spacing: 8px; margin: 0; color: #1e293b;">${code}</h1>
        </div>
        <p style="color: #ef4444; font-size: 14px;">⏳ هذا الرمز صالح لمدة <strong>15 دقيقة</strong> فقط.</p>
        <p style="color: #475569; font-size: 14px;">إذا لم تطلب إعادة تعيين كلمة المرور، يرجى تجاهل هذا البريد الإلكتروني.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e2e8f0;" />
        <p style="color: #94a3b8; font-size: 12px; text-align: center;">© ${new Date().getFullYear()} مكتبتي. جميع الحقوق محفوظة.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error("Error sending reset email:", error);
    return false;
  }
}

const forgotPasswordSchema = z.object({
  email: z.string().email("بريد إلكتروني غير صالح"),
});

export async function forgotPassword(
  prevState: ForgotPasswordState,
  formData: FormData
): Promise<ForgotPasswordState> {
  const validatedFields = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!validatedFields.success) {
    return { error: "البريد الإلكتروني غير صالح", success: false };
  }

  const { email } = validatedFields.data;

  // 1. التحقق من وجود المستخدم في قاعدة البيانات
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    return { error: "البريد الإلكتروني غير مسجل لدينا", success: false };
  }

  // 2. إنشاء رمز إعادة التعيين
  const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
  const resetExpires = new Date(Date.now() + 120 * 1000);// 30 ثانية فقط

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetPasswordCode: resetCode,
      resetPasswordExpires: resetExpires,
    },
  });

  // 3. إرسال البريد الإلكتروني
  const emailSent = await sendResetPasswordEmail(email, resetCode);
  if (!emailSent) {
    return { error: "فشل إرسال البريد الإلكتروني. حاول مرة أخرى.", success: false };
  }

  // 4. التوجيه الفوري إلى صفحة إعادة التعيين
  redirect("/reset-password");
}