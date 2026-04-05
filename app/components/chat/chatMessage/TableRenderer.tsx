'use client';

interface TableRendererProps {
  tableData: unknown;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function TableRenderer({ tableData, size = 'md', className = '' }: TableRendererProps) {
  let headers: string[] = [];
  let rows: string[][] = [];

  try {
    const data = typeof tableData === 'string' ? JSON.parse(tableData) : tableData as Record<string, unknown>;
    if (Array.isArray(data) && data.length > 0) {
      headers = Object.keys(data[0] as object);
      rows = (data as Record<string, unknown>[]).map(row => headers.map(h => String(row[h] ?? '')));
    } else if (data && typeof data === 'object' && 'headers' in data && 'rows' in data) {
      headers = (data as { headers: string[]; rows: string[][] }).headers;
      rows = (data as { headers: string[]; rows: string[][] }).rows;
    }
  } catch { return null; }

  if (!headers.length) return null;

  const sizeClass = { sm: 'ai-table-sm', md: '', lg: 'ai-table-lg' }[size];

  return (
    <div className={`mt-3 overflow-x-auto rounded-lg border border-gray-200 ${className}`}>
      <table className={`ai-table ${sizeClass}`}>
        <thead>
          <tr className="bg-orange-500 text-white">
            {headers.map((h, i) => (
              <th key={i} className="px-3 py-2 text-left text-xs font-semibold whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri} className={ri % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              {row.map((cell, ci) => (
                <td key={ci} className="px-3 py-2 text-xs text-gray-700 border-b border-gray-100">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
