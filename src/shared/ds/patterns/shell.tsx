"use client";
import { ChevronRight, Layers3, Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
export type NavigationMode = "expanded" | "compact" | "horizontal" | "hybrid";
export type ShellGroup = {
  title: string;
  items: { id: string; href: string; label: string; icon?: ReactNode; badge?: ReactNode; disabled?: boolean }[];
};
export type ShellLabels = {
  skip: string;
  menu: string;
  openMenu: string;
  closeMenu: string;
  toggleSidebar: string;
  mainNav: string;
  horizontalNav: string;
};
export type AppShellProps = {
  name: string;
  subtitle?: string;
  logo?: ReactNode;
  brand?: string;
  theme?: string;
  density?: string;
  style?: CSSProperties;
  mode: NavigationMode;
  onModeChange: (mode: NavigationMode) => void;
  groups: ShellGroup[];
  activeId: string;
  labels: ShellLabels;
  workspace?: ReactNode;
  sidebarFooter?: ReactNode;
  topActions?: ReactNode;
  breadcrumb?: string;
  children: ReactNode;
  footer?: ReactNode;
};
export function AppShell({
  name,
  subtitle,
  logo,
  brand,
  theme,
  density,
  style,
  mode,
  onModeChange,
  groups,
  activeId,
  labels,
  workspace,
  sidebarFooter,
  topActions,
  breadcrumb,
  children,
  footer,
}: AppShellProps) {
  const [mobile, setMobile] = useState(false);
  const menuButton = useRef<HTMLButtonElement | null>(null);
  const sidebar = useRef<HTMLElement | null>(null);
  const main = useRef<HTMLElement | null>(null);
  const title = groups.flatMap((g) => g.items).find((i) => i.id === activeId)?.label ?? activeId;
  const previousId = useRef(activeId);
  const close = () => {
    setMobile(false);
    requestAnimationFrame(() => menuButton.current?.focus());
  };
  useEffect(() => {
    if (previousId.current !== activeId) {
      previousId.current = activeId;
      setMobile(false);
      requestAnimationFrame(() => {
        const h = main.current?.querySelector<HTMLElement>("h1");
        (h ?? main.current)?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: "instant" });
      });
    }
  }, [activeId]);
  useEffect(() => {
    if (!mobile) return;
    const query = window.matchMedia("(max-width:760px)");
    const onResize = () => {
      if (!query.matches) setMobile(false);
    };
    query.addEventListener("change", onResize);
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusables = () =>
      Array.from(
        sidebar.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),[tabindex="0"]',
        ) ?? [],
      ).filter((el) => el.getClientRects().length > 0);
    focusables()[0]?.focus();
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "Tab") {
        const list = focusables();
        const first = list[0],
          last = list.at(-1);
        if (!first) return;
        if (e.shiftKey && (document.activeElement === first || !sidebar.current?.contains(document.activeElement))) {
          e.preventDefault();
          last?.focus();
        } else if (
          !e.shiftKey &&
          (document.activeElement === last || !sidebar.current?.contains(document.activeElement))
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
      query.removeEventListener("change", onResize);
      document.body.style.overflow = oldOverflow;
    };
  }, [mobile]);
  const navigate = (id: string) => {
    if (mobile) {
      setMobile(false);
      if (id === activeId) requestAnimationFrame(() => main.current?.querySelector<HTMLElement>("h1")?.focus());
    }
  };
  const item = (i: ShellGroup["items"][number], horizontal = false) => (
    <Link
      key={i.id}
      href={i.href}
      title={i.label}
      className={horizontal ? (i.id === activeId ? "active" : "") : "nav-item " + (i.id === activeId ? "active" : "")}
      aria-current={i.id === activeId ? "page" : undefined}
      onClick={() => navigate(i.id)}
    >
      {!horizontal && i.icon}
      <span>{i.label}</span>
      {!horizontal && i.badge}
    </Link>
  );
  return (
    <div
      className="shell w2v-app-shell"
      data-brand={brand}
      data-theme={theme}
      data-density={density}
      data-nav={mode}
      style={style}
    >
      <a
        className="w2v-skip"
        href="#w2v-main"
        inert={mobile}
        onClick={(e) => {
          e.preventDefault();
          main.current?.focus();
        }}
      >
        {labels.skip}
      </a>
      {mobile && <div className="mobile-overlay" onClick={close} aria-hidden="true" />}
      <aside
        id="w2v-sidebar"
        ref={sidebar}
        role={mobile ? "dialog" : undefined}
        aria-modal={mobile ? true : undefined}
        aria-label={mobile ? labels.menu : undefined}
        onClickCapture={(e) => {
          if (mobile && (e.target as HTMLElement).closest(".workspace,.sidebar-bottom button")) setMobile(false);
        }}
        className={"sidebar " + (mobile ? "mobile-open" : "")}
      >
        <div className="brand">
          <div className="brandmark">{logo ?? <Layers3 size={23} />}</div>
          <div className="brandtext">
            <strong>{name}</strong>
            <small>{subtitle}</small>
          </div>
          {mobile && (
            <button className="w2v-mobile-close" aria-label={labels.closeMenu} onClick={close}>
              <X size={20} />
            </button>
          )}
          <button
            className="collapse"
            aria-label={labels.toggleSidebar}
            onClick={() => onModeChange(mode === "compact" ? "expanded" : "compact")}
          >
            {mode === "compact" ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>
        {workspace}
        <nav aria-label={labels.mainNav}>
          {groups.map((g) => (
            <div className="nav-group" key={g.title}>
              <div className="nav-label">{g.title}</div>
              {g.items.map((i) => item(i))}
            </div>
          ))}
        </nav>
        {sidebarFooter && <div className="sidebar-bottom">{sidebarFooter}</div>}
      </aside>
      <main ref={main} className="main" id="w2v-main" tabIndex={-1} inert={mobile}>
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              ref={menuButton}
              className="w2v-btn btn btn-ghost btn-icon mobile-toggle"
              aria-label={labels.openMenu}
              aria-expanded={mobile}
              aria-controls="w2v-sidebar"
              onClick={() => setMobile(true)}
            >
              <Menu size={21} />
            </button>
            <span>{breadcrumb}</span>
            <ChevronRight size={14} />
            <strong>{title}</strong>
          </div>
          <div className="topactions">{topActions}</div>
        </header>
        {(mode === "horizontal" || mode === "hybrid") && (
          <nav className="horizontal-nav" aria-label={labels.horizontalNav}>
            {groups.flatMap((g) => g.items).map((i) => item(i, true))}
          </nav>
        )}
        <div className="content">
          {children}
          {footer && <footer className="footer">{footer}</footer>}
        </div>
      </main>
    </div>
  );
}
