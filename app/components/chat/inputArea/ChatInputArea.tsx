'use client';

import React, { useState, useRef } from 'react';
import { IoSendOutline, IoStopOutline, IoAttachOutline, IoCloseOutline, IoAddOutline, IoBulbOutline, IoListOutline, IoStatsChartOutline, IoDocumentTextOutline, IoSearchOutline, IoGitCompareOutline, IoChatbubblesOutline } from 'react-icons/io5';

interface ChatInputAreaProps {
  onSend: (text: string, imageUrls?: string[], files?: File[], selectedTool?: string | null) => void;
  isLoading: boolean;
  onSendWithFiles?: (text: string, files: File[], imageUrls?: string[]) => void;
  onStop?: () => void;
}

const TOOLS = [
  { key: 'เขียนแผนงาน', label: 'เขียนแผนงาน', icon: <IoDocumentTextOutline size={16} /> },
  { key: 'สร้างกราฟ', label: 'สร้างกราฟ', icon: <IoStatsChartOutline size={16} /> },
  { key: 'สรุปเอกสาร', label: 'สรุปเอกสาร', icon: <IoListOutline size={16} /> },
  { key: 'ปรึกษาผู้เชี่ยวชาญ', label: 'ปรึกษา', icon: <IoChatbubblesOutline size={16} /> },
  { key: 'เปรียบเทียบข้อมูล', label: 'เปรียบเทียบ', icon: <IoGitCompareOutline size={16} /> },
  { key: 'ค้นหาข้อมูล', label: 'ค้นหา', icon: <IoSearchOutline size={16} /> },
];

export function ChatInputArea({ onSend, isLoading, onStop }: ChatInputAreaProps) {
  const [text, setText] = useState('');
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [showToolMenu, setShowToolMenu] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    if (!text.trim() && files.length === 0) return;
    onSend(text.trim(), undefined, files.length ? files : undefined, selectedTool);
    setText('');
    setFiles([]);
    setSelectedTool(null);
    setShowToolMenu(false);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    const ta = e.target;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`;
  };

  return (
    <div className="flex-shrink-0 p-3 bg-white border-t border-gray-200">
      {selectedTool && (
        <div className="flex items-center gap-2 mb-2 px-1">
          <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
            <IoBulbOutline size={12} />
            {selectedTool}
          </span>
          <button onClick={() => setSelectedTool(null)} className="text-gray-400 hover:text-gray-600">
            <IoCloseOutline size={14} />
          </button>
        </div>
      )}
      {files.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2 px-1">
          {files.map((f, i) => (
            <div key={i} className="flex items-center gap-1 bg-gray-100 rounded-lg px-2 py-1 text-xs text-gray-700">
              <IoAttachOutline size={12} />
              <span className="truncate max-w-[120px]">{f.name}</span>
              <button onClick={() => setFiles(prev => prev.filter((_, idx) => idx !== i))} className="text-gray-400 hover:text-red-500">
                <IoCloseOutline size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="flex items-end gap-2 bg-gray-50 rounded-2xl border border-gray-200 px-3 py-2 focus-within:border-orange-400 focus-within:ring-1 focus-within:ring-orange-200 transition-all">
        <div className="relative">
          <button
            onClick={() => setShowToolMenu(!showToolMenu)}
            className="p-1.5 text-gray-400 hover:text-orange-500 rounded-lg hover:bg-orange-50 transition-colors flex-shrink-0"
            title="เครื่องมือ"
          >
            <IoAddOutline size={20} />
          </button>
          {showToolMenu && (
            <div className="absolute bottom-10 left-0 bg-white rounded-xl shadow-lg border border-gray-200 p-2 w-48 z-20">
              <p className="text-xs text-gray-400 px-2 py-1 font-medium">เครื่องมือ AI</p>
              {TOOLS.map(t => (
                <button key={t.key} onClick={() => { setSelectedTool(t.key); setShowToolMenu(false); }}
                  className={`flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-left transition-colors ${selectedTool === t.key ? 'bg-orange-50 text-orange-600' : 'text-gray-700 hover:bg-gray-100'}`}>
                  {t.icon}
                  {t.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-1.5 text-gray-400 hover:text-orange-500 rounded-lg hover:bg-orange-50 transition-colors flex-shrink-0"
          title="แนบไฟล์"
        >
          <IoAttachOutline size={20} />
        </button>
        <input ref={fileInputRef} type="file" multiple accept=".pdf,.docx,.txt,.csv" className="hidden" onChange={handleFileChange} />
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleTextareaChange}
          onKeyDown={handleKeyDown}
          placeholder="พิมพ์ข้อความหรือถามคำถาม... (Enter เพื่อส่ง, Shift+Enter ขึ้นบรรทัดใหม่)"
          className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 resize-none outline-none min-h-[36px] max-h-[160px] leading-relaxed"
          rows={1}
          disabled={isLoading}
        />
        {isLoading ? (
          <button onClick={onStop} className="p-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors flex-shrink-0">
            <IoStopOutline size={18} />
          </button>
        ) : (
          <button
            onClick={handleSend}
            disabled={!text.trim() && files.length === 0}
            className="p-2 bg-orange-500 disabled:opacity-40 text-white rounded-xl hover:bg-orange-600 transition-colors flex-shrink-0"
          >
            <IoSendOutline size={18} />
          </button>
        )}
      </div>
      {showToolMenu && (
        <div className="fixed inset-0 z-10" onClick={() => setShowToolMenu(false)} />
      )}
    </div>
  );
}
