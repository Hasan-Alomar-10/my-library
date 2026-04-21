// lib/email.ts
import nodemailer from 'nodemailer';

// إنشاء ناقل البريد الإلكتروني وتصديره ليتم استخدامه في أماكن أخرى
export const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER, // بريدك الإلكتروني
    pass: process.env.GMAIL_APP_PASSWORD, // كلمة مرور التطبيق
  },
});

export async function sendVerificationEmail(
  toEmail: string,
  code: string
): Promise<boolean> {
  const mailOptions = {
    from: `"مكتبتي" <${process.env.GMAIL_USER}>`,
    to: toEmail,
    subject: 'رمز التحقق من البريد الإلكتروني',
    text: `رمز التحقق الخاص بك هو: ${code}. صالح لمدة دقيقتين فقط.`,
    html: `
      <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
        <!-- صورة الشعار (استبدل الرابط بالرابط الفعلي لشعارك) -->
        <div style="text-align: center; margin-bottom: 20px;">
          <img 
            src="https://i.ibb.co/your-image-id/library-logo.png" 
            alt="مكتبتي" 
            style="width: 80px; height: 80px; border-radius: 50%; object-fit: cover; border: 2px solid #3b82f6;"
          />
        </div>
        <h2 style="color: #1e293b; text-align: center;">تأكيد البريد الإلكتروني</h2>
        <p style="color: #475569;">مرحبًا،</p>
        <p style="color: #475569;">شكرًا لانضمامك إلى <strong>مكتبتي</strong>! لإكمال عملية التسجيل، يرجى إدخال رمز التحقق التالي:</p>
        <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
          <h1 style="font-size: 36px; letter-spacing: 8px; margin: 0; color: #1e293b;">${code}</h1>
        </div>
        <p style="color: #ef4444; font-size: 14px;">⏳ هذا الرمز صالح لمدة <strong>دقيقتين</strong> فقط.</p>
        <p style="color: #475569; font-size: 14px;">إذا لم تطلب هذا الرمز، يرجى تجاهل هذا البريد الإلكتروني.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e2e8f0;" />
        <p style="color: #94a3b8; font-size: 12px; text-align: center;">© ${new Date().getFullYear()} مكتبتي. جميع الحقوق محفوظة.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}