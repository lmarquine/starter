"use client";
import { passkeyClient } from "@better-auth/passkey/client";
import { stripeClient } from "@better-auth/stripe/client";
import { emailOTPClient, magicLinkClient, twoFactorClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { twoFactorPath } from "./domain/locale-path";

export const authClient = createAuthClient({
  plugins: [
    twoFactorClient({
      onTwoFactorRedirect() {
        window.location.href = twoFactorPath(window.location.pathname, window.location.search);
      },
    }),
    magicLinkClient(),
    emailOTPClient(),
    passkeyClient(),
    stripeClient({ subscription: true }),
  ],
});
