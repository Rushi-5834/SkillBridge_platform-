import React from "react";
import { T } from "../../config/tokens.js";

export default function Table({ columns, rows, renderCell }) {
  return (
    <div className="overflow-x-auto -mx-1">
      <table className="w-full text-sm border-collapse min-w-[560px]">
        <thead>
          <tr style={{ borderBottom: `1px solid ${T.border}` }}>
            {columns.map((c) => (
              <th
                key={c.key}
                className="text-left font-medium px-3 py-2.5"
                style={{ color: T.muted, fontSize: 12, textTransform: "uppercase", letterSpacing: 0.4 }}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id || i} style={{ borderBottom: `1px solid ${T.border}` }} className="hover:bg-slate-50">
              {columns.map((c) => (
                <td key={c.key} className="px-3 py-3 align-middle" style={{ color: T.dark }}>
                  {renderCell ? renderCell(row, c.key) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
