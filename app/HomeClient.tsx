'use client';

import { useState, Suspense } from 'react';
import dynamic from 'next/dynamic';
import MobileHeader from './components/MobileHeader';
import Sidebar from './components/Sidebar';
import { useChatHistory } from './hooks/useChatHistory';

const ChatInterface = dynamic(() => import('./components/chat/ChatInterface'), { ssr: false });

export default function HomeClient() {
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [newChatKey, setNewChatKey] = useState(0);

  const chatHistory = useChatHistory();

  const toggleSidebar = () => setIsSidebarExpanded(prev => !prev);

  const handleSelectSession = (sessionId: string) => {
    setCurrentSessionId(sessionId);
  };

  const handleNewChat = () => {
    setCurrentSessionId(null);
    setNewChatKey(prev => prev + 1);
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <MobileHeader toggleSidebar={toggleSidebar} />
      <Sidebar
        isExpanded={isSidebarExpanded}
        toggleSidebar={toggleSidebar}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
        chatHistory={chatHistory}
      />
      <main className="flex-1 flex flex-col overflow-hidden pt-12 md:pt-0">
        <Suspense fallback={<div className="flex items-center justify-center h-full text-gray-400">กำลังโหลด...</div>}>
          <ChatInterface
            key={newChatKey}
            onSelectSession={handleSelectSession}
            currentSessionId={currentSessionId}
            onSessionSaved={chatHistory.loadSessions}
          />
        </Suspense>
      </main>
    </div>
  );
}
