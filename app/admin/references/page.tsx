'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { IoArrowBackOutline, IoSearchOutline } from 'react-icons/io5';

interface Reference {
  apa: { projectInfo?: { titleThai?: string; titleEnglish?: string }; abstract?: string; researchers?: Array<{ name: string }> };
  meta: { file_name: string; file_path: string; created_at: string };
}

export default function ReferencesPage() {
  const [refs, setRefs] = useState<Reference[]>([]);
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/files/apa').then(r => r.json()).then(d => { setRefs(d.references || []); setLoading(false); });
  }, []);

  const filtered = refs.filter(r => {
    const title = r.apa?.projectInfo?.titleThai || r.apa?.projectInfo?.titleEnglish || r.meta.file_name;
    return title.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/admin" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"><IoArrowBackOutline size={20} /></Link>
          <h1 className="text-xl font-bold text-gray-800">เอกสารอ้างอิง APA</h1>
          <span className="text-sm text-gray-400">({refs.length} รายการ)</span>
        </div>
        <div className="relative mb-4">
          <IoSearchOutline size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="ค้นหาเอกสาร..." className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white" />
        </div>
        {loading ? <p className="text-gray-400 text-sm text-center py-8">กำลังโหลด...</p> : (
          <div className="space-y-3">
            {filtered.map((ref, i) => {
              const title = ref.apa?.projectInfo?.titleThai || ref.apa?.projectInfo?.titleEnglish || ref.meta.file_name;
              const isOpen = expanded === ref.meta.file_name;
              return (
                <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <button onClick={() => setExpanded(isOpen ? null : ref.meta.file_name)} className="w-full text-left p-4 flex items-start justify-between gap-3 hover:bg-gray-50">
                    <div>
                      <p className="font-medium text-gray-800 text-sm">{title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{ref.meta.file_name}</p>
                    </div>
                    <span className="text-gray-400 text-xs flex-shrink-0">{isOpen ? '▲' : '▼'}</span>
                  </button>
                  {isOpen && ref.apa?.abstract && (
                    <div className="px-4 pb-4 border-t border-gray-100 pt-3">
                      <p className="text-xs text-gray-500 font-medium mb-1">บทคัดย่อ</p>
                      <p className="text-sm text-gray-700">{ref.apa.abstract}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
