import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { LocalLoader } from "@/components/ui/Loader";

export type TableViewerColumn<T> = {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
};

export type TableViewerProps<T> = {
  columns: TableViewerColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string | number;
  actionLabel: string;
  onAction: (row: T) => void;
  actionDisabled?: (row: T) => boolean;
  loading?: boolean;
  emptyMessage?: string;
  pagination?: {
    page: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    disabled?: boolean;
  };
};

export function TableViewer<T>({
  columns,
  rows,
  getRowKey,
  actionLabel,
  onAction,
  actionDisabled,
  loading = false,
  emptyMessage = "No records to display.",
  pagination,
}: TableViewerProps<T>) {
  const colSpan = columns.length + 1;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left">
          <thead className="bg-slate-50">
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" className={`px-5 py-3 text-[11px] font-extrabold uppercase tracking-wide text-slate-500 ${column.className ?? ""}`}>
                  {column.header}
                </th>
              ))}
              <th scope="col" className="px-5 py-3 text-right text-[11px] font-extrabold uppercase tracking-wide text-slate-500">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={colSpan} className="px-5 py-5"><LocalLoader className="min-h-28" /></td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={colSpan} className="px-5 py-12 text-center text-sm text-slate-500">{emptyMessage}</td></tr>
            ) : rows.map((row) => (
              <tr key={getRowKey(row)} className="transition-colors hover:bg-slate-50/70">
                {columns.map((column) => (
                  <td key={column.key} className={`px-5 py-4 text-sm text-slate-700 ${column.className ?? ""}`}>
                    {column.render(row)}
                  </td>
                ))}
                <td className="px-5 py-4 text-right">
                  <button type="button" disabled={actionDisabled?.(row)} onClick={() => onAction(row)} className="cursor-pointer rounded-lg bg-[#001332] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#14294a] disabled:cursor-wait disabled:opacity-50">
                    {actionLabel}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pagination && <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3"><button type="button" disabled={pagination.page <= 0 || pagination.disabled} onClick={() => pagination.onPageChange(pagination.page - 1)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-600 disabled:opacity-40"><ChevronLeft size={14} />Previous</button><span className="text-[11px] font-semibold text-slate-500">Page {pagination.totalPages ? pagination.page + 1 : 0} of {pagination.totalPages}</span><button type="button" disabled={pagination.page + 1 >= pagination.totalPages || pagination.disabled} onClick={() => pagination.onPageChange(pagination.page + 1)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-600 disabled:opacity-40">Next<ChevronRight size={14} /></button></div>}
    </div>
  );
}
