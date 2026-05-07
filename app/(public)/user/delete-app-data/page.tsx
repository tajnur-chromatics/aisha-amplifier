import { BRAND } from "@/constants/brand";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Pin, FileText } from "lucide-react";
import React from "react";

export const metadata = {
  title: `Delete Your Data - ${BRAND.name}`,
  description: `Learn how to request deletion of your personal data from ${BRAND.name}.`,
};

export default function DeleteAppDataPage() {
  return (
    <main className="min-h-screen bg-linear-to-b from-[#FFFFFF] to-[#FFEEE7]">
      <div className="container mx-auto py-12 px-6">
        <header className="mb-10">
          <h1 className="text-4xl font-bold text-[#213130] mb-3">
            Delete Your Data from {BRAND.name}
          </h1>
          <p className="text-[#4E566D]">
            {BRAND.name} respects your privacy and your right to control your
            data.
          </p>
          <p className="text-[#4E566D] mt-2">
            You may request deletion of your personal data and any data
            connected to Meta platforms (Facebook or Instagram) at any time.
          </p>
        </header>

        <Card className="shadow-sm bg-[#fff5f1] border border-[#ffcab3]">
          <CardContent className="p-8">
            <div className="space-y-8">
              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#213130] mb-3">
                  What Data Can Be Deleted
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p className="mb-3">
                    Upon request, we will permanently delete:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-[#4E566D] ml-4">
                    <li>Your {BRAND.name} account information</li>
                    <li>
                      Connected Facebook and/or Instagram account identifiers
                    </li>
                    <li>Imported posts, insights, and analytics data</li>
                    <li>
                      Any stored preferences or AI-generated drafts linked to
                      your account
                    </li>
                  </ul>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#213130] mb-3">
                  How to Request Data Deletion
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <div className="mb-6">
                    <p className="font-medium text-[#213130] mb-2">
                      Option 1: In-App Deletion (Recommended)
                    </p>
                    <ol className="list-decimal pl-6 space-y-2 text-[#4E566D] ml-4">
                      <li>Log in to your {BRAND.name} account</li>
                      <li>Go to Profile → Account Settings</li>
                      <li>Click Delete Account & Data</li>
                      <li>Confirm your request</li>
                    </ol>
                    <p className="mt-3 text-sm text-[#4E566D]">
                      Your data will be queued for deletion immediately.
                    </p>
                  </div>

                  <div>
                    <p className="font-medium text-[#213130] mb-2">
                      Option 2: Manual Request
                    </p>
                    <p className="mb-3">
                      If you cannot access your account, you may request
                      deletion by email.
                    </p>
                    <div className="p-4 bg-[#FFEEE7] rounded-lg border border-[#ffcab3]">
                      <p className="text-sm text-[#4E566D] mb-2 flex items-center gap-2">
                        <Mail className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                        <strong>Email:</strong>{" "}
                        <a
                          href="mailto:support@chromatics.ai"
                          className="text text-[#fd715e] hover:text-[#F9432B] font-medium underline"
                        >
                          support@chromatics.ai
                        </a>
                      </p>
                      <p className="text-sm text-[#4E566D] mb-2 flex items-center gap-2">
                        <Pin className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                        <strong>Subject:</strong> Data Deletion Request –{" "}
                        {BRAND.name}
                      </p>
                      <p className="text-sm text-[#4E566D] flex items-center gap-2">
                        <FileText className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                        <strong>Include:</strong>
                      </p>
                      <ul className="list-disc mt-1 space-y-1 text-sm text-[#4E566D] ml-6 pl-4">
                        <li>Your registered email address</li>
                        <li>
                          The platform(s) connected (Facebook / Instagram)
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#213130] mb-3">
                  Processing Time
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <ul className="list-disc pl-6 space-y-2 text-[#4E566D] ml-4">
                    <li>Deletion requests are processed within 30 days</li>
                    <li>
                      Some data may be retained temporarily if required by law
                      or platform policies
                    </li>
                  </ul>
                </div>
              </section>

              <section className="border-b border-[#ffcab3] pb-6">
                <h2 className="text-xl font-semibold text-[#213130] mb-3">
                  Meta Platform Compliance
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p className="mb-3">
                    If you connected {BRAND.name} using Meta services:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-[#4E566D] ml-4">
                    <li>
                      This deletion process complies with Meta Platform Policies
                    </li>
                    <li>
                      All data obtained via Meta APIs is deleted upon request
                    </li>
                    <li>No Meta data is retained after account deletion</li>
                  </ul>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-[#213130] mb-3">
                  Contact
                </h2>
                <div className="text-[#4E566D] leading-relaxed">
                  <p className="mb-3">
                    If you have questions about how your data is handled:
                  </p>
                  <div className="p-4 bg-[#FFEEE7] rounded-lg border border-[#ffcab3]">
                    <p className="text-sm text-[#4E566D] mb-2">
                      <strong>Email:</strong>{" "}
                      <a
                        href="mailto:support@chromatics.ai"
                        className="text text-[#fd715e] hover:text-[#F9432B] font-medium underline"
                      >
                        support@chromatics.ai
                      </a>
                    </p>
                    <p className="text-sm text-[#4E566D]">
                      <strong>Privacy Policy:</strong>{" "}
                      <a
                        href="/privacy-policy"
                        className="text text-[#fd715e] hover:text-[#F9432B] font-medium underline"
                      >
                        https://bento.chromatics.ai/privacy-policy
                      </a>
                    </p>
                  </div>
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
