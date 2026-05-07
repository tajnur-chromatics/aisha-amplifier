import { BRAND } from "@/constants/brand";
import ContactForm from "@/features/contact/components/contact-form";
import ContactHeroSection from "@/features/contact/components/contact-hero-section";
import ContactInfoSection from "@/features/contact/components/contact-info-section";

export const metadata = {
  title: `Contact Us - ${BRAND.aiName}`,
  description: `Get in touch with the ${BRAND.aiName} team for support, feedback, or partnership inquiries`,
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-linear-to-b from-[#FFFFFF] to-[#FFEEE7]">
      <div className="container mx-auto py-12 px-6">
        <ContactHeroSection />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mt-8">
          <ContactInfoSection />
          <ContactForm />
        </div>
      </div>
    </main>
  );
}