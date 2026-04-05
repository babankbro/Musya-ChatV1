'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { IoArrowBackOutline, IoTrashOutline, IoSearchOutline } from 'react-icons/io5';
import { getAllChatSessions, deleteChatSession, ChatSession } from '../utils/chatStorage';

export default function HistoryChatPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ChatSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllChatSessions().then(s => { setSessions(s); setLoading(false); });
  }, []);

  const handleDelete = async (id: string) => {
    await deleteChatSession(id);
    setSessions(prev => prev.filter(s => s.id !== id));
    if (selected?.id === id) setSelected(null);
  };

  const filtered = sessions.filter(s =>
    s.title.toLowerCase().includes(search.toLowerCase()) ||
    s.preview.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"><IoArrowBackOutline size={20} /></Link>
          <h1 className="text-xl font-bold text-gray-800">ประวัติการสนทนา</h1>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-3">
            <div className="relative mb-3">
              <IoSearchOutline size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="ค้นหา..." className="w-full pl-8 pr-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-orange-300" />
            </div>
            {loading ? <p className="text-xs text-gray-400 text-center py-4">กำลังโหลด...</p> :
              filtered.map(s => (
                <div key={s.id} onClick={() => setSelected(s)}
                  className={`group flex items-start gap-2 p-2 rounded-lg cursor-pointer mb-1 transition-colors ${selected?.id === s.id ? 'bg-orange-50' : 'hover:bg-gray-50'}`}>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{s.title}</p>
                    <p className="text-xs text-gray-400 truncate">{s.preview}</p>
                  </div>
                  <button onClick={e => { e.stopPropagation(); handleDelete(s.id); }} className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 flex-shrink-0">
                    <IoTrashOutline size={12} />
                  </button>
                </div>
              ))}
          </div>
          <div className="col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-4 overflow-y-auto max-h-[80vh]">
            {selected ? (
              <>
                <h2 className="font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-100">{selected.title}</h2>
                <div className="space-y-3">
                  {selected.messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${msg.role === 'user' ? 'bg-orange-500 text-white rounded-tr-sm' : 'bg-gray-100 text-gray-800 rounded-tl-sm'}`}>
                        {msg.content}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 text-sm">เลือกการสนทนาเพื่อดูรายละเอียด</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
