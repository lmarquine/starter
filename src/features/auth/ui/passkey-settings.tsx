"use client";
import { useFormatter, useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { authClient } from "../client";
import { FormError } from "./form-error";
import { useAuthSubmit } from "./use-auth-submit";

export function PasskeySettings() {
  const t = useTranslations("auth.security.passkeys");
  const format = useFormatter();
  const { data: passkeys, isPending } = authClient.useListPasskeys();
  const { pending, error, run } = useAuthSubmit();
  const [editing, setEditing] = useState<string | null>(null);

  async function add() {
    if (await run(() => authClient.passkey.addPasskey())) {
      toast.success(t("added"));
    }
  }

  async function rename(e: FormEvent<HTMLFormElement>, id: string) {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name")).trim();
    if (name && (await run(() => authClient.passkey.updatePasskey({ id, name })))) setEditing(null);
  }

  async function remove(id: string) {
    if (!window.confirm(t("confirmDelete"))) return;
    if (await run(() => authClient.passkey.deletePasskey({ id }))) toast.success(t("deleted"));
  }

  return (
    <div className="flex flex-col gap-3">
      {!isPending && !passkeys?.length && <p className="text-muted-foreground text-sm">{t("empty")}</p>}
      <ul className="flex flex-col divide-y">
        {passkeys?.map((pk) => (
          <li key={pk.id} className="flex items-center justify-between gap-2 py-2">
            {editing === pk.id ? (
              <form onSubmit={(e) => rename(e, pk.id)} className="flex flex-1 gap-2">
                <Input name="name" defaultValue={pk.name ?? ""} aria-label={t("nameLabel")} required autoFocus />
                <Button type="submit" size="sm" disabled={pending}>
                  {t("save")}
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(null)}>
                  {t("cancel")}
                </Button>
              </form>
            ) : (
              <>
                <div className="text-sm">
                  <p className="font-medium">{pk.name || t("unnamed")}</p>
                  <p className="text-muted-foreground text-xs">{format.dateTime(new Date(pk.createdAt))}</p>
                </div>
                <div className="flex gap-1">
                  <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(pk.id)}>
                    {t("rename")}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => remove(pk.id)}
                    disabled={pending}
                  >
                    {t("delete")}
                  </Button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
      <FormError error={error} />
      <Button type="button" variant="outline" onClick={add} disabled={pending} className="self-start">
        {t("add")}
      </Button>
    </div>
  );
}
