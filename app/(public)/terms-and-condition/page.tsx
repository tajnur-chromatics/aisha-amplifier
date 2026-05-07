import { BRAND } from "@/constants/brand";
import { Card, CardContent } from "@/components/ui/card";
import React from "react";

export const metadata = {
  title: `Terms & Conditions - ${BRAND.name}`,
  description: `Read the terms and conditions for using ${BRAND.name}'s services.`,
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-linear-to-b from-[#FFFFFF] to-[#FFEEE7]">
      <div className="container mx-auto py-12 px-6">
        <header className="mb-10">
          <h1 className="text-4xl font-bold text-[#213130] mb-3">
            Terms & Conditions
          </h1>
          <p className="text-zinc-600">
            Last updated: <span className="font-medium">17 December, 2025</span>
          </p>
        </header>

        <Card className="shadow-sm bg-[#fff5f1] border border-[#ffcab3]">
          <CardContent className="p-8">
            <div className="space-y-8">
              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528] mb-3">
                  1. Introduction
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    These Terms and Conditions (“Terms”) govern your use of
                    Aisha and related services (the "Service"). By accessing or
                    using the Service, you agree to comply with these Terms. If
                    you do not agree, please do not use the Service.
                  </p>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528] mb-3">
                  2. Eligibility
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    The Service is available only to individuals who meet the
                    legal age requirements in their jurisdiction (generally 13
                    years or older). By registering, you confirm that you are
                    eligible to use the Service.
                  </p>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528] mb-3">
                  3. Account Responsibilities
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    You are responsible for providing accurate information when
                    creating an account and for maintaining the confidentiality
                    of your login credentials. You are responsible for all
                    activity under your account. If you suspect unauthorized
                    access, notify us immediately at{" "}
                    <a
                      className="font-semibold text-primary"
                      href="mailto:support@chromatics.ai"
                    >
                      support@chromatics.ai
                    </a>
                    .
                  </p>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528] mb-3">
                  4. Acceptable Use
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p className="mb-3">
                    You agree to use the Service lawfully and responsibly.
                    Prohibited activities include, but are not limited to:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-[#4E566D]">
                    <li>Sharing illegal content</li>
                    <li>Interfering with the Service or its infrastructure</li>
                    <li>Transmitting harmful software</li>
                    <li>
                      Using data in ways that violate the Service or platform
                      policies
                    </li>
                  </ul>
                  <p className="mt-3">
                    Accounts found violating these rules may be suspended or
                    terminated.
                  </p>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528] mb-3">
                  5. Third-Party Integrations
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    The Service may connect to third-party platforms, such as
                    social media or analytics tools, to help you manage your
                    content.
                  </p>
                  <p className="mt-2">
                    By linking your accounts, you authorize Aisha to access and
                    store your posts{" "}
                    <strong>
                      solely to provide content management, drafting,
                      scheduling, and internal reference features within the
                      Service
                    </strong>
                    , in accordance with applicable platform policies.
                  </p>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528] mb-3">
                  6. Data Usage Limitation
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    Aisha accesses and uses third-party platform data only as
                    necessary to provide the Service features requested by the
                    user. We do not sell, rent, or share platform data with
                    third parties except as required to operate the Service or
                    comply with legal obligations.
                  </p>
                </div>
              </section>
              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528] mb-3">
                  7. Intellectual Property
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    All intellectual property in the Service, including code,
                    design, and trademarks, belongs to us or our licensors. You
                    may use the Service only as permitted. You retain ownership
                    of content you submit, but grant Aisha a license to host and
                    display it to provide the Service.
                  </p>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528] mb-3">
                  8. Termination
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    We may suspend or terminate your access for violations of
                    these Terms, legal requirements, or operational reasons.
                    Upon termination, any licenses granted to you are revoked.
                    Certain records may be retained as required by law or
                    legitimate business purposes.
                  </p>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528] mb-3">
                  9. Disclaimers and Warranties
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    The Service is provided on an <strong>“as is”</strong> and{" "}
                    <strong>“as available”</strong> basis, to the fullest extent
                    permitted by applicable law. Aisha makes no warranties or
                    representations, express or implied, regarding the
                    reliability, availability, accuracy, or suitability of the
                    Service for any particular purpose.
                  </p>
                  <p className="mt-2">
                    We do not guarantee that the Service will be uninterrupted,
                    secure, or error-free, or that any defects will be
                    corrected. Your use of the Service is at your own discretion
                    and risk. To the extent permitted by law, Aisha disclaims
                    all warranties, including implied warranties of
                    merchantability, fitness for a particular purpose, and
                    non-infringement.
                  </p>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528] mb-3">
                  10. Limitation of Liability
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    To the extent permitted by law, we are not liable for
                    indirect, consequential, or incidental damages, including
                    lost profits or data. Our maximum liability for any claim is
                    limited to amounts paid (if any) for the Service in the six
                    months prior to the claim.
                  </p>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528] mb-3">
                  11. Indemnification
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    You agree to indemnify and hold Aisha harmless from claims,
                    losses, or expenses arising from your breach of these Terms
                    or misuse of the Service, including legal fees related to
                    third-party claims.
                  </p>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528] mb-3">
                  12. Governing Law and Dispute Resolution
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    These Terms are governed by and construed in accordance with
                    the laws of the <strong>United States</strong>, without
                    regard to conflict of law principles. Any disputes, claims,
                    or controversies arising out of or relating to these Terms
                    or the Service shall be resolved exclusively in the courts
                    or through arbitration located in the{" "}
                    <strong>United States</strong>, unless otherwise required by
                    applicable law.
                  </p>
                  <p className="mt-2">
                    You agree to submit to the personal jurisdiction of such
                    courts or arbitration forums for the purpose of resolving
                    any dispute related to the Service.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-[#252528] mb-3">
                  13. Changes to These Terms
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    We may update these Terms from time to time. Material
                    changes will be communicated in advance. Continued use of
                    the Service constitutes acceptance of the updated Terms.
                  </p>
                </div>
              </section>
            </div>
          </CardContent>
        </Card>

        <footer className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-3 bg-[#fef6f3] rounded-lg">
            <svg
              className="w-5 h-5 text-[#4E566D]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
            <span className="text-sm text-[#4E566D]">
              Questions? Contact us at{" "}
              <a
                href="mailto:support@chromatics.ai"
                className="text text-[#fd715e] hover:text-[#F9432B] font-medium underline"
              >
                support@chromatics.ai
              </a>
            </span>
          </div>
        </footer>
      </div>
    </main>
  );
}
