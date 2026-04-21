"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { MdLocalLibrary } from "react-icons/md";
import { HiOutlineMenuAlt2, HiOutlineX } from "react-icons/hi";
import { User, Settings, LogOut } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { UserPayload } from '@/lib/auth';
import { logout } from '../auth/logout/action';
import { refreshSessionAction } from '@/app/auth/refresh/action';

interface HeaderProps {
  user: UserPayload | null;
}

const Header = ({ user }: HeaderProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  // ✅ التحقق من تغير صلاحيات المستخدم وتحديث الجلسة تلقائياً
  useEffect(() => {
    let checking = false;

    const checkAndRefresh = async () => {
      if (!user || checking) return;
      checking = true;

      try {
        const result = await refreshSessionAction();
        if (result.success && result.updated) {
          window.location.reload();
        }
      } catch (error) {
        console.error("فشل تحديث الجلسة:", error);
      } finally {
        checking = false;
      }
    };

    checkAndRefresh();

    const handleFocus = () => {
      checkAndRefresh();
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [user]);

  // إغلاق القائمة المنسدلة عند النقر خارجها
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // إغلاق القائمة الجانبية عند تكبير الشاشة
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1280) {
        setIsOpen(false);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getNavLinks = () => {
    const homeLink = { name: 'الرئيسية', href: '/' };

    const adminLinks = [
      { name: 'إدارة الرسائل', href: '/Message-management' },
      { name: 'إدارة الحسابات', href: '/Accounts-management' },
      { name: 'إدارة الكتب', href: '/Books-management' },
    ];

    const otherLinks = [
      { name: 'عن الموقع', href: '/About-Us' },
      { name: 'تواصل معنا', href: '/Contact-Us' },
    ];

    if (user && (user.accountType === 'ADMIN' || user.accountType === 'OWNER')) {
      return [homeLink, ...adminLinks, ...otherLinks];
    }
    return [homeLink, ...otherLinks];
  };

  const navLinks = getNavLinks();

  const isActive = (href: string) => {
    if (href === '/Home') return pathname === '/' || pathname === '/Home';
    return pathname === href;
  };

  const handleLogout = async () => {
    await logout();
    setDropdownOpen(false);
  };

  return (
    <>
      <header className="bg-white shadow-md sticky top-0 z-50" dir="rtl">
        <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <Link href="/" className="flex items-center space-x-2 space-x-reverse text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              <span>مكتبتي</span>
              <MdLocalLibrary className="text-indigo-600 text-3xl" />
            </Link>

            <ul className="hidden xl:flex items-center gap-8 text-gray-700 font-medium">
              {navLinks.map((link) => (
                <li key={link.name} className="relative group">
                  <Link
                    href={link.href}
                    className={`block pb-2 transition-colors duration-200 ${
                      isActive(link.href) ? 'text-indigo-600 font-semibold' : 'hover:text-indigo-600'
                    }`}
                  >
                    {link.name}
                  </Link>
                  <span
                    className={`absolute bottom-0 right-0 h-0.5 bg-gradient-to-r from-indigo-600 to-purple-600 transition-transform duration-300 ease-out origin-right ${
                      isActive(link.href)
                        ? 'w-full scale-x-100'
                        : 'w-full scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-3">
              <div className="max-[440px]:hidden flex items-center gap-3">
                {user ? (
                  <div className="relative" ref={dropdownRef}>
                    <button
                      onClick={() => setDropdownOpen(!dropdownOpen)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition"
                    >
                      <User className="w-5 h-5 text-indigo-600" />
                      <span className="font-medium text-gray-700">
                        {user.firstName || user.email.split('@')[0]}
                      </span>
                    </button>

                    {dropdownOpen && (
                      <div className="absolute left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                        <div className="p-4 bg-gray-50 border-b">
                          <label className="block text-xs text-gray-500 mb-1">البريد الإلكتروني</label>
                          <input
                            type="email"
                            value={user.email}
                            disabled
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-gray-600 cursor-not-allowed text-sm"
                          />
                        </div>
                        <div className="p-2">
                          <button
                            onClick={() => {
                              setDropdownOpen(false);
                              router.push('/settings');
                            }}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-right hover:bg-indigo-50 rounded-lg transition group"
                          >
                            <Settings className="w-5 h-5 text-gray-500 group-hover:text-indigo-600" />
                            <span className="text-gray-700 group-hover:text-indigo-600">الإعدادات</span>
                          </button>
                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-right hover:bg-red-50 rounded-lg transition group"
                          >
                            <LogOut className="w-5 h-5 text-gray-500 group-hover:text-red-600" />
                            <span className="text-gray-700 group-hover:text-red-600">تسجيل الخروج</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <Link href="/login" className="px-4 py-2 text-indigo-600 font-semibold border border-indigo-600 rounded-lg hover:bg-indigo-50 transition">
                      تسجيل الدخول
                    </Link>
                    <Link href="/signup" className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 shadow transition">
                      إنشاء حساب
                    </Link>
                  </>
                )}
              </div>

              <button
                onClick={() => setIsOpen(true)}
                className="xl:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100 transition"
                aria-label="فتح القائمة"
              >
                <HiOutlineMenuAlt2 className="text-3xl" />
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* القائمة الجانبية (Sidebar) مع تمكين التمرير */}
      <div className={`fixed inset-0 z-50 transition-all duration-300 ${isOpen ? 'visible' : 'invisible'}`}>
        <div
          className={`absolute inset-0 bg-black transition-opacity duration-300 ${isOpen ? 'opacity-50' : 'opacity-0'}`}
          onClick={() => setIsOpen(false)}
        ></div>
        <div className={`absolute left-0 top-0 h-full w-80 bg-white shadow-2xl transform transition-transform duration-300 flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          {/* رأس القائمة الجانبية - ثابت */}
          <div className="flex items-center justify-between p-6 border-b flex-shrink-0">
            <Link href="/" className="flex items-center space-x-2 space-x-reverse text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              <MdLocalLibrary className="text-indigo-600 text-2xl" />
              <span>مكتبتي</span>
            </Link>
            <button onClick={() => setIsOpen(false)} className="p-2 rounded-full text-gray-500 hover:bg-gray-100">
              <HiOutlineX className="text-2xl" />
            </button>
          </div>

          {/* محتوى قابل للتمرير */}
          <div className="flex-1 overflow-y-auto">
            <ul className="flex flex-col p-6 space-y-6 text-gray-700 font-medium">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="block text-lg hover:text-indigo-600 transition border-r-4 border-transparent hover:border-indigo-600 pr-3"
                    onClick={() => setIsOpen(false)}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="p-6 pt-0 mt-4 border-t border-gray-200">
              {user ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <User className="w-6 h-6 text-indigo-600" />
                    <div>
                      <p className="font-medium text-gray-800">
                        {user.firstName ? `${user.firstName} ${user.lastName || ''}` : user.email.split('@')[0]}
                      </p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      router.push('/settings');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-right hover:bg-indigo-50 rounded-lg transition"
                  >
                    <Settings className="w-5 h-5 text-gray-500" />
                    <span>الإعدادات</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-right hover:bg-red-50 rounded-lg transition"
                  >
                    <LogOut className="w-5 h-5 text-gray-500" />
                    <span className="text-red-600">تسجيل الخروج</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <Link
                    href="/login"
                    className="text-center px-4 py-2 text-indigo-600 font-semibold border border-indigo-600 rounded-lg hover:bg-indigo-50 transition"
                    onClick={() => setIsOpen(false)}
                  >
                    تسجيل الدخول
                  </Link>
                  <Link
                    href="/signup"
                    className="text-center px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 shadow transition"
                    onClick={() => setIsOpen(false)}
                  >
                    إنشاء حساب
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;