'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { MessageList, Message } from './chatMessage/MessageList';
import { ChatInputArea } from './inputArea/ChatInputArea';
import { ProjectPlan } from './chatMessage/ProjectPlan';
import { useChatHistory } from '../../hooks/useChatHistory';
import { useAIRouter } from './hooks/useAIRouter';
import { useGeminiStream } from './hooks/useGeminiStream';
import { useFileSearch } from './hooks/useFileSearch';
import { usePostProcess } from './hooks/usePostProcess';
import { PROMPT } from './prompts/promptchat';
import { PROMPT_PLAN } from './prompts/promptplan';
import { PROMPT_SEARCH } from './prompts/promptsearch';
import { PROMPT_COMPARE } from './prompts/promptcompare';
import { PROMPT_CONSULT } from './prompts/promptconsult';
import { PROMPT_SUMMARY } from './prompts/promptsummary';
import { PROMPT_CHART } from './prompts/promptchart_doc';
import { saveChatSession, getChatSession, generateSessionId, generateSessionTitle, generatePreview } from '../../utils/chatStorage';
import { getCurrentUser } from '../../utils/auth';

interface ChatInterfaceProps {
  onSelectSession: (id: string) => void;
  currentSessionId: string | null;
}

const TOOL_PROMPTS: Record<string, string> = {
  'เขียนแผนงาน': PROMPT_PLAN,
  'สร้างกราฟ': PROMPT_CHART,
  'สรุปเอกสาร': PROMPT_SUMMARY,
  'ปรึกษาผู้เชี่ยวชาญ': PROMPT_CONSULT,
  'เปรียบเทียบข้อมูล': PROMPT_COMPARE,
  'ค้นหาข้อมูล': PROMPT_SEARCH,
};

