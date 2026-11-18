export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface EmailSender {
  readonly name: "smtp" | "resend" | "ses";
  send(message: EmailMessage): Promise<void>;
}
