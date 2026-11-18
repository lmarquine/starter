import { render } from "@react-email/components";
import { ActionEmail } from "../templates/action-email";

export type AuthEmailInput =
  | { kind: "verify-email" | "reset-password" | "magic-link" | "delete-account"; appName: string; url: string }
  | { kind: "otp"; appName: string; code: string };

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

// shortcut: pt-BR only copy; add next-intl message lookup when emails need per-user locale.
const COPY = {
  "verify-email": {
    subject: "Confirme seu e-mail",
    title: "Confirme seu e-mail",
    intro: "Clique no botão abaixo para confirmar seu endereço de e-mail.",
    action: "Confirmar e-mail",
  },
  "reset-password": {
    subject: "Redefinir sua senha",
    title: "Redefinir senha",
    intro: "Recebemos um pedido para redefinir sua senha. O link expira em 1 hora.",
    action: "Redefinir senha",
  },
  "magic-link": {
    subject: "Seu link de acesso",
    title: "Entrar na sua conta",
    intro: "Use o botão abaixo para entrar. O link expira em 5 minutos.",
    action: "Entrar",
  },
  "delete-account": {
    subject: "Confirme a exclusão da conta",
    title: "Excluir conta",
    intro: "Confirme a exclusão permanente da sua conta e de todos os seus dados.",
    action: "Excluir minha conta",
  },
  otp: {
    subject: "Seu código de verificação",
    title: "Código de verificação",
    intro: "Use o código abaixo. Ele expira em 5 minutos.",
    action: undefined,
  },
} as const;

const OUTRO = "Se você não fez este pedido, ignore este e-mail.";

export async function buildAuthEmail(input: AuthEmailInput): Promise<RenderedEmail> {
  const copy = COPY[input.kind];
  const url = input.kind === "otp" ? undefined : input.url;
  const code = input.kind === "otp" ? input.code : undefined;
  const element = ActionEmail({
    appName: input.appName,
    title: copy.title,
    intro: copy.intro,
    actionLabel: copy.action,
    url,
    code,
    outro: OUTRO,
  });
  const [html, text] = await Promise.all([render(element), render(element, { plainText: true })]);
  return { subject: `${copy.subject} · ${input.appName}`, html, text };
}
