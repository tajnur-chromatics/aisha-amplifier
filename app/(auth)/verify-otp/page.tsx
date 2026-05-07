import { Suspense } from "react";
import { VerifyOtpForm } from "@/features/auth/verify-otp/components/verify-otp-form";

export default function VerifyOtpPage() {
  return (
    <div className="flex h-[calc(100dvh-64px)] flex-col items-center justify-center">
      <Suspense fallback={<div>Loading...</div>}>
        <VerifyOtpForm />
      </Suspense>
    </div>
  );
}
