"use client";
import { useEffect, useState } from "react";
import { type AuthErrorKey, authErrorKey } from "../domain/auth-error";

type Result<T> = { data: T | null; error: { code?: string; status?: number } | null };

/** Pending + translated-error state around a better-auth client call. Returns data, or null on error. */
export function useAuthSubmit() {
  // Starts pending so submit buttons stay disabled until hydration: a pre-hydration click would
  // fall back to a native GET submit and leak the password/code into the URL.
  const [pending, setPending] = useState(true);
  useEffect(() => setPending(false), []);
  const [error, setError] = useState<AuthErrorKey | "termsRequired" | null>(null);

  async function run<T>(action: () => Promise<Result<T>>): Promise<T | null> {
    setPending(true);
    setError(null);
    try {
      const res = await action();
      if (res.error) setError(authErrorKey(res.error));
      return res.error ? null : res.data;
    } catch {
      setError("generic");
      return null;
    } finally {
      setPending(false);
    }
  }

  return { pending, error, setError, run };
}
