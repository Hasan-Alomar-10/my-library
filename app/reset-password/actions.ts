"use server";

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { transporter } from "@/lib/email";

/**
 * إعادة تعيين كلمة المرور باستخدام البريد الإلكتروني ورمز التحقق وكلمة المرور الجديدة
 */
export async function resetPassword(email: string, code: string, newPassword: string) {
  if (!email || !code || !newPassword) {
    return { success: false, error: "جميع الحقول مطلوبة" };
  }

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    return { success: false, error: "البريد الإلكتروني غير موجود" };
  }

  if (user.resetPasswordCode !== code) {
    return { success: false, error: "رمز إعادة التعيين غير صحيح" };
  }

  if (!user.resetPasswordExpires || new Date() > user.resetPasswordExpires) {
    return { success: false, error: "انتهت صلاحية رمز إعادة التعيين. اطلب رمزًا جديدًا." };
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      resetPasswordCode: null,
      resetPasswordExpires: null,
    },
  });

  return { success: true };
}

/**
 * إعادة إرسال رمز إعادة تعيين كلمة المرور إلى البريد الإلكتروني المحدد
 * (يستخدم من صفحة إعادة التعيين نفسها)
 */
export async function resendResetCode(email: string) {
  if (!email) {
    return { success: false, error: "البريد الإلكتروني مطلوب" };
  }

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    // لأسباب أمنية لا نفصح عن عدم وجود البريد
    return { success: false, error: "تعذر إرسال الرمز. تأكد من صحة البريد الإلكتروني." };
  }

  // توليد رمز جديد
  const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
  const resetExpires = new Date(Date.now() + 2*60 * 1000); // دقيقتين  صلاحية

  // تحديث المستخدم بالرمز الجديد
  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetPasswordCode: resetCode,
      resetPasswordExpires: resetExpires,
    },
  });

  // إعداد البريد الإلكتروني
  const mailOptions = {
    from: `"مكتبتي" <${process.env.GMAIL_USER}>`,
    to: email,
    subject: "رمز إعادة تعيين كلمة المرور",
    text: `رمز إعادة تعيين كلمة المرور الخاص بك هو: ${resetCode}. صالح لمدةدقيقتين فقط.`,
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
        <p style="color: #475569;">لقد تلقينا طلبًا لإعادة تعيين كلمة المرور لحسابك في <strong>مكتبتي</strong>. استخدم الرمز التالي:</p>
        <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
          <h1 style="font-size: 36px; letter-spacing: 8px; margin: 0; color: #1e293b;">${resetCode}</h1>
        </div>
        <p style="color: #ef4444; font-size: 14px;">⏳ هذا الرمز صالح لمدة <strong>دقيقتين </strong> فقط.</p>
        <p style="color: #475569; font-size: 14px;">إذا لم تطلب إعادة تعيين كلمة المرور، يرجى تجاهل هذا البريد الإلكتروني.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e2e8f0;" />
        <p style="color: #94a3b8; font-size: 12px; text-align: center;">© ${new Date().getFullYear()} مكتبتي. جميع الحقوق محفوظة.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error("Resend email error:", error);
    return { success: false, error: "فشل إرسال البريد. حاول مرة أخرى." };
  }
}