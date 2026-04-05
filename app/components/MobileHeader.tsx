'use client';

import { IoMenuOutline } from 'react-icons/io5';

interface MobileHeaderProps {
  toggleSidebar: () => void;
}

export default function MobileHeader({ toggleSidebar }: MobileHeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 md:hidden flex items-center px-4 h-12 bg-orange-500 text-white shadow">
      <button onClick={toggleSidebar} aria-label="Toggle sidebar">
        <IoMenuOutline size={24} />
      </button>
      <span className="ml-3 font-medium text-sm">สสส. เพื่อนรักสุขภาพ</span>
    </header>
  );
}
