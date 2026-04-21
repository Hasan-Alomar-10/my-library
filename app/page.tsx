// app/page.tsx
import BookList from "./components/BookList";
import Slideshow from "./components/Slideshow";
import { isAdmin } from "@/lib/auth";

const HomePage = async () => {
  const admin = await isAdmin();

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Slideshow بعرض كامل مع ظل سفلي */}
      <div className="relative z-10 shadow-lg shadow-gray-200/50">
        <Slideshow isAdmin={admin} />
      </div>

      {/* مسافة بين السلايد شو والمحتوى */}
      <div className="h-8 md:h-1" />

     

      {/* شريط أحدث التحميلات بعرض كامل مع مثلث سفلي */}
      <div className="relative w-screen left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] mt-10 mb-8">
        <div className="bg-gradient-to-r from-blue-700 to-blue-600 py-8 px-4 text-white text-center shadow-lg shadow-blue-200/30">
          <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3">
            أحدث التحميلات
          </h3>
          <p className="text-blue-100 text-base md:text-lg font-medium max-w-2xl mx-auto">
            بحث متقدم، تصفح متوافق مع الجوال، قراءة مرجعية للمحتوى
          </p>
        </div>
        {/* المثلث السفلي المدبب */}
        <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-t-[20px] border-t-blue-600"></div>
      </div>

      {/* قائمة الكتب داخل حاوية مركزية */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <BookList />
      </div>

      {/* التذييل */}
      <footer className="border-t border-gray-200/80 mt-8 py-6 text-center text-gray-500 text-sm">
        <p>© {new Date().getFullYear()} مكتبة المعرفة. جميع الحقوق محفوظة.</p>
      </footer>
    </main>
  );
};

export default HomePage;