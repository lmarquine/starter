"use client";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { authClient } from "@/features/auth/client";
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";

export function DeleteAccountDialog() {
  const t = useTranslations("account.privacy.delete");
  const [status, setStatus] = useState<"idle" | "pending" | "sent" | "error">("idle");

  async function confirm() {
    setStatus("pending");
    // Better Auth emails a confirmation link; the account is only deleted when it is opened.
    const { error } = await authClient.deleteUser({ callbackURL: "/" });
    setStatus(error ? "error" : "sent");
  }

  if (status === "sent") {
    return (
      <Alert role="status">
        <AlertTitle>{t("sentTitle")}</AlertTitle>
        <AlertDescription>{t("sentBody")}</AlertDescription>
      </Alert>
    );
  }

  return (
    <Dialog>
      <DialogTrigger render={<Button variant="destructive" className="self-start" />}>{t("button")}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("body")}</DialogDescription>
        </DialogHeader>
        {status === "error" ? <p className="text-destructive text-sm">{t("error")}</p> : null}
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>{t("cancel")}</DialogClose>
          <Button variant="destructive" onClick={confirm} disabled={status === "pending"}>
            {t("confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
