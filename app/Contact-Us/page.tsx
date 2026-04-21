import ContactForm from "../components/ContactForm";
import { getCurrentUserProfile } from "@/lib/auth";

export default async function ContactPage() {
  const user = await getCurrentUserProfile();

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <ContactForm currentUser={user} />
      </div>
    </main>
  );
}