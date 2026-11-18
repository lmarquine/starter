import { env } from "@/shared/config/env";
import { type AuthEmailInput, buildAuthEmail } from "./application/auth-emails";
import { createEmailSender } from "./infra/create-email-sender";

const sender = createEmailSender(env);

export async function sendAuthEmail(to: string, input: AuthEmailInput): Promise<void> {
  const email = await buildAuthEmail(input);
  await sender.send({ to, ...email });
}
