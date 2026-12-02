import React from 'react';
import { Table } from 'lucide-react';
import { PyDataFrameVal, PyNdArrayVal } from '../../engine/pyValues';

interface DataTableViewerProps {
  title?: string;
  dataframe?: PyDataFrameVal;
  ndarray?: PyNdArrayVal;
  highlightRow?: number;
  highlightCol?: string;
}

export const DataTableViewer: React.FC<DataTableViewerProps> = ({
  title,
  dataframe,
  ndarray,
  highlightRow,
  highlightCol,
}) => {
  if (dataframe) {
    return (
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden text-xs">
        <div className="flex items-center justify-between px-3 py-1.5 bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
            <Table className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>{title || 'DataFrame Preview'}</span>
          </span>
          <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
            {dataframe.rows.length} rows × {dataframe.columns.length} cols
          </span>
        </div>
        <div className="overflow-x-auto max-h-56">
          <table className="w-full border-collapse font-mono-tabular text-xs">
            <thead>
              <tr className="bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)]">
                <th className="px-2.5 py-1.5 text-left text-[var(--text-muted)]">#</th>
                {dataframe.columns.map((col) => (
                  <th
                    key={col}
                    className={`px-2.5 py-1.5 text-left font-bold ${
                      highlightCol === col
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)]'
                        : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dataframe.rows.slice(0, 20).map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className={`border-b border-[var(--border-subtle)] last:border-b-0 ${
                    highlightRow === rIdx ? 'bg-[var(--semantic-success-soft)]' : ''
                  }`}
                >
                  <td className="px-2.5 py-1 text-[var(--text-muted)]">{rIdx}</td>
                  {dataframe.columns.map((col) => (
                    <td
                      key={col}
                      className={`px-2.5 py-1 ${
                        highlightCol === col ? 'bg-[var(--accent-soft)]/50 font-semibold' : ''
                      }`}
                    >
                      {row[col] === null || row[col] === undefined ? 'NaN' : String(row[col])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (ndarray) {
    const is2D = ndarray.shape.length === 2;
    const cols = is2D ? ndarray.shape[1] : ndarray.data.length;
    const rows = is2D ? ndarray.shape[0] : 1;
    return (
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden text-xs">
        <div className="flex items-center justify-between px-3 py-1.5 bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)]">
          <span className="font-semibold text-[var(--text-primary)]">{title || 'NumPy Array Grid'}</span>
          <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
            shape: ({ndarray.shape.join(', ')}) · {ndarray.dtype}
          </span>
        </div>
        <div className="p-2.5 overflow-x-auto">
          <div
            className="grid gap-1 font-mono-tabular"
            style={{ gridTemplateColumns: `repeat(${Math.max(1, Math.min(cols, 12))}, minmax(42px, 1fr))` }}
          >
            {Array.from({ length: Math.min(rows * cols, 48) }).map((_, i) => (
              <div
                key={i}
                className="px-2 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-center font-semibold"
              >
                {ndarray.data[i]}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return null;
};
