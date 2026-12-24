"use client";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  useReactTable,
  type VisibilityState,
} from "@tanstack/react-table";
import {
  ArrowUpDown,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  Filter,
  LayoutGrid,
  List,
  MoreHorizontal,
  RotateCcw,
  Search,
} from "lucide-react";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Alert, Button, DialogContent, DialogRoot, EmptyState } from "../ui";
import { OperationalState } from "./operational-state";
import { useLocalPreference } from "./storage";

export type GridLabels = {
  search: string;
  selectPage: string;
  selectRow: (name: string) => string;
  actions: string;
  openRow: (name: string) => string;
  openRecord: string;
  filterBy: (label: string) => string;
  all: string;
  min: string;
  max: string;
  filters: string;
  columns: string;
  cardsView: string;
  tableView: string;
  exportCsv: string;
  savedView: string;
  defaultView: string;
  saveView: string;
  removeView: string;
  clear: string;
  advancedFilters: string;
  noFilters: string;
  manageColumns: string;
  selected: (count: number) => string;
  clearSelection: string;
  done: string;
  loadError: string;
  loadErrorDescription: string;
  retry: string;
  loading: string;
  emptyDescription: string;
  clearFilters: string;
  scrollRegion: (caption: string) => string;
  summary: (total: number, selected: number) => string;
  perPage: string;
  rowsPerPage: string;
  previousPage: string;
  nextPage: string;
  saveViewDescription: string;
  viewName: string;
  save: string;
  bulkTitle: string;
  bulkDescription: string;
  bulkCount: (label: string, count: number) => string;
  cancel: string;
  confirm: string;
  bulkError: string;
  close: string;
};
export const defaultGridLabels: GridLabels = {
  search: "Buscar registros",
  selectPage: "Selecionar página",
  selectRow: (n) => "Selecionar " + n,
  actions: "Ações",
  openRow: (n) => "Abrir " + n,
  openRecord: "Abrir registro",
  filterBy: (l) => "Filtrar " + l.toLowerCase(),
  all: "Todos",
  min: "Mínimo",
  max: "Máximo",
  filters: "Filtros",
  columns: "Colunas",
  cardsView: "Visualização em cards",
  tableView: "Visualização em tabela",
  exportCsv: "Exportar",
  savedView: "Visualização salva",
  defaultView: "Visualização padrão",
  saveView: "Salvar visualização",
  removeView: "Remover visualização",
  clear: "Limpar",
  advancedFilters: "Filtros avançados",
  noFilters: "Sem filtros configurados.",
  manageColumns: "Gerenciar colunas",
  selected: (c) => c + " selecionados",
  clearSelection: "Limpar seleção",
  done: "Operação concluída",
  loadError: "Não foi possível carregar os registros",
  loadErrorDescription: "Tente novamente.",
  retry: "Tentar novamente",
  loading: "Carregando registros…",
  emptyDescription: "Altere a busca ou os filtros.",
  clearFilters: "Limpar filtros",
  scrollRegion: (c) => "Tabela rolável: " + c,
  summary: (t, s) => t + " registros · " + s + " selecionados",
  perPage: "Por página",
  rowsPerPage: "Registros por página",
  previousPage: "Página anterior",
  nextPage: "Próxima página",
  saveViewDescription: "Armazene busca, filtros, colunas, ordenação e layout neste navegador.",
  viewName: "Nome da visualização",
  save: "Salvar",
  bulkTitle: "Confirmar ação em massa",
  bulkDescription: "A operação afetará somente os registros selecionados.",
  bulkCount: (l, c) => l + " · " + c + " registro(s)",
  cancel: "Cancelar",
  confirm: "Confirmar ação",
  bulkError: "Falha na operação.",
  close: "Fechar",
};
export type GridScalar = string | number | boolean | null | undefined;
export type GridColumn<T> = {
  id: string;
  label: string;
  value: (row: T) => GridScalar;
  render?: (row: T) => ReactNode;
  sortable?: boolean;
  hideable?: boolean;
  searchable?: boolean;
  exportable?: boolean;
  filter?:
    | { type: "select"; options: string[]; label?: string; primary?: boolean }
    | { type: "number"; label?: string };
};
export type GridFilter = { value?: string; min?: string; max?: string };
export type GridRequest = {
  search: string;
  filters: Record<string, GridFilter>;
  sorting: SortingState;
  page: number;
  pageSize: number;
};
export type GridResponse<T> = { items: T[]; total: number };
export type GridAdapter<T> = (query: GridRequest, signal: AbortSignal) => Promise<GridResponse<T>>;
export type GridBulkAction<T> = {
  id: string;
  label: string;
  description?: string;
  run: (rows: T[]) => void | Promise<void>;
};
export type GridView = {
  id: string;
  name: string;
  search: string;
  filters: Record<string, GridFilter>;
  sorting: SortingState;
  visibility: VisibilityState;
  pageSize: number;
  layout: "table" | "cards";
};
export type DataGridProps<T> = {
  columns: GridColumn<T>[];
  rows?: T[];
  adapter?: GridAdapter<T>;
  getId: (row: T) => string;
  getName?: (row: T) => string;
  onOpen?: (row: T) => void;
  bulkActions?: GridBulkAction<T>[];
  storageKey?: string;
  compact?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  exportName?: string;
  caption?: string;
  initialPageSize?: number;
  allowSelection?: boolean;
  allowExport?: boolean;
  allowSavedViews?: boolean;
  onRequest?: (query: GridRequest) => void;
  labels?: Partial<GridLabels>;
};
const text = (x: GridScalar) => (x == null ? "" : String(x));
const norm = (x: string) =>
  x
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function filterRows<T>(
  rows: T[],
  columns: GridColumn<T>[],
  search: string,
  filters: Record<string, GridFilter>,
) {
  const q = norm(search.trim());
  return rows.filter(
    (row) =>
      (!q || columns.some((c) => c.searchable !== false && norm(text(c.value(row))).includes(q))) &&
      Object.entries(filters).every(([id, f]) => {
        const c = columns.find((x) => x.id === id);
        if (!c) return true;
        const value = c.value(row);
        if (f.value && text(value) !== f.value) return false;
        if (f.min !== undefined && f.min !== "" && Number(value) < Number(f.min)) return false;
        if (f.max !== undefined && f.max !== "" && Number(value) > Number(f.max)) return false;
        return true;
      }),
  );
}
export function escapeCsv(value: GridScalar) {
  if (value == null) return '""';
  const raw = String(value);
  const safe = typeof value === "string" && /^[\s\u0000-\u001f]*[=+\-@\t\r]/.test(raw) ? "'" + raw : raw;
  return '"' + safe.replace(/"/g, '""') + '"';
}
export function csvFor<T>(rows: T[], columns: GridColumn<T>[]) {
  const cols = columns.filter((c) => c.exportable !== false);
  return (
    "\uFEFF" +
    [
      cols.map((c) => escapeCsv(c.label)).join(";"),
      ...rows.map((row) => cols.map((c) => escapeCsv(c.value(row))).join(";")),
    ].join("\r\n")
  );
}
function downloadCsv(csv: string, name: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name.endsWith(".csv") ? name : name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const validViews = (v: unknown): v is GridView[] =>
  Array.isArray(v) &&
  v.every(
    (x) =>
      x &&
      typeof x.id === "string" &&
      typeof x.name === "string" &&
      typeof x.search === "string" &&
      x.filters &&
      typeof x.filters === "object" &&
      Object.values(x.filters).every((f) => f && typeof f === "object") &&
      Array.isArray(x.sorting) &&
      x.sorting.every((s: any) => s && typeof s.id === "string" && typeof s.desc === "boolean") &&
      x.visibility &&
      typeof x.visibility === "object" &&
      Number.isInteger(x.pageSize) &&
      x.pageSize > 0 &&
      x.pageSize <= 100 &&
      ["table", "cards"].includes(x.layout),
  );
function TriCheck({
  checked,
  mixed = false,
  label,
  onChange,
}: {
  checked: boolean;
  mixed?: boolean;
  label: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = mixed;
  }, [mixed]);
  return <input ref={ref} type="checkbox" checked={checked} aria-label={label} onChange={onChange} />;
}
export function DataGrid<T>({
  columns,
  rows = [],
  adapter,
  getId,
  getName = getId,
  onOpen,
  bulkActions = [],
  storageKey = "w2v-grid-default",
  compact = false,
  searchPlaceholder = "Buscar registros...",
  emptyText = "Nenhum registro encontrado.",
  exportName = "registros.csv",
  caption = "Registros",
  initialPageSize = compact ? 4 : 6,
  allowSelection = true,
  allowExport = true,
  allowSavedViews = true,
  onRequest,
  labels,
}: DataGridProps<T>) {
  const L = { ...defaultGridLabels, ...labels };
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<string, GridFilter>>({});
  const [sorting, setSorting] = useState<SortingState>([]);
  const [visibility, setVisibility] = useState<VisibilityState>({});
  const [selected, setSelected] = useState<RowSelectionState>({});
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: initialPageSize });
  const [layout, setLayout] = useState<"table" | "cards">("table");
  const [views, setViews] = useLocalPreference<GridView[]>(storageKey + ":views", [], validViews);
  const [viewName, setViewName] = useState("");
  const [activeView, setActiveView] = useState("");
  const [showView, setShowView] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showColumns, setShowColumns] = useState(false);
  const [remote, setRemote] = useState<GridResponse<T>>({ items: [], total: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [confirm, setConfirm] = useState<{ action: GridBulkAction<T>; rows: T[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [bulkError, setBulkError] = useState("");
  const request = useMemo<GridRequest>(
    () => ({ search, filters, sorting, page: pagination.pageIndex + 1, pageSize: pagination.pageSize }),
    [search, filters, sorting, pagination],
  );
  useEffect(() => {
    onRequest?.(request);
    if (!adapter) return;
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const timer = setTimeout(() => {
      adapter(request, controller.signal)
        .then((result) => {
          if (!controller.signal.aborted) {
            setRemote(result);
            setLoading(false);
            const max = Math.max(0, Math.ceil(result.total / request.pageSize) - 1);
            if (pagination.pageIndex > max) setPagination((p) => ({ ...p, pageIndex: max }));
          }
        })
        .catch((e) => {
          if (!controller.signal.aborted) {
            setError(e instanceof Error ? e.name : "Error");
            setLoading(false);
          }
        });
    }, 120);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [request, adapter, retry]);
  const data = useMemo(
    () => (adapter ? remote.items : filterRows(rows, columns, search, filters)),
    [adapter, remote, rows, columns, search, filters],
  );
  const defs = useMemo<ColumnDef<T, any>[]>(
    () => [
      ...(allowSelection
        ? [
            {
              id: "__select",
              enableSorting: false,
              enableHiding: false,
              header: ({ table }: any) => (
                <TriCheck
                  checked={table.getIsAllPageRowsSelected()}
                  mixed={table.getIsSomePageRowsSelected()}
                  label={L.selectPage}
                  onChange={table.getToggleAllPageRowsSelectedHandler()}
                />
              ),
              cell: ({ row }: any) => (
                <TriCheck
                  checked={row.getIsSelected()}
                  label={L.selectRow(getName(row.original))}
                  onChange={row.getToggleSelectedHandler()}
                />
              ),
            },
          ]
        : []),
      ...columns.map((c) => ({
        id: c.id,
        header: c.label,
        accessorFn: c.value,
        enableSorting: c.sortable !== false,
        enableHiding: c.hideable !== false,
        cell: ({ row }: any) => (c.render ? c.render(row.original) : text(c.value(row.original))),
      })),
      ...(onOpen
        ? [
            {
              id: "__action",
              header: () => <span className="w2v-sr-only">{L.actions}</span>,
              enableSorting: false,
              enableHiding: false,
              cell: ({ row }: any) => (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={L.openRow(getName(row.original))}
                  onClick={() => onOpen(row.original)}
                >
                  <MoreHorizontal size={18} />
                </Button>
              ),
            },
          ]
        : []),
    ],
    [columns, getName, onOpen, allowSelection, L],
  );
  const table = useReactTable({
    data,
    columns: defs,
    getRowId: getId,
    state: { sorting, columnVisibility: visibility, rowSelection: selected, pagination },
    onSortingChange: (updater) => {
      setSorting(updater);
      setPagination((p) => ({ ...p, pageIndex: 0 }));
      if (adapter) setSelected({});
    },
    onColumnVisibilityChange: setVisibility,
    onRowSelectionChange: setSelected,
    onPaginationChange: (updater) => {
      setPagination(updater);
      if (adapter) setSelected({});
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualSorting: !!adapter,
    manualPagination: !!adapter,
    rowCount: adapter ? remote.total : undefined,
    autoResetPageIndex: false,
  });
  const resetPage = () => {
    setPagination((p) => ({ ...p, pageIndex: 0 }));
    setSelected({});
    setActiveView("");
  };
  useEffect(() => {
    if (!adapter) {
      const max = Math.max(0, Math.ceil(data.length / pagination.pageSize) - 1);
      if (pagination.pageIndex > max) setPagination((p) => ({ ...p, pageIndex: max }));
    }
  }, [data.length, pagination.pageSize, pagination.pageIndex, adapter]);
  const searchChange = (v: string) => {
    setSearch(v);
    resetPage();
  };
  const updateFilter = (id: string, patch: GridFilter) => {
    setFilters((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));
    resetPage();
  };
  const reset = () => {
    setSearch("");
    setFilters({});
    setSorting([]);
    setVisibility({});
    setLayout("table");
    setPagination({ pageIndex: 0, pageSize: initialPageSize });
    setSelected({});
    setActiveView("");
  };
  const saveView = () => {
    const name = viewName.trim();
    if (!name) return;
    const existing = views.find((v) => v.name === name);
    const id = existing?.id ?? "view-" + Date.now();
    setViews((prev) => [
      ...prev.filter((v) => v.id !== id),
      { id, name, search, filters, sorting, visibility, pageSize: pagination.pageSize, layout },
    ]);
    setActiveView(id);
    setShowView(false);
    setViewName("");
  };
  const applyView = (id: string) => {
    if (!id) {
      reset();
      return;
    }
    const v = views.find((v) => v.id === id);
    if (!v) return;
    setSearch(v.search);
    setFilters(v.filters);
    setSorting(v.sorting);
    setVisibility(v.visibility);
    setLayout(v.layout);
    setPagination({ pageIndex: 0, pageSize: v.pageSize });
    setSelected({});
    setActiveView(id);
  };
  const selection = table.getSelectedRowModel().rows.map((r) => r.original);
  const pageRows = table.getRowModel().rows;
  const total = adapter ? remote.total : data.length;
  const visibleColumns = columns.filter((c) => visibility[c.id] !== false);
  const renderFilter = (c: GridColumn<T>) => {
    const f = c.filter!;
    return f.type === "select" ? (
      <label key={c.id} className="w2v-grid-filter">
        <span>{f.label ?? c.label}</span>
        <select
          aria-label={L.filterBy(f.label ?? c.label)}
          value={filters[c.id]?.value || "Todos"}
          onChange={(e) => updateFilter(c.id, { value: e.target.value === "Todos" ? "" : e.target.value })}
        >
          <option value="Todos">{L.all}</option>
          {f.options.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
    ) : (
      <div key={c.id} className="w2v-grid-range">
        <span>{f.label ?? c.label}</span>
        <div>
          <label>
            {L.min}
            <input
              type="number"
              aria-label={c.label + " " + L.min}
              value={filters[c.id]?.min ?? ""}
              onChange={(e) => updateFilter(c.id, { min: e.target.value })}
            />
          </label>
          <label>
            {L.max}
            <input
              type="number"
              aria-label={c.label + " " + L.max}
              value={filters[c.id]?.max ?? ""}
              onChange={(e) => updateFilter(c.id, { max: e.target.value })}
            />
          </label>
        </div>
      </div>
    );
  };
  return (
    <section className="w2v-data-grid" aria-label={caption} aria-busy={loading}>
      <div className="table-toolbar w2v-grid-toolbar">
        <label className="search-input w2v-grid-search">
          <Search size={16} />
          <input
            aria-label={L.search}
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => searchChange(e.target.value)}
          />
        </label>
        {columns.filter((c) => c.filter?.type === "select" && c.filter.primary).map(renderFilter)}
        {!compact && (
          <>
            <Button variant="outline" size="sm" aria-expanded={showFilters} onClick={() => setShowFilters((x) => !x)}>
              <Filter size={15} /> {L.filters}
            </Button>
            <Button variant="outline" size="sm" aria-expanded={showColumns} onClick={() => setShowColumns((x) => !x)}>
              <Columns3 size={15} /> {L.columns}
            </Button>
            <Button
              variant="outline"
              size="sm"
              aria-label={layout === "table" ? L.cardsView : L.tableView}
              onClick={() => setLayout((x) => (x === "table" ? "cards" : "table"))}
            >
              {layout === "table" ? <LayoutGrid size={15} /> : <List size={15} />}
            </Button>
          </>
        )}
        {allowExport && (
          <Button
            variant="outline"
            size="sm"
            disabled={!data.length}
            onClick={() =>
              downloadCsv(
                csvFor(
                  selection.length ? selection : adapter ? data : table.getSortedRowModel().rows.map((r) => r.original),
                  columns,
                ),
                exportName,
              )
            }
          >
            <Download size={15} /> {L.exportCsv}
          </Button>
        )}
      </div>
      {!compact && allowSavedViews && (
        <div className="w2v-grid-viewbar">
          <Bookmark size={15} />
          <select aria-label={L.savedView} value={activeView} onChange={(e) => applyView(e.target.value)}>
            <option value="">{L.defaultView}</option>
            {views.map((v) => (
              <option value={v.id} key={v.id}>
                {v.name}
              </option>
            ))}
          </select>
          <Button variant="ghost" size="sm" onClick={() => setShowView(true)}>
            {L.saveView}
          </Button>
          {activeView && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setViews((v) => v.filter((x) => x.id !== activeView));
                setActiveView("");
              }}
            >
              {L.removeView}
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={reset}>
            <RotateCcw size={14} /> {L.clear}
          </Button>
        </div>
      )}
      {showFilters && (
        <div className="w2v-grid-config" aria-label={L.advancedFilters}>
          {columns.filter((c) => c.filter && !(c.filter.type === "select" && c.filter.primary)).map(renderFilter)}
          {!columns.some((c) => c.filter) && <span>{L.noFilters}</span>}
        </div>
      )}
      {showColumns && (
        <div className="w2v-grid-config" aria-label={L.manageColumns}>
          {columns.map((c) => (
            <label key={c.id}>
              <input
                type="checkbox"
                checked={visibility[c.id] !== false}
                disabled={c.hideable === false || (visibleColumns.length === 1 && visibility[c.id] !== false)}
                onChange={(e) => setVisibility((v) => ({ ...v, [c.id]: e.target.checked }))}
              />
              {c.label}
            </label>
          ))}
        </div>
      )}
      {selection.length > 0 && (
        <div className="w2v-grid-bulk">
          <strong>{L.selected(selection.length)}</strong>
          {bulkActions.map((action) => (
            <Button
              key={action.id}
              variant="outline"
              size="sm"
              onClick={() => {
                setBulkError("");
                setConfirm({ action, rows: selection });
              }}
            >
              {action.label}
            </Button>
          ))}
          <Button size="sm" variant="ghost" onClick={() => setSelected({})}>
            {L.clearSelection}
          </Button>
        </div>
      )}
      {message && (
        <div className="w2v-grid-notice">
          <Alert tone="success" title={message} />
        </div>
      )}
      {error ? (
        <OperationalState
          status="error"
          title={L.loadError}
          description={L.loadErrorDescription}
          actionLabel={L.retry}
          onAction={() => setRetry((x) => x + 1)}
        />
      ) : loading ? (
        <OperationalState status="loading" title={L.loading} />
      ) : pageRows.length === 0 ? (
        <EmptyState
          title={emptyText}
          description={L.emptyDescription}
          action={
            <Button variant="outline" onClick={reset}>
              {L.clearFilters}
            </Button>
          }
        />
      ) : layout === "table" ? (
        <div className="table-scroll w2v-grid-scroll" role="region" aria-label={L.scrollRegion(caption)} tabIndex={0}>
          <table aria-label={caption}>
            <thead>
              {table.getHeaderGroups().map((g) => (
                <tr key={g.id}>
                  {g.headers.map((h) => (
                    <th
                      key={h.id}
                      scope="col"
                      aria-sort={
                        h.column.getIsSorted() === "asc"
                          ? "ascending"
                          : h.column.getIsSorted() === "desc"
                            ? "descending"
                            : h.column.getCanSort()
                              ? "none"
                              : undefined
                      }
                    >
                      {h.column.getCanSort() ? (
                        <button className="sort" onClick={h.column.getToggleSortingHandler()}>
                          {flexRender(h.column.columnDef.header, h.getContext())}
                          <ArrowUpDown size={12} />
                          {h.column.getIsSorted() === "asc" ? " ↑" : h.column.getIsSorted() === "desc" ? " ↓" : ""}
                        </button>
                      ) : (
                        flexRender(h.column.columnDef.header, h.getContext())
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {pageRows.map((r) => (
                <tr key={r.id}>
                  {r.getVisibleCells().map((c) => (
                    <td key={c.id}>{flexRender(c.column.columnDef.cell, c.getContext())}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="w2v-grid-cards">
          {pageRows.map((r) => (
            <article key={r.id} className="w2v-grid-record">
              {allowSelection && (
                <TriCheck
                  checked={r.getIsSelected()}
                  label={L.selectRow(getName(r.original))}
                  onChange={r.getToggleSelectedHandler()}
                />
              )}
              <strong>{getName(r.original)}</strong>
              {visibleColumns.map((c) => (
                <div className="w2v-grid-record-line" key={c.id}>
                  <span>{c.label}</span>
                  <span>{c.render ? c.render(r.original) : text(c.value(r.original))}</span>
                </div>
              ))}
              {onOpen && (
                <Button variant="outline" size="sm" onClick={() => onOpen(r.original)}>
                  {L.openRecord}
                </Button>
              )}
            </article>
          ))}
        </div>
      )}
      <div className="table-footer w2v-grid-footer">
        <span role="status" aria-atomic="true">
          {L.summary(total, selection.length)}
        </span>
        <div>
          {!compact && (
            <label>
              {L.perPage}{" "}
              <select
                aria-label={L.rowsPerPage}
                value={pagination.pageSize}
                onChange={(e) => {
                  setPagination({ pageIndex: 0, pageSize: Number(e.target.value) });
                  if (adapter) setSelected({});
                }}
              >
                {Array.from(new Set([initialPageSize, 10, 25, 50]))
                  .sort((a, b) => a - b)
                  .map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
              </select>
            </label>
          )}
          <Button
            size="icon"
            variant="outline"
            aria-label={L.previousPage}
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            <ChevronLeft size={16} />
          </Button>
          <span>
            {pagination.pageIndex + 1} / {Math.max(1, table.getPageCount())}
          </span>
          <Button
            size="icon"
            variant="outline"
            aria-label={L.nextPage}
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>
      <DialogRoot open={showView} onOpenChange={setShowView}>
        <DialogContent title={L.saveView} description={L.saveViewDescription} closeLabel={L.close}>
          <form
            className="w2v-pattern-form"
            onSubmit={(e) => {
              e.preventDefault();
              saveView();
            }}
          >
            <label>
              {L.viewName}
              <input required maxLength={60} value={viewName} onChange={(e) => setViewName(e.target.value)} />
            </label>
            <Button type="submit">{L.save}</Button>
          </form>
        </DialogContent>
      </DialogRoot>
      <DialogRoot
        open={!!confirm}
        onOpenChange={(open) => {
          if (!open && !busy) setConfirm(null);
        }}
      >
        {confirm && (
          <DialogContent
            title={L.bulkTitle}
            description={confirm.action.description ?? L.bulkDescription}
            closeLabel={L.close}
          >
            <div className="w2v-pattern-form">
              <p>{L.bulkCount(confirm.action.label, confirm.rows.length)}</p>
              {bulkError && <Alert tone="danger" title={bulkError} />}
              <div className="w2v-pattern-actions">
                <Button variant="outline" disabled={busy} onClick={() => setConfirm(null)}>
                  {L.cancel}
                </Button>
                <Button
                  loading={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await confirm.action.run(confirm.rows);
                      setSelected({});
                      setMessage(L.done);
                      setConfirm(null);
                      if (adapter) setRetry((x) => x + 1);
                    } catch (e) {
                      setBulkError(L.bulkError);
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {L.confirm}
                </Button>
              </div>
            </div>
          </DialogContent>
        )}
      </DialogRoot>
    </section>
  );
}
