'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { IoShieldCheckmarkOutline, IoPeopleOutline, IoDocumentTextOutline, IoCloudUploadOutline, IoBarChartOutline, IoHeartOutline, IoCloudyOutline, IoSearchOutline, IoGridOutline } from 'react-icons/io5';

const navCards = [
  { href: '/admin/approve', label: 'จัดการผู้ใช้', desc: 'อนุมัติ / ระงับบัญชี', icon: <IoPeopleOutline size={24} /> },
  { href: '/admin/references', label: 'เอกสารอ้างอิง', desc: 'ฐานข้อมูล APA', icon: <IoDocumentTextOutline size={24} /> },
  { href: '/admin/upload', label: 'อัปโหลดไฟล์', desc: 'จัดการเอกสาร', icon: <IoCloudUploadOutline size={24} /> },
  { href: '/admin/diabetes-chat', label: 'ข้อมูลเบาหวาน', desc: 'วิเคราะห์ด้วย AI', icon: <IoBarChartOutline size={24} /> },
  { href: '/admin/mental', label: 'ข้อมูลสุขภาพจิต', desc: 'วิเคราะห์ด้วย AI', icon: <IoHeartOutline size={24} /> },
  { href: '/admin/chatweather', label: 'พยากรณ์อากาศ', desc: 'AI สรุปสภาพอากาศ', icon: <IoCloudyOutline size={24} /> },
  { href: '/admin/thaijo', label: 'ค้นหาวิจัย ThaiJO', desc: 'บทความวิชาการไทย', icon: <IoSearchOutline size={24} /> },
  { href: '/admin/csv-import', label: 'นำเข้าข้อมูล CSV', desc: 'Import CSV/Excel', icon: <IoGridOutline size={24} /> },
  { href: '/admin/db-table', label: 'จัดการฐานข้อมูล', desc: 'CRUD ตาราง', icon: <IoGridOutline size={24} /> },
];

export default function AdminPage() {
  const [refCount, setRefCount] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/files/apa')
      .then(r => r.json())
      .then(d => setRefCount(d.count ?? 0))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
            <IoShieldCheckmarkOutline size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">แผงควบคุมผู้ดูแลระบบ</h1>
            <p className="text-gray-500 text-sm">สสส. เพื่อนรักสุขภาพ — Admin Dashboard</p>
          </div>
        </div>
        {refCount !== null && (
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-6 flex items-center gap-3">
            <IoDocumentTextOutline size={20} className="text-orange-500" />
            <span className="text-orange-700 text-sm font-medium">เอกสารอ้างอิงในระบบ: {refCount} รายการ</span>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {navCards.map(card => (
            <Link key={card.href} href={card.href}>
              <div className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md border border-gray-100 transition-all cursor-pointer hover:border-orange-200">
                <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center text-orange-500 mb-3">
                  {card.icon}
                </div>
                <p className="font-semibold text-gray-800 text-sm">{card.label}</p>
                <p className="text-gray-400 text-xs mt-0.5">{card.desc}</p>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link href="/" className="text-orange-500 hover:text-orange-600 text-sm font-medium">
            ← กลับหน้าแชท
          </Link>
        </div>
      </div>
    </div>
  );
}
