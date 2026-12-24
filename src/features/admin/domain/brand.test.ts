import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrast, mix } from "./contrast";

const brand = readFileSync("src/features/admin/brand.css", "utf8");
const theme = readFileSync("src/shared/ds/styles/theme.css", "utf8");

const hex = (css: string, name: string) => {
  const value = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1];
  if (!value) throw new Error(`--${name} must be a 6-digit hex colour`);
  return value;
};
/** Reads a `color-mix(primary N%, base)` token and resolves it for the current brand. */
const derived = (name: string) => {
  const found = theme.match(new RegExp(`--${name}: color-mix\\(in srgb, var\\(--w2v-primary\\) (\\d+)%, (#\\w{6})\\)`));
  if (!found) throw new Error(`--${name} is not derived from the brand colour`);
  return mix(hex(brand, "w2v-primary"), found[2] ?? "", Number(found[1]) / 100);
};

const DARK_SURFACE = "#19212e";

describe("admin brand contrast (WCAG AA, 4.5:1)", () => {
  const primary = hex(brand, "w2v-primary");
  it.each([
    ["button text on primary", hex(brand, "w2v-primary-foreground"), primary],
    ["light: brand text on surface", primary, "#ffffff"],
    ["light: brand text on accent", primary, derived("w2v-brand-accent")],
    ["dark: brand text on surface", derived("w2v-primary-text-dark"), DARK_SURFACE],
    ["dark: brand text on accent", derived("w2v-primary-text-dark"), derived("w2v-accent-dark")],
  ])("%s", (_, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });
});
