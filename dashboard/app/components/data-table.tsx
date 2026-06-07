import type { ReactNode } from 'react';

interface Column {
  key: string;
  label: string;
  align?: 'left' | 'right';
}

interface DataTableProps {
  columns: Column[];
  rows: Array<Record<string, ReactNode>>;
  emptyMessage: string;
}

export default function DataTable(props: DataTableProps) {
  return (
    <div className="overflow-hidden rounded-3xl border border-[var(--border)]">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[var(--border)]">
          <thead className="bg-[rgba(15,23,36,0.92)]">
            <tr>
              {props.columns.map((column) => (
                <th
                  key={column.key}
                  className={`px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)] ${
                    column.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)] bg-[rgba(8,12,18,0.32)]">
            {props.rows.length === 0 ? (
              <tr>
                <td
                  colSpan={props.columns.length}
                  className="px-4 py-6 text-sm text-[var(--text-muted)]"
                >
                  {props.emptyMessage}
                </td>
              </tr>
            ) : (
              props.rows.map((row, index) => (
                <tr key={index} className="align-top">
                  {props.columns.map((column) => (
                    <td
                      key={column.key}
                      className={`px-4 py-4 text-sm text-[var(--text)] ${
                        column.align === 'right' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {row[column.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
