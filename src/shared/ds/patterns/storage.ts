"use client";
import { type Dispatch, type SetStateAction, useEffect, useState } from "react";
/** Browser-only preferences. Use a namespace per user/tenant; never store credentials. */
export function useLocalPreference<T>(
  key: string,
  initial: T,
  validate: (value: unknown) => value is T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(initial);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(key) ?? "null");
      setValue(validate(raw) ? raw : initial);
    } catch {
      setValue(initial);
    }
    setLoadedKey(key);
  }, [key]);
  useEffect(() => {
    if (loadedKey === key)
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {}
  }, [key, value, loadedKey]);
  return [value, setValue];
}
