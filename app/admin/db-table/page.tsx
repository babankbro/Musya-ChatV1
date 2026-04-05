'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { IoArrowBackOutline } from 'react-icons/io5';
import { fetchWithAuth } from '../../utils/auth';

export default function DbTablePage() {
  const [tables, setTables] = useState<string[]>([]);
  const [selectedTable, setSelectedTable] = useState('');
  const [tableData, setTableData] = useState<{ rows: unknown[]; columns: unknown[]; total: number } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchWithAuth('/api/admin/db-table').then(r => r.json()).then(d => setTables(d.tables || []));
  }, []);

  const loadTable = async (name: string) => {
    setSelectedTable(name); setLoading(true);
    try {
      const res = await fetchWithAuth(`/api/admin/db-table?table=${name}&pageSize=20`);
      const data = await res.json();
      setTableData(data);
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/admin" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"><IoArrowBackOutline size={20} /></Link>
          <h1 className="text-xl font-bold text-gray-800">จัดการฐานข้อมูล</h1>
        </div>
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-3">
            <p className="text-xs font-medium text-gray-500 mb-2">ตารางทั้งหมด ({tables.length})</p>
            <div className="space-y-1">
              {tables.map(t => (
                <button key={t} onClick={() => loadTable(t)} className={`w-full text-left text-sm px-2 py-1.5 rounded-lg transition-colors ${selectedTable === t ? 'bg-orange-100 text-orange-700 font-medium' : 'text-gray-700 hover:bg-gray-50'}`}>{t}</button>
              ))}
            </div>
          </div>
          <div className="col-span-3 bg-white rounded-xl shadow-sm border border-gray-100 p-4 overflow-x-auto">
            {loading ? <p className="text-gray-400 text-sm">กำลังโหลด...</p> :
              tableData ? (
                <>
                  <p className="text-xs text-gray-500 mb-2">ทั้งหมด {tableData.total} แถว</p>
                  <table className="w-full text-xs">
                    <thead className="bg-orange-50 text-orange-700">
                      <tr>{(tableData.columns as Array<{ column_name: string }>).map(c => <th key={c.column_name} className="px-3 py-2 text-left whitespace-nowrap">{c.column_name}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(tableData.rows as Record<string, unknown>[]).map((row, i) => (
                        <tr key={i} className="hover:bg-gray-50">
                          {(tableData.columns as Array<{ column_name: string }>).map(c => <td key={c.column_name} className="px-3 py-2 text-gray-700 max-w-xs truncate">{String(row[c.column_name] ?? '')}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              ) : <p className="text-gray-400 text-sm">เลือกตารางเพื่อดูข้อมูล</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
