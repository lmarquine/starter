import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
}: {
  title: string;
  description?: string;
  eyebrow?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="pagehead w2v-pagehead">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1 tabIndex={-1}>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}
export function ListPage({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="w2v-list-page">
      <PageHeader title={title} description={description} actions={actions} />
      <div className="w2v-pattern-panel">{children}</div>
    </section>
  );
}
export function DetailPage({
  title,
  description,
  actions,
  summary,
  children,
  aside,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  summary?: ReactNode;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="w2v-detail-page">
      <PageHeader title={title} description={description} actions={actions} />
      {summary && <div className="w2v-detail-summary">{summary}</div>}
      <div className={"w2v-detail-grid " + (!aside ? "single" : "")}>
        <div className="w2v-pattern-panel w2v-pattern-pad">{children}</div>
        {aside && <aside className="w2v-pattern-panel w2v-pattern-pad">{aside}</aside>}
      </div>
    </section>
  );
}
