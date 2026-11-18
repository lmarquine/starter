import { z } from "zod";

/** Mirrors `emailAndPassword.minPasswordLength` in server.ts. */
export const PASSWORD_MIN_LENGTH = 10;

export const passwordSchema = z.string().min(PASSWORD_MIN_LENGTH);

export const signUpSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
  password: passwordSchema,
  acceptTerms: z.literal(true),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
