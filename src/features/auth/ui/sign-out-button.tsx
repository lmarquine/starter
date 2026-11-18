"use client";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { authClient } from "../client";

export function SignOutButton({ label }: { label: string }) {
  const router = useRouter();
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={async () => {
        await authClient.signOut();
        router.push("/");
        router.refresh();
      }}
    >
      {label}
    </Button>
  );
}
