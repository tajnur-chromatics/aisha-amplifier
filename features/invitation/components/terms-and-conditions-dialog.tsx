"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TermsAndConditionsDialogProps {
  children: React.ReactNode;
}

export function TermsAndConditionsDialog({
  children,
}: TermsAndConditionsDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[85vh] p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b">
          <DialogTitle className="text-2xl font-bold">
            Terms & Conditions
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            Last updated: <span className="font-medium">17 December, 2025</span>
          </p>
        </DialogHeader>
        <ScrollArea className="h-[60vh] px-6 py-4">
          <div className="space-y-6 pr-4">
            <section className="border-b border-zinc-200 dark:border-zinc-700 pb-4">
              <h2 className="text-lg font-semibold mb-2">1. Introduction</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                These Terms and Conditions ("Terms") govern your use of Aisha
                and related services (the "Service"). By accessing or using the
                Service, you agree to comply with these Terms. If you do not
                agree, please do not use the Service.
              </p>
            </section>

            <section className="border-b border-zinc-200 dark:border-zinc-700 pb-4">
              <h2 className="text-lg font-semibold mb-2">2. Eligibility</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                The Service is available only to individuals who meet the legal
                age requirements in their jurisdiction (generally 13 years or
                older). By registering, you confirm that you are eligible to use
                the Service.
              </p>
            </section>

            <section className="border-b border-zinc-200 dark:border-zinc-700 pb-4">
              <h2 className="text-lg font-semibold mb-2">
                3. Account Responsibilities
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                You are responsible for providing accurate information when
                creating an account and for maintaining the confidentiality of
                your login credentials. You are responsible for all activity
                under your account. If you suspect unauthorized access, notify
                us immediately at{" "}
                <a
                  className="font-semibold text-primary"
                  href="mailto:support@chromatics.ai"
                >
                  support@chromatics.ai
                </a>
                .
              </p>
            </section>

            <section className="border-b border-zinc-200 dark:border-zinc-700 pb-4">
              <h2 className="text-lg font-semibold mb-2">4. Acceptable Use</h2>
              <div className="text-sm text-muted-foreground leading-relaxed">
                <p className="mb-2">
                  You agree to use the Service lawfully and responsibly.
                  Prohibited activities include, but are not limited to:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Sharing illegal content</li>
                  <li>Interfering with the Service or its infrastructure</li>
                  <li>Transmitting harmful software</li>
                  <li>
                    Using data in ways that violate the Service or platform
                    policies
                  </li>
                </ul>
                <p className="mt-2">
                  Accounts found violating these rules may be suspended or
                  terminated.
                </p>
              </div>
            </section>

            <section className="border-b border-zinc-200 dark:border-zinc-700 pb-4">
              <h2 className="text-lg font-semibold mb-2">
                5. Third-Party Integrations
              </h2>
              <div className="text-sm text-muted-foreground leading-relaxed">
                <p>
                  The Service may connect to third-party platforms, such as
                  social media or analytics tools, to help you manage your
                  content.
                </p>
                <p className="mt-2">
                  By linking your accounts, you authorize Aisha to access and
                  store your posts{" "}
                  <strong>
                    solely to provide content management, drafting, scheduling,
                    and internal reference features within the Service
                  </strong>
                  , in accordance with applicable platform policies.
                </p>
              </div>
            </section>

            <section className="border-b border-zinc-200 dark:border-zinc-700 pb-4">
              <h2 className="text-lg font-semibold mb-2">
                6. Data Usage Limitation
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Aisha accesses and uses third-party platform data only as
                necessary to provide the Service features requested by the user.
                We do not sell, rent, or share platform data with third parties
                except as required to operate the Service or comply with legal
                obligations.
              </p>
            </section>

            <section className="border-b border-zinc-200 dark:border-zinc-700 pb-4">
              <h2 className="text-lg font-semibold mb-2">
                7. Intellectual Property
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                All intellectual property in the Service, including code,
                design, and trademarks, belongs to us or our licensors. You may
                use the Service only as permitted. You retain ownership of
                content you submit, but grant Aisha a license to host and
                display it to provide the Service.
              </p>
            </section>

            <section className="border-b border-zinc-200 dark:border-zinc-700 pb-4">
              <h2 className="text-lg font-semibold mb-2">8. Termination</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                We may suspend or terminate your access for violations of these
                Terms, legal requirements, or operational reasons. Upon
                termination, any licenses granted to you are revoked. Certain
                records may be retained as required by law or legitimate
                business purposes.
              </p>
            </section>

            <section className="border-b border-zinc-200 dark:border-zinc-700 pb-4">
              <h2 className="text-lg font-semibold mb-2">
                9. Disclaimers and Warranties
              </h2>
              <div className="text-sm text-muted-foreground leading-relaxed">
                <p>
                  The Service is provided on an <strong>"as is"</strong> and{" "}
                  <strong>"as available"</strong> basis, to the fullest extent
                  permitted by applicable law. Aisha makes no warranties or
                  representations, express or implied, regarding the
                  reliability, availability, accuracy, or suitability of the
                  Service for any particular purpose.
                </p>
                <p className="mt-2">
                  We do not guarantee that the Service will be uninterrupted,
                  secure, or error-free, or that any defects will be corrected.
                  Your use of the Service is at your own discretion and risk. To
                  the extent permitted by law, Aisha disclaims all warranties,
                  including implied warranties of merchantability, fitness for a
                  particular purpose, and non-infringement.
                </p>
              </div>
            </section>

            <section className="border-b border-zinc-200 dark:border-zinc-700 pb-4">
              <h2 className="text-lg font-semibold mb-2">
                10. Limitation of Liability
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                To the extent permitted by law, we are not liable for indirect,
                consequential, or incidental damages, including lost profits or
                data. Our maximum liability for any claim is limited to amounts
                paid (if any) for the Service in the six months prior to the
                claim.
              </p>
            </section>

            <section className="border-b border-zinc-200 dark:border-zinc-700 pb-4">
              <h2 className="text-lg font-semibold mb-2">
                11. Indemnification
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                You agree to indemnify and hold Aisha harmless from claims,
                losses, or expenses arising from your breach of these Terms or
                misuse of the Service, including legal fees related to
                third-party claims.
              </p>
            </section>

            <section className="border-b border-zinc-200 dark:border-zinc-700 pb-4">
              <h2 className="text-lg font-semibold mb-2">
                12. Governing Law and Dispute Resolution
              </h2>
              <div className="text-sm text-muted-foreground leading-relaxed">
                <p>
                  These Terms are governed by and construed in accordance with
                  the laws of the <strong>United States</strong>, without regard
                  to conflict of law principles. Any disputes, claims, or
                  controversies arising out of or relating to these Terms or the
                  Service shall be resolved exclusively in the courts or through
                  arbitration located in the <strong>United States</strong>,
                  unless otherwise required by applicable law.
                </p>
                <p className="mt-2">
                  You agree to submit to the personal jurisdiction of such
                  courts or arbitration forums for the purpose of resolving any
                  dispute related to the Service.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-lg font-semibold mb-2">
                13. Changes to These Terms
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                We may update these Terms from time to time. Material changes
                will be communicated in advance. Continued use of the Service
                constitutes acceptance of the updated Terms.
              </p>
            </section>

            <div className="mt-6 pt-4 border-t text-center">
              <p className="text-sm text-muted-foreground">
                Questions? Contact us at{" "}
                <a
                  href="mailto:support@chromatics.ai"
                  className="text-primary font-medium hover:underline"
                >
                  support@chromatics.ai
                </a>
              </p>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
