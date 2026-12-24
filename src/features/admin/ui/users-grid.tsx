"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useCallback, useMemo } from "react";
import { DataGrid, type GridAdapter, type GridColumn } from "@/shared/ds/patterns";
import { Badge } from "@/shared/ds/ui";
import type { AdminUserRow } from "../domain/user-query";
import { useGridLabels } from "./use-grid-labels";
import { listUsers } from "./users-actions";

/** Reference list wired to real data: server pagination, search and sorting. */
export function UsersGrid() {
  const t = useTranslations("admin.users");
  const format = useFormatter();
  const labels = useGridLabels();
  const adapter = useCallback<GridAdapter<AdminUserRow>>(
    ({ search, sorting, page, pageSize }) => listUsers({ search, sorting, page, pageSize }),
    [],
  );
  const columns = useMemo<GridColumn<AdminUserRow>[]>(
    () => [
      { id: "name", label: t("name"), value: (u) => u.name, hideable: false },
      { id: "email", label: t("email"), value: (u) => u.email },
      {
        id: "role",
        label: t("role"),
        value: (u) => u.role,
        sortable: false,
        render: (u) => (
          <Badge tone={u.role === "admin" ? "info" : "neutral"}>{t(u.role === "admin" ? "admin" : "user")}</Badge>
        ),
      },
      {
        id: "emailVerified",
        label: t("status"),
        value: (u) => u.emailVerified,
        sortable: false,
        render: (u) => (
          <Badge tone={u.emailVerified ? "success" : "warning"}>{t(u.emailVerified ? "verified" : "pending")}</Badge>
        ),
      },
      {
        id: "createdAt",
        label: t("createdAt"),
        value: (u) => new Date(u.createdAt).toISOString(),
        render: (u) => format.dateTime(new Date(u.createdAt), { dateStyle: "medium" }),
      },
    ],
    [t, format],
  );

  // Saved views and CSV export stay off: they would store or export personal data with no record.
  return (
    <DataGrid
      adapter={adapter}
      columns={columns}
      getId={(u) => u.id}
      getName={(u) => u.name}
      caption={t("title")}
      labels={labels}
      searchPlaceholder={t("search")}
      emptyText={t("empty")}
      initialPageSize={10}
      allowSelection={false}
      allowExport={false}
      allowSavedViews={false}
    />
  );
}
