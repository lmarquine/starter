"use client";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/shared/ui/input-otp";

const SLOTS = [0, 1, 2, 3, 4, 5];

/** 6-digit one-time code; submits as a regular form field named `name`. */
export function CodeInput({ name, label }: { name: string; label: string }) {
  return (
    <InputOTP
      name={name}
      maxLength={6}
      pattern="^\d+$"
      inputMode="numeric"
      autoComplete="one-time-code"
      aria-label={label}
      required
    >
      <InputOTPGroup>
        {SLOTS.map((i) => (
          <InputOTPSlot key={i} index={i} />
        ))}
      </InputOTPGroup>
    </InputOTP>
  );
}
