import { expect } from "@playwright/test";

const MAILPIT = process.env.MAILPIT_URL ?? "http://localhost:8025";

interface MailSummary {
  ID: string;
  Subject: string;
  To: { Address: string }[];
}

/** Polls Mailpit for the newest email to `to` whose subject contains `subject`. */
export async function waitForEmail(to: string, subject: string): Promise<{ html: string; text: string }> {
  let found: MailSummary | undefined;
  await expect
    .poll(
      async () => {
        const res = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`);
        const data = (await res.json()) as { messages: MailSummary[] };
        found = data.messages.find((m) => m.Subject.includes(subject));
        return Boolean(found);
      },
      { timeout: 15_000, message: `email "${subject}" to ${to}` },
    )
    .toBe(true);
  const msg = (await (await fetch(`${MAILPIT}/api/v1/message/${found?.ID}`)).json()) as { HTML: string; Text: string };
  return { html: msg.HTML, text: msg.Text };
}

export function extractLink(text: string): string {
  const match = text.match(/https?:\/\/\S+/);
  if (!match) throw new Error(`no link in email:\n${text}`);
  return match[0].replace(/[)\]>]+$/, "");
}

export function extractCode(text: string): string {
  const match = text.match(/\b\d{6}\b/);
  if (!match) throw new Error(`no 6-digit code in email:\n${text}`);
  return match[0];
}

export const uniqueEmail = (tag: string) =>
  `e2e-${tag}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@test.dev`;
