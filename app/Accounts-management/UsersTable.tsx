'use client';

import { useState } from 'react';
import { UserData } from './page';
import { updateUser } from './actions';
import { toast } from 'sonner';

interface UsersTableProps {
  users: UserData[];
  currentUser: UserData;
}

const UsersTable = ({ users, currentUser }: UsersTableProps) => {
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const canEditUser = (targetUser: UserData): boolean => {
    if (currentUser.accountType === 'OWNER') {
      return true;
    }
    if (currentUser.accountType === 'ADMIN') {
      return targetUser.id === currentUser.id || targetUser.accountType === 'USER';
    }
    return false;
  };

  const openModal = (user: UserData) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedUser(null);
  };

  const handleEdit = (user: UserData) => {
    if (!canEditUser(user)) {
      setErrorMessage('عذراً، أنت لا تمتلك صلاحية تعديل هذا الحساب');
      setErrorModalOpen(true);
      return;
    }
    setEditingUser(user);
    setEditModalOpen(true);
    closeModal();
  };

  const closeEditModal = () => {
    setEditModalOpen(false);
    setEditingUser(null);
  };

  const closeErrorModal = () => {
    setErrorModalOpen(false);
  };

  const handleSave = async (formData: FormData) => {
    if (!editingUser) return;
    setIsSaving(true);
    try {
      const result = await updateUser(formData);
      if (result.success) {
        toast.success('تم تحديث الحساب بنجاح');
        closeEditModal();
        window.location.reload();
      } else {
        toast.error(result.error || 'فشل تحديث الحساب');
      }
    } catch (error) {
      toast.error('حدث خطأ غير متوقع');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div dir="rtl" className="w-full overflow-x-auto rounded-xl shadow-md border border-gray-200">
        <table className="w-full bg-white">
          <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
            <tr>
              <th className="px-4 py-4 text-right text-sm font-semibold text-gray-700">#</th>
              <th className="px-4 py-4 text-right text-sm font-semibold text-gray-700">الاسم الكامل</th>
              <th className="px-4 py-4 text-right text-sm font-semibold text-gray-700">البريد الإلكتروني</th>
              <th className="hidden md:table-cell px-4 py-4 text-right text-sm font-semibold text-gray-700">
                نوع الحساب
              </th>
              <th className="hidden md:table-cell px-4 py-4 text-right text-sm font-semibold text-gray-700">
                الحالة
              </th>
              <th className="hidden md:table-cell px-4 py-4 text-right text-sm font-semibold text-gray-700">
                تاريخ الإنشاء
              </th>
              <th className="hidden md:table-cell px-4 py-4 text-right text-sm font-semibold text-gray-700">
                إجراءات
              </th>
              <th className="md:hidden px-4 py-4 text-right text-sm font-semibold text-gray-700">تفاصيل</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <tr
                key={user.id}
                className="border-b border-gray-100 transition-all duration-200 hover:bg-gray-50/80 group"
              >
                <td className="px-4 py-3 text-sm text-gray-800 font-mono">{index + 1}</td>
                <td className="px-4 py-3 text-sm text-gray-800 font-medium">
                  {user.firstName} {user.lastName}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">{user.email}</td>
                <td className="hidden md:table-cell px-4 py-3 text-sm text-gray-700">{user.accountType}</td>
                <td className="hidden md:table-cell px-4 py-3 text-sm">
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                      user.accountStatus === 'ACTIVE'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {user.accountStatus}
                  </span>
                </td>
                <td className="hidden md:table-cell px-4 py-3 text-sm text-gray-500">
                  {new Date(user.createdAt).toLocaleDateString('ar-EG')}
                </td>
                <td className="hidden md:table-cell px-4 py-3">
                  <button
                    onClick={() => handleEdit(user)}
                    className="rounded-md bg-blue-500 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-blue-600 hover:shadow focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    تعديل
                  </button>
                </td>
                <td className="md:hidden px-4 py-3 text-center">
                  <button
                    onClick={() => openModal(user)}
                    className="rounded-md bg-emerald-500 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-emerald-600 hover:shadow"
                  >
                    عرض التفاصيل
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && (
          <div className="py-12 text-center text-gray-500">لا يوجد مستخدمون.</div>
        )}
      </div>

      {/* نافذة عرض التفاصيل (بدون تغيير) */}
      {isModalOpen && selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 transition-all duration-300"
          onClick={closeModal}
        >
          <div
            className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl transform transition-all duration-300 scale-100"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={closeModal}
              className="absolute left-4 top-4 rounded-full p-1.5 text-gray-400 transition-all hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300"
              aria-label="إغلاق"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            <div className="p-6 pt-8">
              <h3 dir="rtl" className="text-xl font-bold text-gray-800 border-r-4 border-blue-500 pr-3 mb-5">
                تفاصيل الحساب
              </h3>
              <div className="space-y-3 text-right">
                <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                  <span className="text-gray-600">المعرف:</span>
                  <span className="font-mono text-gray-800">{selectedUser.id}</span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                  <span className="text-gray-600">الاسم الكامل:</span>
                  <span className="font-medium text-gray-800">
                    {selectedUser.firstName} {selectedUser.lastName}
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                  <span className="text-gray-600">البريد الإلكتروني:</span>
                  <span className="text-gray-700">{selectedUser.email}</span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                  <span className="text-gray-600">نوع الحساب:</span>
                  <span className="text-gray-700">{selectedUser.accountType}</span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                  <span className="text-gray-600">الحالة:</span>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                      selectedUser.accountStatus === 'ACTIVE'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {selectedUser.accountStatus}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">تاريخ الإنشاء:</span>
                  <span className="text-gray-600 text-sm">
                    {new Date(selectedUser.createdAt).toLocaleDateString('ar-EG')}
                  </span>
                </div>
              </div>
              <div className="mt-6 flex justify-start">
                <button
                  onClick={() => handleEdit(selectedUser)}
                  className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white shadow-sm transition-all hover:bg-blue-600 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  تعديل
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* نافذة تعديل المستخدم (EditUserModal) - تم تحديث canChangeAccountStatus */}
      {editModalOpen && editingUser && (
        <EditUserModal
          user={editingUser}
          currentUser={currentUser}
          onClose={closeEditModal}
          onSave={handleSave}
          isSaving={isSaving}
        />
      )}

      {/* نافذة الخطأ */}
      <ErrorModal isOpen={errorModalOpen} onClose={closeErrorModal} message={errorMessage} />
    </>
  );
};