export default function ChatInterface({ onSelectSession, currentSessionId }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [followUps, setFollowUps] = useState<string[]>([]);
  const [planContent, setPlanContent] = useState('');
  const [showPlanPanel, setShowPlanPanel] = useState(false);
  const [leftWidth, setLeftWidth] = useState(60);
  const [isResizing, setIsResizing] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const stopRef = useRef(false);

  const { loadSession, createNewSession } = useChatHistory();
  const { detectTool, planAPICalls, runPlannedAPIs } = useAIRouter();
  const { streamChat } = useGeminiStream();
  const { searchRelevantFiles } = useFileSearch();
  const { sanitizeTail, extractFollowUps, extractCharts, extractTables, extractPlanContent } = usePostProcess();

  const searchParams = useSearchParams();

  useEffect(() => {
    const sid = searchParams?.get('session');
    if (sid && sid !== sessionId) {
      loadSessionData(sid);
    }
  }, [searchParams]);

  useEffect(() => {
    if (currentSessionId && currentSessionId !== sessionId) {
      loadSessionData(currentSessionId);
    } else if (!currentSessionId && sessionId) {
      setMessages([]);
      setSessionId(null);
      setPlanContent('');
      setShowPlanPanel(false);
    }
  }, [currentSessionId]);

  const loadSessionData = async (sid: string) => {
    const session = await loadSession(sid);
    if (session) {
      setSessionId(sid);
      const msgs: Message[] = (session.messages || []).map((m, i) => ({
        id: String(i),
        role: m.role as 'user' | 'assistant',
        content: m.content,
        charts: m.charts as Message['charts'],
        tables: m.tables as Message['tables'],
        planContent: m.planContent,
      }));
      setMessages(msgs);
    }
  };

  const startResizing = useCallback((e: React.MouseEvent) => { e.preventDefault(); setIsResizing(true); }, []);

  useEffect(() => {
    if (!isResizing) return;
    const onMove = (e: MouseEvent) => {
      const w = (e.clientX / window.innerWidth) * 100;
      if (w > 20 && w < 80) setLeftWidth(w);
    };
    const onUp = () => setIsResizing(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [isResizing]);

  const handleSend = async (userText: string, _imageUrls?: string[], _files?: File[], selectedTool?: string | null) => {
    if (!userText.trim() || isLoading) return;
    stopRef.current = false;
    abortRef.current = new AbortController();

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: userText };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setLoadingStatus('กำลังวิเคราะห์...');
    setFollowUps([]);

    let sid = sessionId;
    if (!sid) {
      sid = generateSessionId();
      setSessionId(sid);
    }

    try {
      setLoadingStatus('กำลังวิเคราะห์เครื่องมือ...');
      const [tool, plan, relevantFiles] = await Promise.all([
        selectedTool ? Promise.resolve(selectedTool) : detectTool(userText),
        planAPICalls(userText),
        searchRelevantFiles(userText),
      ]);

      setLoadingStatus('กำลังดึงข้อมูล...');
      const apiContext = await runPlannedAPIs(plan as Record<string, unknown>);

      const basePrompt = tool && TOOL_PROMPTS[tool] ? TOOL_PROMPTS[tool] : PROMPT;
      const fileContext = (relevantFiles as Array<{ apa: unknown; meta: unknown }>).map(f => JSON.stringify(f.apa)).join('\n');
      const context = [apiContext, fileContext].filter(Boolean).join('\n\n');

      const assistantId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: assistantId, role: 'assistant', content: '' }]);

      setLoadingStatus('');
      let fullText = '';

      await streamChat(
        `${basePrompt}\n\nUser: ${userText}`,
        context,
        (chunk) => {
          if (stopRef.current) return;
          fullText += chunk;
          setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: fullText } : m));
        },
        abortRef.current.signal,
      );

      const sanitized = sanitizeTail(fullText);
      const { cleanText: withoutFollowUps, followUps: fups } = extractFollowUps(sanitized);
      const { cleanText: withoutCharts, charts } = extractCharts(withoutFollowUps);
      const { cleanText: withoutTables, tables } = extractTables(withoutCharts);
      const { cleanText: finalText, planContent: plan2 } = extractPlanContent(withoutTables);

      if (plan2) { setPlanContent(plan2); setShowPlanPanel(true); }
      setFollowUps(fups);

      setMessages(prev => prev.map(m =>
        m.id === assistantId
          ? { ...m, content: finalText, charts: charts as Message['charts'], tables: tables as Message['tables'], planContent: plan2 || undefined }
          : m
      ));

      const user = getCurrentUser();
      if (user?.id) {
        const allMsgs = [...messages, userMsg, { id: assistantId, role: 'assistant' as const, content: finalText }];
        const token = localStorage.getItem('token');
        await fetch('/api/chat/sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          body: JSON.stringify({
            sessionId: sid, userId: user.id,
            title: generateSessionTitle(userText),
            messages: allMsgs.map(m => ({ role: m.role, content: m.content, timestamp: new Date().toISOString() })),
          }),
        }).catch(() => {/* ignore */});
      }
    } catch (err) {
      if (!stopRef.current) {
        setMessages(prev => [...prev, { id: (Date.now() + 2).toString(), role: 'assistant', content: 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง' }]);
      }
    } finally {
      setIsLoading(false);
      setLoadingStatus('');
    }
  };

  const handleStop = () => {
    stopRef.current = true;
    abortRef.current?.abort();
    setIsLoading(false);
    setLoadingStatus('');
  };

  const handleFollowUp = (text: string) => handleSend(text);

  const WelcomeScreen = () => (
    <div className="flex flex-col items-center justify-center h-full gap-6 px-4">
      <img src="/Emblem_of_the_Thai_Health_Promotion_Foundation.svg.png" alt="Logo" className="h-20 opacity-80" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
      <p className="text-xl font-semibold text-gray-600 text-center">สำนักงานกองทุนสนับสนุนการสร้างเสริมสุขภาพ</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-xl">
        {['วิธีลดความเครียด', 'อาหารสุขภาพ', 'ออกกำลังกายที่บ้าน', 'ปรึกษาการเลิกบุหรี่'].map(s => (
          <button key={s} onClick={() => handleSend(s)} className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md border border-gray-100 text-left transition-shadow">
            <p className="font-medium text-gray-700 text-sm">{s}</p>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex h-full overflow-hidden">
      <div className="flex flex-col overflow-hidden" style={{ width: showPlanPanel ? `${leftWidth}%` : '100%' }}>
        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? <WelcomeScreen /> : (
            <MessageList
              messages={messages}
              isLoading={isLoading}
              loadingStatus={loadingStatus}
              onRegenerate={() => {}}
              onCopy={(c) => navigator.clipboard.writeText(c)}
              onEdit={() => {}}
              onTypingComplete={() => {}}
              onViewPlan={(c) => { setPlanContent(c); setShowPlanPanel(true); }}
            />
          )}
        </div>
        {followUps.length > 0 && !isLoading && (
          <div className="px-4 pb-2 flex flex-wrap gap-2">
            {followUps.map((f, i) => (
              <button key={i} onClick={() => handleFollowUp(f)} className="text-xs bg-orange-50 border border-orange-200 text-orange-700 px-3 py-1.5 rounded-full hover:bg-orange-100 transition-colors">
                {f}
              </button>
            ))}
          </div>
        )}
        <ChatInputArea onSend={handleSend} isLoading={isLoading} onStop={handleStop} />
      </div>
      {showPlanPanel && (
        <>
          <div className="w-1 bg-gray-200 cursor-col-resize hover:bg-orange-400 transition-colors flex-shrink-0" onMouseDown={startResizing} />
          <div className="flex-1 overflow-hidden">
            <ProjectPlan content={planContent} isLoading={isLoading} status="" onClose={() => setShowPlanPanel(false)} />
          </div>
        </>
      )}
    </div>
  );
}
