import { SignInForm } from "@/features/auth/ui/sign-in-form";
import { features } from "@/shared/config/env";

export default function SignInPage() {
  return <SignInForm google={features.google} linkedin={features.linkedin} />;
}