// مكون نافذة التعديل (EditUserModal) - تم تعديل canChangeAccountStatus وإضافة رسائل توضيحية
interface EditUserModalProps {
  user: UserData;
  currentUser: UserData;
  onClose: () => void;
  onSave: (formData: FormData) => Promise<void>;
  isSaving: boolean;
}

const EditUserModal = ({ user, currentUser, onClose, onSave, isSaving }: EditUserModalProps) => {
  const [formValues, setFormValues] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    accountType: user.accountType,
    accountStatus: user.accountStatus,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('id', user.id.toString());
    formData.append('firstName', formValues.firstName);
    formData.append('lastName', formValues.lastName);
    formData.append('email', formValues.email);
    formData.append('accountType', formValues.accountType);
    formData.append('accountStatus', formValues.accountStatus);
    onSave(formData);
  };

  const canChangeAccountType = () => {
    if (currentUser.accountType === 'OWNER') {
      // المالك لا يمكنه تغيير نوع حسابه الشخصي
      if (user.id === currentUser.id) return false;
      return true;
    }
    if (currentUser.accountType === 'ADMIN') {
      return user.accountType === 'USER';
    }
    return false;
  };

  // 🆕 تعديل: منع المالك من حظر نفسه
  const canChangeAccountStatus = () => {
    if (currentUser.accountType === 'OWNER') {
      // المالك لا يمكنه تغيير حالة حسابه الشخصي (لا يمكن حظر نفسه)
      if (user.id === currentUser.id) return false;
      return true;
    }
    if (currentUser.accountType === 'ADMIN') {
      return user.accountType === 'USER';
    }
    return false;
  };

  const getAllowedAccountTypes = () => {
    if (currentUser.accountType === 'OWNER') {
      if (user.id === currentUser.id) {
        return ['OWNER'];
      }
      return ['USER', 'ADMIN', 'OWNER'];
    }
    if (currentUser.accountType === 'ADMIN') {
      if (user.id === currentUser.id) {
        return ['ADMIN'];
      } else if (user.accountType === 'USER') {
        return ['USER', 'ADMIN'];
      }
    }
    return [user.accountType];
  };

  const accountTypeOptions = getAllowedAccountTypes();
  const isAccountTypeDisabled = !canChangeAccountType() || accountTypeOptions.length <= 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 transition-all duration-300"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl transform transition-all duration-300 scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute left-4 top-4 rounded-full p-1.5 text-gray-400 transition-all hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300"
          aria-label="إغلاق"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        <div className="p-6 pt-8">
          <h3 dir="rtl" className="text-xl font-bold text-gray-800 border-r-4 border-blue-500 pr-3 mb-5">
            تعديل الحساب
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4 text-right">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">الاسم الأول</label>
              <input
                type="text"
                name="firstName"
                value={formValues.firstName}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">الاسم الأخير</label>
              <input
                type="text"
                name="lastName"
                value={formValues.lastName}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
              <input
                type="email"
                name="email"
                value={formValues.email}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">نوع الحساب</label>
              <select
                name="accountType"
                value={formValues.accountType}
                onChange={handleChange}
                disabled={isAccountTypeDisabled}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
              >
                {accountTypeOptions.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {isAccountTypeDisabled && (
                <p className="text-xs text-gray-500 mt-1">
                  {user.id === currentUser.id && currentUser.accountType === 'OWNER'
                    ? 'لا يمكن للمالك تغيير نوع حسابه'
                    : 'لا يمكنك تغيير نوع الحساب'}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">حالة الحساب</label>
              <select
                name="accountStatus"
                value={formValues.accountStatus}
                onChange={handleChange}
                disabled={!canChangeAccountStatus()}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
              >
                <option value="ACTIVE">نشط</option>
                <option value="BANNED">محظور</option>
              </select>
              {!canChangeAccountStatus() && (
                <p className="text-xs text-gray-500 mt-1">
                  {user.accountType === 'OWNER' && user.id === currentUser.id
                    ? 'لا يمكن حظر حساب المالك'
                    : 'لا يمكنك تغيير حالة هذا الحساب'}
                </p>
              )}
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// مكون نافذة الخطأ (بدون تغيير)
const ErrorModal = ({ isOpen, onClose, message }: { isOpen: boolean; onClose: () => void; message: string }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 transition-all duration-300"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-2xl bg-white shadow-2xl transform transition-all duration-300 scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute left-4 top-4 rounded-full p-1.5 text-gray-400 transition-all hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300"
          aria-label="إغلاق"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        <div className="p-6 pt-8 text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">غير مصرح</h3>
          <p className="text-gray-600 mb-6">{message}</p>
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition focus:outline-none focus:ring-2 focus:ring-red-400"
          >
            حسناً
          </button>
        </div>
      </div>
    </div>
  );
};

export default UsersTable;