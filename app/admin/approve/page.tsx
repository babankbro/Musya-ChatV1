'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { IoCheckmarkOutline, IoBanOutline, IoArrowBackOutline, IoSearchOutline } from 'react-icons/io5';
import { fetchWithAuth } from '../../utils/auth';

interface User { id: number; name: string; email: string; role: string; approved: boolean; disabled: boolean; activationStatus: string; registeredAt?: string; }

export default function ApprovePage() {
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: '10', approval: filter });
      if (search) params.append('search', search);
      const res = await fetchWithAuth(`/api/admin/users?${params}`);
      const data = await res.json();
      setUsers(data.users || []);
      setTotal(data.total || 0);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page, filter]);

  const handleApprove = async (id: number, approved: boolean) => {
    await fetchWithAuth('/api/admin/users', { method: 'POST', body: JSON.stringify({ action: 'approve', id, approved }) });
    load();
  };

  const handleDisable = async (id: number, disabled: boolean) => {
    await fetchWithAuth('/api/admin/users', { method: 'POST', body: JSON.stringify({ action: 'disable', id, disabled }) });
    load();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/admin" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"><IoArrowBackOutline size={20} /></Link>
          <h1 className="text-xl font-bold text-gray-800">จัดการผู้ใช้งาน</h1>
        </div>
        <div className="flex gap-3 mb-4">
          <div className="flex-1 relative">
            <IoSearchOutline size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') load(); }}
              placeholder="ค้นหาชื่อหรืออีเมล..." className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
          </div>
          <select value={filter} onChange={e => { setFilter(e.target.value); setPage(1); }} className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
            <option value="all">ทั้งหมด</option>
            <option value="pending">รออนุมัติ</option>
            <option value="approved">อนุมัติแล้ว</option>
          </select>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-orange-50 text-orange-700">
              <tr>{['ชื่อ', 'อีเมล', 'บทบาท', 'สถานะ', 'การจัดการ'].map(h => <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={5} className="text-center py-8 text-gray-400">กำลังโหลด...</td></tr>
              ) : users.map(u => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{u.name}</td>
                  <td className="px-4 py-3 text-gray-600">{u.email}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${u.role === 'admin' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'}`}>{u.role}</span></td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${u.activationStatus === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>{u.activationStatus}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => handleApprove(u.id, !u.approved)} title={u.approved ? 'ยกเลิกอนุมัติ' : 'อนุมัติ'}
                        className={`p-1.5 rounded-lg text-sm ${u.approved ? 'bg-gray-100 text-gray-500 hover:bg-gray-200' : 'bg-green-100 text-green-600 hover:bg-green-200'}`}>
                        <IoCheckmarkOutline size={16} />
                      </button>
                      <button onClick={() => handleDisable(u.id, !u.disabled)} title={u.disabled ? 'เปิดใช้งาน' : 'ระงับ'}
                        className={`p-1.5 rounded-lg text-sm ${u.disabled ? 'bg-green-100 text-green-600 hover:bg-green-200' : 'bg-red-100 text-red-500 hover:bg-red-200'}`}>
                        <IoBanOutline size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex justify-between items-center mt-4 text-sm text-gray-600">
          <span>ทั้งหมด {total} รายการ</span>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1 border rounded-lg disabled:opacity-40 hover:bg-gray-50">←</button>
            <span className="px-3 py-1">หน้า {page}</span>
            <button onClick={() => setPage(p => p + 1)} disabled={page * 10 >= total} className="px-3 py-1 border rounded-lg disabled:opacity-40 hover:bg-gray-50">→</button>
          </div>
        </div>
      </div>
    </div>
  );
}
