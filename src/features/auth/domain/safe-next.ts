const FALLBACK = "/account";

// Browsers drop tabs/newlines in URLs ("/\t/evil.com" becomes "//evil.com"), so reject whitespace and control chars.
const UNSAFE_CHARS = /[\s\p{Cc}]/u;

/** Only same-origin relative paths are allowed as post-login redirects (prevents open redirect). */
export function safeNext(value: string | null | undefined): string {
  if (!value || UNSAFE_CHARS.test(value) || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\"))
    return FALLBACK;
  return value;
}
