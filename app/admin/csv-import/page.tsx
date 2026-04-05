'use client';

import { useState } from 'react';
import Link from 'next/link';
import { IoArrowBackOutline, IoCloudUploadOutline } from 'react-icons/io5';
import { fetchWithAuth } from '../../utils/auth';

export default function CsvImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [tableName, setTableName] = useState('');
  const [mode, setMode] = useState<'append' | 'replace'>('append');
  const [result, setResult] = useState<{ inserted?: number; skipped?: number; errors?: string[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async () => {
    if (!file || !tableName.trim()) return;
    setLoading(true); setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('tableName', tableName);
      formData.append('mode', mode);
      const res = await fetchWithAuth('/api/admin/csv-import', { method: 'POST', headers: {}, body: formData });
      const data = await res.json();
      if (!res.ok) { setError(data.message || 'เกิดข้อผิดพลาด'); return; }
      setResult(data);
    } catch { setError('เกิดข้อผิดพลาด'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/admin" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"><IoArrowBackOutline size={20} /></Link>
          <h1 className="text-xl font-bold text-gray-800">นำเข้าข้อมูล CSV</h1>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">ไฟล์ CSV</label>
            <input type="file" accept=".csv,.txt" onChange={e => setFile(e.target.files?.[0] || null)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">ชื่อตาราง</label>
            <input value={tableName} onChange={e => setTableName(e.target.value)} placeholder="เช่น accident_2024" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">โหมดการนำเข้า</label>
            <select value={mode} onChange={e => setMode(e.target.value as 'append' | 'replace')} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
              <option value="append">เพิ่มต่อท้าย (append)</option>
              <option value="replace">แทนที่ทั้งหมด (replace)</option>
            </select>
          </div>
          <button onClick={handleUpload} disabled={loading || !file || !tableName.trim()} className="w-full bg-orange-500 text-white py-2.5 rounded-xl hover:bg-orange-600 disabled:opacity-40 flex items-center justify-center gap-2">
            <IoCloudUploadOutline size={18} />{loading ? 'กำลังนำเข้า...' : 'นำเข้าข้อมูล'}
          </button>
        </div>
        {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg mt-4">{error}</div>}
        {result && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mt-4">
            <p className="text-green-700 text-sm font-medium">นำเข้าสำเร็จ!</p>
            <p className="text-green-600 text-sm mt-1">เพิ่ม: {result.inserted} แถว | ข้าม: {result.skipped} แถว</p>
            {result.errors && result.errors.length > 0 && <details className="mt-2"><summary className="text-xs text-red-500 cursor-pointer">ข้อผิดพลาด ({result.errors.length})</summary><pre className="text-xs text-red-600 mt-1">{result.errors.join('\n')}</pre></details>}
          </div>
        )}
      </div>
    </div>
  );
}
