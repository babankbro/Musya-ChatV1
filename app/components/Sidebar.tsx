'use client';

import { useState, useEffect } from 'react';
import { IoAddOutline, IoChatbubbleOutline, IoTrashOutline, IoChevronBackOutline, IoChevronForwardOutline, IoLogOutOutline, IoPersonOutline, IoShieldCheckmarkOutline } from 'react-icons/io5';
import { useChatHistory } from '../hooks/useChatHistory';
import LoginPopup from './auth/LoginPopup';
import { hasAdminAccess } from '../utils/roleUtils';

interface SidebarProps {
  isExpanded: boolean;
  toggleSidebar: () => void;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  chatHistory?: ReturnType<typeof useChatHistory>;
}

export default function Sidebar({ isExpanded, toggleSidebar, onSelectSession, onNewChat, chatHistory }: SidebarProps) {
  const ownHistory = useChatHistory();
  const { sessions, isLoading, deleteSession, loadSessions } = chatHistory ?? ownHistory;
  const [user, setUser] = useState<{ name: string; email: string; role: string } | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) { const u = JSON.parse(stored); setUser(u); setIsAdmin(u.role === 'admin'); }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    setIsAdmin(false);
    onNewChat();
    loadSessions();
  };

  const handleLoginSuccess = (u: unknown) => {
    const userData = u as { name: string; email: string; role: string };
    setUser(userData);
    setIsAdmin(userData.role === 'admin');
    loadSessions();
  };

  return (
    <>
      <aside className={`fixed md:relative z-30 h-full flex flex-col bg-white border-r border-gray-200 shadow-sm transition-all duration-300 ${isExpanded ? 'w-72' : 'w-0 md:w-16'} overflow-hidden`}>
        <div className="flex items-center justify-between p-3 border-b border-gray-100">
          <div className={`flex items-center gap-2 overflow-hidden ${isExpanded ? 'opacity-100' : 'opacity-0 md:opacity-0'}`}>
            <div className="w-8 h-8 bg-orange-500 rounded-full flex-shrink-0" />
            <span className="font-semibold text-gray-800 text-sm truncate">สสส. เพื่อนรักสุขภาพ</span>
          </div>
          <button onClick={toggleSidebar} className="ml-auto p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 flex-shrink-0">
            {isExpanded ? <IoChevronBackOutline size={18} /> : <IoChevronForwardOutline size={18} />}
          </button>
        </div>

        <div className="p-2">
          <button onClick={onNewChat} className={`w-full flex items-center gap-2 p-2.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-600 transition-colors ${!isExpanded && 'justify-center'}`}>
            <IoAddOutline size={20} className="flex-shrink-0" />
            {isExpanded && <span className="text-sm font-medium">แชทใหม่</span>}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-2">
          {isExpanded && <p className="text-xs text-gray-400 px-1 py-1 font-medium">ประวัติการสนทนา</p>}
          {isLoading ? (
            <div className="flex justify-center p-4"><div className="w-5 h-5 border-2 border-orange-400 border-t-transparent rounded-full animate-spin" /></div>
          ) : sessions.slice(0, 30).map(session => (
            <div key={session.id} className="group flex items-center gap-1 rounded-lg hover:bg-gray-50 cursor-pointer mb-0.5" onClick={() => onSelectSession(session.id)}>
              <div className={`flex items-center gap-2 flex-1 p-2 min-w-0 ${!isExpanded && 'justify-center'}`}>
                <IoChatbubbleOutline size={16} className="text-gray-400 flex-shrink-0" />
                {isExpanded && <span className="text-sm text-gray-700 truncate">{session.title}</span>}
              </div>
              {isExpanded && (
                <button onClick={e => { e.stopPropagation(); deleteSession(session.id); }} className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-500 flex-shrink-0">
                  <IoTrashOutline size={14} />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="border-t border-gray-100 p-2 space-y-1">
          {isAdmin && (
            <a href="/admin" className={`flex items-center gap-2 p-2.5 rounded-lg hover:bg-orange-50 text-orange-600 transition-colors ${!isExpanded && 'justify-center'}`}>
              <IoShieldCheckmarkOutline size={18} className="flex-shrink-0" />
              {isExpanded && <span className="text-sm font-medium">จัดการระบบ</span>}
            </a>
          )}
          {user ? (
            <div className={`flex items-center gap-2 p-2 ${!isExpanded && 'justify-center'}`}>
              <div className="w-7 h-7 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <IoPersonOutline size={14} className="text-orange-600" />
              </div>
              {isExpanded && (
                <>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-800 truncate">{user.name}</p>
                    <p className="text-xs text-gray-400 truncate">{user.email}</p>
                  </div>
                  <button onClick={handleLogout} className="p-1.5 text-gray-400 hover:text-red-500 flex-shrink-0">
                    <IoLogOutOutline size={16} />
                  </button>
                </>
              )}
            </div>
          ) : (
            <button onClick={() => setLoginOpen(true)} className={`w-full flex items-center gap-2 p-2.5 rounded-lg hover:bg-gray-50 text-gray-600 transition-colors ${!isExpanded && 'justify-center'}`}>
              <IoPersonOutline size={18} className="flex-shrink-0" />
              {isExpanded && <span className="text-sm">เข้าสู่ระบบ</span>}
            </button>
          )}
        </div>
      </aside>

      <LoginPopup isOpen={loginOpen} onClose={() => setLoginOpen(false)} onLoginSuccess={handleLoginSuccess} />
    </>
  );
}
