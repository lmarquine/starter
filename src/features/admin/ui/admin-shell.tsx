"use client";

import {
  CircleAlert,
  ExternalLink,
  LayoutDashboard,
  ListChecks,
  Monitor,
  Moon,
  Settings,
  SquarePen,
  Sun,
  Users,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { AppShell, type NavigationMode, useLocalPreference } from "@/shared/ds/patterns";
import { Button, ThemeRoot } from "@/shared/ds/ui";

const THEMES = ["system", "light", "dark"] as const;
type Theme = (typeof THEMES)[number];
const MODES: readonly NavigationMode[] = ["expanded", "compact", "horizontal", "hybrid"];

const isTheme = (v: unknown): v is Theme => THEMES.includes(v as Theme);
const isMode = (v: unknown): v is NavigationMode => MODES.includes(v as NavigationMode);

/** Add a screen here and it shows up in the menu; the active item follows the URL. */
const MENU = [
  {
    title: "management",
    items: [
      { id: "overview", href: "/admin", icon: LayoutDashboard },
      { id: "users", href: "/admin/users", icon: Users },
    ],
  },
  {
    title: "examples",
    items: [
      { id: "detail", href: "/admin/examples/detail", icon: ListChecks },
      { id: "form", href: "/admin/examples/form", icon: SquarePen },
      { id: "settings", href: "/admin/examples/settings", icon: Settings },
      { id: "states", href: "/admin/examples/states", icon: CircleAlert },
    ],
  },
] as const;

interface AdminShellProps {
  appName: string;
  user: { id: string; name: string; email: string };
  children: ReactNode;
}

export function AdminShell({ appName, user, children }: AdminShellProps) {
  const t = useTranslations("admin");
  const pathname = usePathname();
  const [theme, setTheme] = useLocalPreference<Theme>(`admin:${user.id}:theme`, "system", isTheme);
  const [mode, setMode] = useLocalPreference<NavigationMode>(`admin:${user.id}:nav`, "expanded", isMode);
  const active = MENU.flatMap((g) => [...g.items]).find((i) => i.href === pathname)?.id ?? "overview";
  const ThemeIcon = { system: Monitor, light: Sun, dark: Moon }[theme];

  return (
    <ThemeRoot mode={theme}>
      <AppShell
        name={appName}
        subtitle={t("shell.subtitle")}
        breadcrumb={t("shell.breadcrumb")}
        theme={theme}
        mode={mode}
        onModeChange={setMode}
        activeId={active}
        labels={{
          skip: t("shell.skip"),
          menu: t("shell.menu"),
          openMenu: t("shell.openMenu"),
          closeMenu: t("shell.closeMenu"),
          toggleSidebar: t("shell.toggleSidebar"),
          mainNav: t("shell.mainNav"),
          horizontalNav: t("shell.horizontalNav"),
        }}
        groups={MENU.map((group) => ({
          title: t(`menu.${group.title}`),
          items: group.items.map(({ id, href, icon: Icon }) => ({
            id,
            href,
            label: t(`menu.${id}`),
            icon: <Icon size={18} />,
          })),
        }))}
        sidebarFooter={
          <>
            <Link href="/" className="nav-item">
              <ExternalLink size={18} />
              <span>{t("shell.backToSite")}</span>
            </Link>
            <div className="profile">
              <span>
                <strong>{user.name}</strong>
                <small>{user.email}</small>
              </span>
            </div>
          </>
        }
        topActions={
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("shell.theme", { theme: t(`theme.${theme}`) })}
            onClick={() => setTheme(THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length] ?? "system")}
          >
            <ThemeIcon size={18} />
          </Button>
        }
      >
        {children}
      </AppShell>
    </ThemeRoot>
  );
}
