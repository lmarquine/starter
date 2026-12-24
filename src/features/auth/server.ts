import { passkey } from "@better-auth/passkey";
import { stripe } from "@better-auth/stripe";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware, getSessionFromCtx } from "better-auth/api";
import { getSessionCookie } from "better-auth/cookies";
import { nextCookies } from "better-auth/next-js";
import { emailOTP, magicLink, twoFactor } from "better-auth/plugins";
import Stripe from "stripe";
import { db } from "@/db/client";
import * as schema from "@/db/schema";
import { isPrivileged, parseAllowlist } from "@/features/auth/domain/privileged";
import { isSecondFactorChallenge, needsSecondFactorFirst } from "@/features/auth/domain/second-factor";
import { findPrivilegeFields } from "@/features/auth/infra/access-repository";
import { canStartCardSubscription } from "@/features/billing/domain/access";
import { createBillingRepository } from "@/features/billing/infra/billing-repository";
import { sendAuthEmail } from "@/features/email";
import { createConsentRepository } from "@/features/legal/infra/consent-repository";
import { deleteUserFiles } from "@/features/storage";
import { env, features } from "@/shared/config/env";
import { getRedis, redisStorage } from "./infra/redis-storage";

const appName = env.NEXT_PUBLIC_APP_NAME;
const consents = createConsentRepository(db);
const billing = createBillingRepository(db);

const socialProviders = {
  ...(features.google && {
    google: { clientId: env.GOOGLE_CLIENT_ID as string, clientSecret: env.GOOGLE_CLIENT_SECRET as string },
  }),
  ...(features.linkedin && {
    linkedin: { clientId: env.LINKEDIN_CLIENT_ID as string, clientSecret: env.LINKEDIN_CLIENT_SECRET as string },
  }),
};

// Stripe plugin is always registered so the schema and client types stay stable;
// without keys it gets a placeholder client and the billing UI hides Stripe.
const stripePlugin = stripe({
  stripeClient: new Stripe(env.STRIPE_SECRET_KEY ?? "sk_test_disabled"),
  stripeWebhookSecret: env.STRIPE_WEBHOOK_SECRET ?? "whsec_disabled",
  createCustomerOnSignUp: features.stripe,
  subscription: {
    enabled: true,
    requireEmailVerification: true,
    // B2C: a user may only manage their own subscription; card upgrade is blocked while a Pix grant
    // is active, because the plugin would reuse (overwrite) that row as the checkout row.
    authorizeReference: async ({ user, referenceId, action }) => {
      if (referenceId !== user.id) return false;
      if (action !== "upgrade-subscription") return true;
      const now = new Date();
      await billing.expireLapsedPixGrants(user.id, now);
      return canStartCardSubscription(await billing.listSubscriptions(user.id), now);
    },
    plans: env.STRIPE_PRICE_PRO_MONTHLY ? [{ name: "pro", priceId: env.STRIPE_PRICE_PRO_MONTHLY }] : [],
  },
});

export const auth = betterAuth({
  appName,
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  secondaryStorage: redisStorage(getRedis(env.REDIS_URL)),
  rateLimit: { enabled: env.DISABLE_RATE_LIMIT !== "1", storage: "secondary-storage" },
  session: {
    storeSessionInDatabase: true,
    // Set by the databaseHooks below; never accepted from the client.
    additionalFields: { secondFactor: { type: "boolean", required: false, defaultValue: false, input: false } },
  },
  account: { accountLinking: { enabled: true, trustedProviders: ["google", "linkedin"] } },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 10,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendAuthEmail(user.email, { kind: "reset-password", appName, url });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await sendAuthEmail(user.email, { kind: "verify-email", appName, url });
    },
  },
  socialProviders,
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      // A privileged account only touches its second factor from a session that already used one.
      if (needsSecondFactorFirst(ctx.path)) {
        const current = await getSessionFromCtx(ctx);
        const fields = current && (await findPrivilegeFields(db, current.user.id));
        if (
          current?.session.secondFactor !== true &&
          fields &&
          isPrivileged(fields, parseAllowlist(env.ADMIN_EMAILS))
        ) {
          throw new APIError("FORBIDDEN", { code: "SECOND_FACTOR_REQUIRED", message: "Second factor required" });
        }
      }
      // LGPD: explicit acceptance for email sign-up; social sign-up shows the notice on the button.
      if (ctx.path === "/sign-up/email" && ctx.body?.acceptTerms !== true) {
        throw new APIError("BAD_REQUEST", { code: "TERMS_NOT_ACCEPTED", message: "Terms must be accepted" });
      }
    }),
  },
  databaseHooks: {
    user: { create: { after: (user) => consents.recordCurrent(user.id) } },
    session: {
      create: {
        before: async (session, ctx) => {
          const signedIn = Boolean(ctx?.headers && getSessionCookie(ctx.headers));
          return { data: { ...session, secondFactor: isSecondFactorChallenge(ctx?.path, signedIn) } };
        },
      },
    },
  },
  user: {
    additionalFields: { role: { type: "string", required: false, defaultValue: "user", input: false } },
    deleteUser: {
      enabled: true,
      sendDeleteAccountVerification: async ({ user, url }) => {
        await sendAuthEmail(user.email, { kind: "delete-account", appName, url });
      },
      beforeDelete: async (user) => {
        await deleteUserFiles(user.id);
      },
    },
  },
  plugins: [
    twoFactor({
      issuer: appName,
      otpOptions: {
        sendOTP: async ({ user, otp }) => {
          await sendAuthEmail(user.email, { kind: "otp", appName, code: otp });
        },
      },
    }),
    // LGPD: passwordless flows only sign in existing users; new accounts go through sign-up (explicit consent).
    magicLink({
      disableSignUp: true,
      sendMagicLink: async ({ email, url }) => {
        await sendAuthEmail(email, { kind: "magic-link", appName, url });
      },
    }),
    emailOTP({
      disableSignUp: true,
      sendVerificationOTP: async ({ email, otp }) => {
        await sendAuthEmail(email, { kind: "otp", appName, code: otp });
      },
    }),
    passkey({ rpID: env.PASSKEY_RP_ID, rpName: appName, origin: env.BETTER_AUTH_URL }),
    stripePlugin,
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
