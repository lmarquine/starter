"use client";
import { useTranslations } from "next-intl";
import { type ChangeEvent, useRef, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/features/auth/client";
import { AVATAR_CONTENT_TYPES } from "@/features/storage/domain/avatar";
import { useRouter } from "@/i18n/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { requestAvatarUpload } from "./avatar-upload-action";

export function AvatarUpload({ name, image }: { name: string; image: string | null }) {
  const t = useTranslations("account.avatar");
  const router = useRouter();
  const [preview, setPreview] = useState<string | null>(image);
  const [pending, setPending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function upload(file: File): Promise<string | null> {
    const res = await requestAvatarUpload({ contentType: file.type, size: file.size });
    if (!res.ok) return t(`errors.${res.error}`);
    const put = await fetch(res.uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
    if (!put.ok) return t("errors.upload");
    const { error } = await authClient.updateUser({ image: res.image });
    if (error) return t("errors.upload");
    setPreview(res.image);
    return null;
  }

  async function onChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const previous = preview;
    setPreview(URL.createObjectURL(file));
    setPending(true);
    const error = await upload(file).catch(() => t("errors.upload"));
    setPending(false);
    if (error) {
      setPreview(previous);
      return void toast.error(error);
    }
    toast.success(t("saved"));
    router.refresh();
  }

  return (
    <div className="flex items-center gap-4">
      <Avatar className="size-16">
        {preview ? <AvatarImage src={preview} alt={t("alt")} /> : null}
        <AvatarFallback>{name.slice(0, 1).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="flex flex-col gap-1">
        <Button variant="outline" size="sm" disabled={pending} onClick={() => inputRef.current?.click()}>
          {t("change")}
        </Button>
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          tabIndex={-1}
          accept={AVATAR_CONTENT_TYPES.join(",")}
          onChange={onChange}
          aria-label={t("change")}
        />
        <p className="text-muted-foreground text-xs">{t("hint")}</p>
      </div>
    </div>
  );
}
