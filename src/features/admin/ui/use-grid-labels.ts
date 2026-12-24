"use client";

import { useTranslations } from "next-intl";
import { useMemo } from "react";
import type { GridLabels } from "@/shared/ds/patterns";

/** DataGrid texts in the current locale. */
export function useGridLabels(): Partial<GridLabels> {
  const t = useTranslations("admin.grid");
  return useMemo(
    () => ({
      search: t("search"),
      actions: t("actions"),
      openRecord: t("openRecord"),
      openRow: (name: string) => t("openRow", { name }),
      filters: t("filters"),
      columns: t("columns"),
      cardsView: t("cardsView"),
      tableView: t("tableView"),
      advancedFilters: t("advancedFilters"),
      noFilters: t("noFilters"),
      manageColumns: t("manageColumns"),
      loadError: t("loadError"),
      loadErrorDescription: t("loadErrorDescription"),
      retry: t("retry"),
      loading: t("loading"),
      emptyDescription: t("emptyDescription"),
      clearFilters: t("clearFilters"),
      scrollRegion: (caption: string) => t("scrollRegion", { caption }),
      summary: (total: number) => t("summary", { total }),
      perPage: t("perPage"),
      rowsPerPage: t("rowsPerPage"),
      previousPage: t("previousPage"),
      nextPage: t("nextPage"),
    }),
    [t],
  );
}
