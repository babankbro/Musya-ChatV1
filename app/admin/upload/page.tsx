'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { IoArrowBackOutline, IoCloudUploadOutline, IoDocumentOutline, IoTrashOutline } from 'react-icons/io5';

export default function UploadPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [folder, setFolder] = useState('/');
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState<Array<{ name: string; success: boolean; message?: string }>>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setFiles(prev => [...prev, ...Array.from(e.dataTransfer.files)]);
  };

  const uploadAll = async () => {
    if (!files.length) return;
    setUploading(true);
    const newResults = [];
    for (const file of files) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', folder);
        const res = await fetch('/api/files', { method: 'POST', body: formData });
        const data = await res.json();
        newResults.push({ name: file.name, success: res.ok, message: res.ok ? 'สำเร็จ' : data.message });
      } catch {
        newResults.push({ name: file.name, success: false, message: 'เชื่อมต่อล้มเหลว' });
      }
    }
    setResults(newResults);
    setFiles([]);
    setUploading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/admin" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"><IoArrowBackOutline size={20} /></Link>
          <h1 className="text-xl font-bold text-gray-800">อัปโหลดไฟล์</h1>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4">
          <label className="text-sm font-medium text-gray-700 mb-1 block">โฟลเดอร์ปลายทาง</label>
          <input value={folder} onChange={e => setFolder(e.target.value)} placeholder="/" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 mb-3" />
          <div onDrop={handleDrop} onDragOver={e => e.preventDefault()} onClick={() => inputRef.current?.click()}
            className="border-2 border-dashed border-gray-300 hover:border-orange-400 rounded-xl p-8 text-center cursor-pointer transition-colors">
            <IoCloudUploadOutline size={32} className="mx-auto text-gray-400 mb-2" />
            <p className="text-sm text-gray-500">ลาก & วาง หรือคลิกเพื่อเลือกไฟล์</p>
            <p className="text-xs text-gray-400 mt-1">รองรับ PDF, DOCX, TXT</p>
          </div>
          <input ref={inputRef} type="file" multiple accept=".pdf,.docx,.txt" className="hidden" onChange={e => { if (e.target.files) setFiles(prev => [...prev, ...Array.from(e.target.files!)]); }} />
        </div>
        {files.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4">
            <p className="text-sm font-medium text-gray-700 mb-2">ไฟล์ที่เลือก ({files.length})</p>
            <div className="space-y-1.5 mb-3">
              {files.map((f, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-gray-700 bg-gray-50 px-3 py-1.5 rounded-lg">
                  <IoDocumentOutline size={14} className="text-gray-400" />
                  <span className="flex-1 truncate">{f.name}</span>
                  <button onClick={() => setFiles(prev => prev.filter((_, idx) => idx !== i))} className="text-gray-400 hover:text-red-500"><IoTrashOutline size={14} /></button>
                </div>
              ))}
            </div>
            <button onClick={uploadAll} disabled={uploading} className="w-full bg-orange-500 text-white py-2.5 rounded-xl hover:bg-orange-600 disabled:opacity-40 flex items-center justify-center gap-2">
              <IoCloudUploadOutline size={18} />{uploading ? 'กำลังอัปโหลด...' : `อัปโหลด ${files.length} ไฟล์`}
            </button>
          </div>
        )}
        {results.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
            <p className="text-sm font-medium text-gray-700 mb-2">ผลลัพธ์</p>
            {results.map((r, i) => (
              <div key={i} className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg mb-1 ${r.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                <span className="flex-1 truncate">{r.name}</span>
                <span>{r.message}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
