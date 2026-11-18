import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ConsentChoice = "all" | "essential";

interface CookieConsentState {
  choice: ConsentChoice | null;
  decide: (choice: ConsentChoice) => void;
}

export const useCookieConsent = create<CookieConsentState>()(
  persist((set) => ({ choice: null, decide: (choice) => set({ choice }) }), { name: "cookie-consent-v1" }),
);
