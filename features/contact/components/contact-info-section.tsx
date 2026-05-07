import React from "react";
import { Mail, Phone, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function ContactInfoSection() {
  return (
    <Card className="shadow-sm bg-[#fff5f1] border border-[#ffcab3] h-full">
      <CardContent className="p-8 h-full">
        <div className="space-y-8">
          <div className="border-b border-[#ffcab3] pb-6">
            <h2 className="text-xl font-semibold text-[#252528] mb-3">
              Contact Information
            </h2>
            <p className="text-[#4E566D] leading-relaxed">
              Reach out through any of the following channels:
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex items-start space-x-3">
              <Mail className="mt-0.5 h-5 w-5 text-[#fd715e]" />
              <div>
                <p className="font-semibold text-[#252528]">Email</p>
                <a
                  href="mailto:support@chromatics.ai"
                  className="text-[#4E566D] hover:text-[#fd715e]"
                >
                  support@chromatics.ai
                </a>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Phone className="mt-0.5 h-5 w-5 text-[#fd715e]" />
              <div>
                <p className="font-semibold text-[#252528]">Phone</p>
                <a
                  href="tel:+19175233571"
                  className="text-[#4E566D] hover:text-[#fd715e]"
                >
                  +1 (917) 523-3571
                </a>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <MapPin className="mt-0.5 h-5 w-5 text-[#fd715e]" />
              <div>
                <p className="font-semibold text-[#252528]">Office</p>
                <p className="text-[#4E566D] leading-relaxed">
                  Chromaticsai LLC
                  <br />
                  8 The Grn
                  <br />
                  Dover - 19901-3618
                  <br />
                  United States (US)
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}