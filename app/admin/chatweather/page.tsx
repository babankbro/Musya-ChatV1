'use client';

import { useState } from 'react';
import Link from 'next/link';
import { IoArrowBackOutline, IoCloudyOutline } from 'react-icons/io5';
import { fetchWithAuth } from '../../utils/auth';

export default function ChatWeatherPage() {
  const [lat, setLat] = useState('13.7563');
  const [lon, setLon] = useState('100.5018');
  const [days, setDays] = useState('7');
  const [result, setResult] = useState<{ reply?: string; table?: unknown[]; summary?: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFetch = async () => {
    setLoading(true); setError('');
    try {
      const res = await fetchWithAuth('/api/admin/chatweather', {
        method: 'POST', body: JSON.stringify({ lat: parseFloat(lat), lon: parseFloat(lon), days: parseInt(days) })
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message || 'เกิดข้อผิดพลาด'); return; }
      setResult(data);
    } catch { setError('เกิดข้อผิดพลาด'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/admin" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"><IoArrowBackOutline size={20} /></Link>
          <h1 className="text-xl font-bold text-gray-800">พยากรณ์อากาศ + AI สรุป</h1>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4 grid grid-cols-3 gap-3">
          <div><label className="text-xs text-gray-500 mb-1 block">Latitude</label><input value={lat} onChange={e => setLat(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" /></div>
          <div><label className="text-xs text-gray-500 mb-1 block">Longitude</label><input value={lon} onChange={e => setLon(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" /></div>
          <div><label className="text-xs text-gray-500 mb-1 block">จำนวนวัน</label><input type="number" min="1" max="14" value={days} onChange={e => setDays(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" /></div>
        </div>
        <button onClick={handleFetch} disabled={loading} className="w-full bg-orange-500 text-white py-2.5 rounded-xl hover:bg-orange-600 disabled:opacity-40 flex items-center justify-center gap-2 mb-4">
          <IoCloudyOutline size={18} />{loading ? 'กำลังดึงข้อมูล...' : 'ดูพยากรณ์อากาศ'}
        </button>
        {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg mb-4">{error}</div>}
        {result?.reply && <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4"><p className="text-sm text-gray-700 whitespace-pre-wrap">{result.reply}</p></div>}
      </div>
    </div>
  );
}
