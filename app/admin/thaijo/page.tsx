'use client';

import { useState } from 'react';
import Link from 'next/link';
import { IoArrowBackOutline, IoSearchOutline } from 'react-icons/io5';

export default function ThaiJOPage() {
  const [term, setTerm] = useState('');
  const [results, setResults] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!term.trim()) return;
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/admin/thaijo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ term, page: 1, size: 10 }) });
      const data = await res.json();
      if (!res.ok) { setError(data.message || 'เกิดข้อผิดพลาด'); return; }
      setResults(data);
    } catch { setError('เกิดข้อผิดพลาด'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/admin" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"><IoArrowBackOutline size={20} /></Link>
          <h1 className="text-xl font-bold text-gray-800">ค้นหาวิจัย ThaiJO</h1>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4 flex gap-3">
          <input value={term} onChange={e => setTerm(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} placeholder="พิมพ์คำค้นหา เช่น เบาหวาน, สุขภาพจิต" className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
          <button onClick={handleSearch} disabled={loading || !term.trim()} className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 disabled:opacity-40 flex items-center gap-2">
            <IoSearchOutline size={16} />{loading ? 'กำลังค้นหา...' : 'ค้นหา'}
          </button>
        </div>
        {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg mb-4">{error}</div>}
        {Boolean(results) && <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4"><pre className="text-xs text-gray-600 overflow-x-auto whitespace-pre-wrap">{JSON.stringify(results, null, 2).slice(0, 3000)}</pre></div>}
      </div>
    </div>
  );
}
