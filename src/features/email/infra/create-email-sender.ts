import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import nodemailer from "nodemailer";
import { Resend } from "resend";
import type { EmailSender } from "../application/email-sender";

export interface EmailConfig {
  EMAIL_PROVIDER: "smtp" | "resend" | "ses";
  EMAIL_FROM: string;
  SMTP_URL?: string;
  RESEND_API_KEY?: string;
  AWS_SES_REGION?: string;
  AWS_SES_ACCESS_KEY_ID?: string;
  AWS_SES_SECRET_ACCESS_KEY?: string;
}

function required(value: string | undefined, name: string): string {
  if (!value) throw new Error(`Email provider misconfigured: ${name} is required`);
  return value;
}

export function createEmailSender(config: EmailConfig): EmailSender {
  const from = config.EMAIL_FROM;

  switch (config.EMAIL_PROVIDER) {
    case "smtp": {
      const transport = nodemailer.createTransport(required(config.SMTP_URL, "SMTP_URL"));
      return {
        name: "smtp",
        async send(m) {
          await transport.sendMail({ from, ...m });
        },
      };
    }
    case "resend": {
      const resend = new Resend(required(config.RESEND_API_KEY, "RESEND_API_KEY"));
      return {
        name: "resend",
        async send(m) {
          const { error } = await resend.emails.send({ from, ...m });
          if (error) throw new Error(`Resend failed: ${error.message}`);
        },
      };
    }
    case "ses": {
      const ses = new SESv2Client({
        region: required(config.AWS_SES_REGION, "AWS_SES_REGION"),
        credentials: {
          accessKeyId: required(config.AWS_SES_ACCESS_KEY_ID, "AWS_SES_ACCESS_KEY_ID"),
          secretAccessKey: required(config.AWS_SES_SECRET_ACCESS_KEY, "AWS_SES_SECRET_ACCESS_KEY"),
        },
      });
      return {
        name: "ses",
        async send(m) {
          await ses.send(
            new SendEmailCommand({
              FromEmailAddress: from,
              Destination: { ToAddresses: [m.to] },
              Content: {
                Simple: {
                  Subject: { Data: m.subject },
                  Body: { Html: { Data: m.html }, Text: { Data: m.text } },
                },
              },
            }),
          );
        },
      };
    }
  }
}
