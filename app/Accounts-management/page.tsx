import prisma from '@/lib/prisma';
import UsersTable from './UsersTable';
import { getCurrentUserProfile } from '@/lib/auth';
import { redirect } from 'next/navigation';

export type UserData = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  accountType: 'USER' | 'ADMIN' | 'LIBRARIAN' | 'OWNER';
  accountStatus: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
  createdAt: string;
  updatedAt: string;
};

const Page = async () => {
  const currentUserProfile = await getCurrentUserProfile();
  if (!currentUserProfile) {
    redirect('/login');
  }

  // تحويل currentUserProfile إلى UserData متوافق
  const currentUser: UserData = {
    id: currentUserProfile.userId,
    firstName: currentUserProfile.firstName,
    lastName: currentUserProfile.lastName,
    email: currentUserProfile.email,
    password: '', // لن نستخدم كلمة المرور في الواجهة
    accountType: currentUserProfile.accountType as UserData['accountType'],
    accountStatus: 'ACTIVE', // قيمة افتراضية، يمكن جلبها من قاعدة البيانات إذا أردت
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // لجلب الحالة الفعلية للمستخدم الحالي (اختياري)
  const dbCurrentUser = await prisma.user.findUnique({
    where: { id: currentUserProfile.userId },
    select: { accountStatus: true, createdAt: true, updatedAt: true },
  });
  if (dbCurrentUser) {
    currentUser.accountStatus = dbCurrentUser.accountStatus as UserData['accountStatus'];
    currentUser.createdAt = dbCurrentUser.createdAt.toISOString();
    currentUser.updatedAt = dbCurrentUser.updatedAt.toISOString();
  }

  const users = await prisma.user.findMany();

  const serializedUsers: UserData[] = users.map((user) => ({
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    password: user.password,
    accountType: user.accountType as UserData['accountType'],
    accountStatus: user.accountStatus as UserData['accountStatus'],
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            إدارة الحسابات
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            قائمة بجميع المستخدمين مع معلومات كاملة وإمكانية البحث
          </p>
        </div>
        <UsersTable users={serializedUsers} currentUser={currentUser} />
      </div>
    </div>
  );
};

export default Page;