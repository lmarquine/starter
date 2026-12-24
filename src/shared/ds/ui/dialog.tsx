"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { usePortalContainer } from "./theme";
export const DialogRoot = Dialog.Root;
export const DialogTrigger = Dialog.Trigger;
export const DialogClose = Dialog.Close;
type Props = {
  title: string;
  description: string;
  children: React.ReactNode;
  closeLabel?: string;
  side?: "center" | "right" | "bottom";
  className?: string;
};
export function DialogContent({
  title,
  description,
  children,
  closeLabel = "Fechar",
  side = "center",
  className,
}: Props) {
  const container = usePortalContainer();
  return (
    <Dialog.Portal container={container ?? undefined}>
      <Dialog.Overlay className="w2v-overlay overlay" />
      <Dialog.Content
        className={["w2v-dialog", side === "center" ? "dialog" : "w2v-sheet w2v-sheet-" + side, className]
          .filter(Boolean)
          .join(" ")}
      >
        <Dialog.Title className="w2v-dialog-title dialog-title">{title}</Dialog.Title>
        <Dialog.Description className="w2v-muted muted">{description}</Dialog.Description>
        <Dialog.Close className="w2v-dialog-close dialog-close" aria-label={closeLabel}>
          <X size={19} />
        </Dialog.Close>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
export const SheetRoot = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;
export function SheetContent(props: Omit<Props, "side"> & { side?: "right" | "bottom" }) {
  return <DialogContent {...props} side={props.side ?? "right"} />;
}
export const DrawerRoot = SheetRoot;
export const DrawerTrigger = SheetTrigger;
export const DrawerClose = SheetClose;
export function DrawerContent(props: Omit<Props, "side">) {
  return <DialogContent {...props} side="bottom" />;
}
