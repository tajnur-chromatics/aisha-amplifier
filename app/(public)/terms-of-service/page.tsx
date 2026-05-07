"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TermsOfServicePage() {
  return (
    <div className="container mx-auto py-8 px-4 md:px-6 lg:px-8">
      <Card className="w-full max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">
            Terms of Service
          </CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none dark:prose-invert">
          <p className="text-muted-foreground text-center mb-6">
            Last updated: May 22, 2025
          </p>

          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing or using the Aisha AI Persona Video Platform (the
            "Service"), you agree to be bound by these Terms of Service
            ("Terms"). If you disagree with any part of the terms, then you may
            not access the Service.
          </p>

          <h2>2. Description of Service</h2>
          <p>
            Our Service allows users to create AI-generated videos using virtual
            personas, manage these personas, create and generate scripts, and
            publish videos to social media.
          </p>

          <h2>3. User Accounts</h2>
          <p>
            When you create an account with us, you must provide information
            that is accurate, complete, and current at all times. Failure to do
            so constitutes a breach of the Terms, which may result in immediate
            termination of your account on our Service. You are responsible for
            safeguarding the password that you use to access the Service and for
            any activities or actions under your password.
          </p>

          <h2>4. User Conduct</h2>
          <p>
            You agree not to use the Service to create content that is unlawful,
            harmful, threatening, abusive, harassing, defamatory, vulgar,
            obscene, libelous, invasive of another's privacy, hateful, or
            racially, ethnically, or otherwise objectionable.
          </p>

          <h2>5. Intellectual Property</h2>
          <p>
            The Service and its original content (excluding Content provided by
            users), features, and functionality are and will remain the
            exclusive property of Aisha AI and its licensors.
          </p>

          <h2>6. Termination</h2>
          <p>
            We may terminate or suspend your account immediately, without prior
            notice or liability, for any reason whatsoever, including without
            limitation if you breach the Terms.
          </p>

          <h2>7. Limitation of Liability</h2>
          <p>
            In no event shall Aisha AI, nor its directors, employees,
            partners, agents, suppliers, or affiliates, be liable for any
            indirect, incidental, special, consequential or punitive damages,
            including without limitation, loss of profits, data, use, goodwill,
            or other intangible losses, resulting from your access to or use of
            or inability to access or use the Service.
          </p>

          <h2>8. Changes to Terms</h2>
          <p>
            We reserve the right, at our sole discretion, to modify or replace
            these Terms at any time. If a revision is material we will try to
            provide at least 30 days' notice prior to any new terms taking
            effect. What constitutes a material change will be determined at our
            sole discretion.
          </p>

          <h2>9. Contact Us</h2>
          <p>
            If you have any questions about these Terms, please contact us
            through the contact form on our website.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
