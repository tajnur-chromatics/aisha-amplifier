import { BRAND } from "@/constants/brand";
import { Card, CardContent } from "@/components/ui/card";
import React from "react";

export const metadata = {
  title: `FAQ - ${BRAND.name}`,
  description: `Find answers to frequently asked questions about ${BRAND.name}.`,
};

export default function FAQPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-900 dark:to-zinc-800">
      <div className="max-w-4xl mx-auto py-12 px-6">
        <header className="mb-10">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-100 mb-3">
            Frequently Asked Questions
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Last updated: <span className="font-medium">30 September, 2025</span>
          </p>
        </header>

        <Card className="shadow-sm dark:bg-zinc-800 dark:border-zinc-700">
          <CardContent className="p-8">
            <div className="space-y-8">
              <section className="border-b border-zinc-200 dark:border-zinc-700 pb-6">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-3">
                  What is this application?
                </h2>
                <div className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  <p>
                    This web application is a secure, browser-based service
                    designed to help users accomplish specific tasks such as
                    managing content, collaborating with others, or accessing
                    personalized information. The exact functionality depends on
                    the product offering and features you enable in your
                    account.
                  </p>
                </div>
              </section>

              <section className="border-b border-zinc-200 dark:border-zinc-700 pb-6">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-3">
                  Do I need a Facebook account to use the Service?
                </h2>
                <div className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  <p>
                    No. You can create an account using an email address and
                    password. We provide the option to sign in with Facebook for
                    convenience and to enable certain integrations; when you
                    connect a Facebook account you control the permissions and
                    can revoke them at any time.
                  </p>
                </div>
              </section>

              <section className="border-b border-zinc-200 dark:border-zinc-700 pb-6">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-3">
                  What data do you collect from my Facebook account?
                </h2>
                <div className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  <p>
                    If you choose to sign in with Facebook, we request the
                    minimum set of information required to create and manage
                    your account. This typically includes an application-scoped
                    user identifier, your name, and your email address. We only
                    access additional Facebook data if you grant specific
                    permissions and we explain why that data is needed.
                  </p>
                </div>
              </section>

              <section className="border-b border-zinc-200 dark:border-zinc-700 pb-6">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-3">
                  Why do you request permissions like location or camera access?
                </h2>
                <div className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  <p>
                    Some features require access to device capabilities. For
                    example, location access may be used to provide localized
                    suggestions and the camera may be used to upload photos. We
                    will always ask for your permission before accessing such
                    features, and you can revoke those permissions in your
                    device or browser settings.
                  </p>
                </div>
              </section>

              <section className="border-b border-zinc-200 dark:border-zinc-700 pb-6">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-3">
                  Can I delete my account and data?
                </h2>
                <div className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  <p>
                    Yes. You may remove the App from your Facebook account or
                    request account deletion by contacting us. Upon
                    verification, we will remove your personal data from our
                    systems in accordance with our deletion procedures and any
                    applicable platform requirements.
                  </p>
                </div>
              </section>

              <section className="border-b border-zinc-200 dark:border-zinc-700 pb-6">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-3">
                  How do you protect my data?
                </h2>
                <div className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  <p>
                    We use standard security measures such as HTTPS for data in
                    transit, encryption for stored data where appropriate, and
                    strict access controls. We also conduct regular security
                    reviews and monitor for suspicious activity. Although we
                    take security seriously, no system can be guaranteed
                    completely secure.
                  </p>
                </div>
              </section>

              <section className="border-b border-zinc-200 dark:border-zinc-700 pb-6">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-3">
                  How can I get help or report an issue?
                </h2>
                <div className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  <p>
                    For support, please contact our team with details of the
                    issue, including screenshots or reproduction steps where
                    possible. We will respond according to our support
                    commitments and work to resolve the issue promptly.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-3">
                  Where can I find the full legal policies?
                </h2>
                <div className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  <p>
                    You can always access the complete Terms & Conditions and
                    Privacy Policy from the links in the app footer or the
                    settings area of your account.
                  </p>
                </div>
              </section>
            </div>
          </CardContent>
        </Card>

        <footer className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-3 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
            <svg
              className="w-5 h-5 text-zinc-600 dark:text-zinc-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-sm text-zinc-700 dark:text-zinc-300">
              Still have questions?{" "}
              <a
                href="mailto:kafi@chromatics.ai"
                className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium underline"
              >
                Contact Support
              </a>
            </span>
          </div>
        </footer>
      </div>
    </main>
  );
}
