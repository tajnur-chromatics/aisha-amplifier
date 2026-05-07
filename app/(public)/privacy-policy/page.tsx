import { BRAND } from "@/constants/brand";
import { Card, CardContent } from "@/components/ui/card";
import React from "react";

export const metadata = {
  title: `Privacy Policy - ${BRAND.name}`,
  description: `Learn how ${BRAND.name} collects, uses, and protects your personal information.`,
};

export default function PrivacyPolicy() {
  return (
    <main className="min-h-screen bg-linear-to-b from-[#FFFFFF] to-[#FFEEE7]">
      <div className="container mx-auto py-12 px-6">
        <header className="mb-10">
          <h1 className="text-4xl font-bold text-[#213130] mb-3">
            Privacy Policy
          </h1>
          <p className="text-[#4E566D]">
            Last updated: Last updated:{" "}
            <span className="font-medium">17 December, 2025</span>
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
                    This Privacy Policy explains what personal information we
                    collect, how we use it, and how you can manage it. It
                    applies to the web application and related services (the
                    "App").
                  </p>
                  <p className="mt-2">
                    If you sign in using a third‑party platform such as
                    Facebook, Instagram, TikTok, or Twitter, this policy also
                    covers how data from those platforms is used in connection
                    with the App.
                  </p>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528]  mb-3">
                  2. Who We Are
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    The data controller responsible for your personal
                    information is the legal entity operating the App.
                  </p>
                  <div className="mt-4 p-4 bg-[#FFEEE7]  rounded-lg border border-[#ffcab3]">
                    <p className="font-medium text-[#252528]  mb-1">
                      Contact Information
                    </p>
                    <p className="text-sm text-[#4E566D]">
                      <strong>Aisha Inc.</strong>
                    </p>
                    <p className="text-sm text-[#4E566D]">
                      Email:{" "}
                      <a
                        href="mailto:support@chromatics.ai"
                        className="text text-[#fd715e] hover:text-[#F9432B] font-medium underline"
                      >
                        support@chromatics.ai
                      </a>
                    </p>
                  </div>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528]  mb-3">
                  3. Information We Collect
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p className="">
                    We collect only the information necessary to provide and
                    improve the App. This includes:
                  </p>
                  <div className="my-3">
                    <p className="mb-2 font-medium">
                      Information you provide directly:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 text-[#4E566D]">
                      <li>Registration details (email, password)</li>
                      <li>Profile information</li>
                    </ul>
                  </div>
                  <div className="my-3">
                    <p className="mb-2 font-medium">
                      Data from connected social media accounts:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 text-[#4E566D]">
                      <li>
                        Content you choose to connect or archive (posts, images,
                        reels)
                      </li>
                      <li>
                        Basic profile data (App-scoped user ID, name, profile
                        picture, email, as permitted by the platform)
                      </li>
                      <li>
                        We may collect information automatically to help
                        maintain and improve the App.
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528]  mb-3">
                  4. How We Use Your Information
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p className="mb-3">We use personal data to:</p>
                  <ul className="list-disc pl-6 space-y-2 text-[#4E566D]">
                    <li>Provide and maintain the App</li>
                    <li>
                      Enable content creation, scheduling, and archiving
                      features
                    </li>
                    <li>Respond to support requests</li>
                    <li>Monitor security and performance</li>
                    <li>Conduct analytics to improve our services</li>
                    <li>Detect and prevent abuse or fraud</li>
                  </ul>
                  <p className="mt-3 text-sm text-[#4E566D]">
                    We do not use connected platform data for advertising unless
                    explicitly disclosed and permitted by the platform.
                  </p>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528]  mb-3">
                  5. Sharing and Disclosure
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    Your data is shared only with trusted service providers who
                    assist us in hosting, analyzing, or operating the App. These
                    providers are contractually required to protect your data.
                  </p>
                  <p className="mt-2">
                    We may also disclose personal data when required by law, to
                    respond to valid requests from authorities, or to comply
                    with platform rules.
                  </p>
                  <p className="mt-2 font-medium">
                    We do not sell your data to third parties.
                  </p>
                  <p className="mt-2">
                    <strong>Platform Data Usage Limitation</strong>
                  </p>
                  <p className="mt-1">
                    Data obtained from connected third-party platforms (such as
                    Facebook and Instagram) is used{" "}
                    <strong>
                      solely to provide features explicitly requested by the
                      user
                    </strong>
                    , including content drafting, scheduling, archiving, and
                    internal reference within the App. We do not use platform
                    data for profiling, advertising, or any purpose not directly
                    related to providing the App’s functionality.
                  </p>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528]  mb-3">
                  6. Data Retention and Deletion
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    We retain personal data only as long as necessary to deliver
                    the App and comply with legal or operational requirements.
                  </p>
                  <p className="mt-2">
                    If you disconnect a social account or request deletion of
                    your data, we will delete or anonymize it in accordance with
                    our deletion procedures and platform policies.
                  </p>
                  <p className="mt-2">
                    Users may request deletion of their personal data or
                    connected platform data at any time through the account
                    settings within the App. Deletion requests are processed
                    automatically in accordance with applicable platform
                    policies and legal requirements.
                  </p>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528]  mb-3">
                  7. Your Rights
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p className="mb-3">
                    Depending on your jurisdiction, you may have the right to:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-[#4E566D]">
                    <li>Access your personal data</li>
                    <li>Correct inaccurate data</li>
                    <li>Delete your personal data</li>
                    <li>Restrict processing</li>
                    <li>
                      Withdraw consent where processing is based on consent
                    </li>
                  </ul>
                  <p className="mt-3">
                    To exercise these rights, contact us at{" "}
                    <a
                      href="mailto:support@chromatics.ai"
                      className="text text-[#fd715e] hover:text-[#F9432B] font-medium underline"
                    >
                      support@chromatics.ai
                    </a>
                    .
                  </p>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528]  mb-3">
                  8. Security
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    We implement administrative, technical, and physical
                    safeguards to protect your information. While we strive to
                    protect your data, no system is completely secure and we
                    cannot guarantee absolute security.
                  </p>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#252528]  mb-3">
                  9. Children's Privacy
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    The App is not intended for children under 13 (or the
                    minimum legal age in your jurisdiction). We do not knowingly
                    collect data from children. If we learn that we have
                    collected such data, we will remove it promptly.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-[#252528]  mb-3">
                  10. Changes to This Policy
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p>
                    We may update this Privacy Policy from time to time.
                    Significant changes will be communicated via the App or
                    email, and the "Last Updated" date will be revised
                    accordingly.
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
