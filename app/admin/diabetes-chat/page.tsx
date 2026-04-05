'use client';

import { useState } from 'react';
import Link from 'next/link';
import { IoArrowBackOutline, IoSendOutline } from 'react-icons/io5';
import { fetchWithAuth } from '../../utils/auth';
import { ChartRenderer } from '../../components/chat/chatMessage/ChartRenderer';
import { TableRenderer } from '../../components/chat/chatMessage/TableRenderer';

export default function DiabetesChatPage() {
  const [message, setMessage] = useState('');
  const [result, setResult] = useState<{ sql?: string; reply?: string; rows?: unknown[]; chart?: Record<string, unknown> } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSend = async () => {
    if (!message.trim()) return;
    setLoading(true); setError('');
    try {
      const res = await fetchWithAuth('/api/admin/diabetes', { method: 'POST', body: JSON.stringify({ message }) });
      const data = await res.json();
      if (!res.ok) { setError(data.message || 'เกิดข้อผิดพลาด'); return; }
      setResult(data);
    } catch { setError('เกิดข้อผิดพลาดในการเชื่อมต่อ'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/admin" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"><IoArrowBackOutline size={20} /></Link>
          <h1 className="text-xl font-bold text-gray-800">ข้อมูลเบาหวาน — AI วิเคราะห์</h1>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4">
          <div className="flex gap-3">
            <input value={message} onChange={e => setMessage(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="ถามเกี่ยวกับข้อมูลเบาหวาน เช่น พื้นที่ที่มีเป้าหมายสูงสุด 5 อันดับ" className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
            <button onClick={handleSend} disabled={loading || !message.trim()} className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 disabled:opacity-40 flex items-center gap-2">
              <IoSendOutline size={16} />{loading ? 'กำลังวิเคราะห์...' : 'ส่ง'}
            </button>
          </div>
        </div>
        {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg mb-4">{error}</div>}
        {result && (
          <div className="space-y-4">
            {result.reply && <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4"><p className="text-sm text-gray-700 whitespace-pre-wrap">{result.reply}</p></div>}
            {Boolean(result.chart) && <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4"><ChartRenderer chartData={result.chart} /></div>}
            {result.rows && result.rows.length > 0 && <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4"><TableRenderer tableData={result.rows} /></div>}
            {result.sql && <details className="bg-gray-50 rounded-xl p-4 border border-gray-200"><summary className="text-xs text-gray-500 cursor-pointer">SQL ที่ใช้</summary><pre className="text-xs text-gray-600 mt-2 overflow-x-auto">{result.sql}</pre></details>}
          </div>
        )}
      </div>
    </div>
  );
}
