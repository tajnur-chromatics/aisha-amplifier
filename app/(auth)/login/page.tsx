import { Suspense } from "react";
import LoginPage from "@/features/auth/login/components/login-form";

export default function Login() {
  return (
    <Suspense>
      <LoginPage />
    </Suspense>
  );
}
