'use client';

import { useState } from 'react';
import { IoCloseOutline, IoDownloadOutline, IoCopyOutline } from 'react-icons/io5';
import { MarkdownRenderer } from '../../ui/Markdown';

interface ProjectPlanProps {
  content: string;
  isLoading: boolean;
  status: string;
  onClose: () => void;
}

export function ProjectPlan({ content, isLoading, status, onClose }: ProjectPlanProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportDocx = async () => {
    try {
      const { Document, Packer, Paragraph, TextRun, HeadingLevel } = await import('docx');
      const { saveAs } = await import('file-saver');
      const lines = content.split('\n');
      const children = lines.map(line => {
        if (line.startsWith('# ')) return new Paragraph({ text: line.replace(/^# /, ''), heading: HeadingLevel.HEADING_1 });
        if (line.startsWith('## ')) return new Paragraph({ text: line.replace(/^## /, ''), heading: HeadingLevel.HEADING_2 });
        if (line.startsWith('### ')) return new Paragraph({ text: line.replace(/^### /, ''), heading: HeadingLevel.HEADING_3 });
        return new Paragraph({ children: [new TextRun(line)] });
      });
      const doc = new Document({ sections: [{ children }] });
      const blob = await Packer.toBlob(doc);
      saveAs(blob, 'แผนงาน.docx');
    } catch { /* ignore */ }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 flex-shrink-0">
        <h3 className="text-sm font-semibold text-gray-800">แผนงาน</h3>
        <div className="flex items-center gap-2">
          {status && <span className="text-xs text-orange-500">{status}</span>}
          <button onClick={handleCopy} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100" title="คัดลอก">
            <IoCopyOutline size={16} />
          </button>
          <button onClick={handleExportDocx} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100" title="ดาวน์โหลด DOCX">
            <IoDownloadOutline size={16} />
          </button>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100">
            <IoCloseOutline size={18} />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <div className="w-4 h-4 border-2 border-orange-400 border-t-transparent rounded-full animate-spin" />
            กำลังสร้างแผนงาน...
          </div>
        ) : content ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
            <MarkdownRenderer>{content}</MarkdownRenderer>
          </div>
        ) : (
          <p className="text-gray-400 text-sm text-center mt-8">ยังไม่มีแผนงาน</p>
        )}
      </div>
      {copied && (
        <div className="absolute bottom-4 right-4 bg-green-600 text-white text-xs px-3 py-1.5 rounded-full shadow">
          คัดลอกแล้ว
        </div>
      )}
    </div>
  );
}
