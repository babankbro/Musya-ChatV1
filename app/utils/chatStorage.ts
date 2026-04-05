export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  images?: string[];
  charts?: unknown[];
  tables?: unknown[];
  maps?: unknown[];
  codeBlocks?: Array<{ code: string; language: string }>;
  planContent?: string;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  preview: string;
}

const STORAGE_KEY = 'chat_history';
const MAX_SESSIONS = 100;

const getCurrentUserId = (): number | null => {
  if (typeof window === 'undefined') return null;
  try { const u = JSON.parse(localStorage.getItem('user') || ''); return u?.id || null; }
  catch { return null; }
};

export const generateSessionId = (): string =>
  `chat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

export const generateSessionTitle = (msg: string): string =>
  msg.length <= 50 ? msg : msg.substring(0, 50) + '...';

export const generatePreview = (messages: ChatMessage[]): string => {
  const last = [...messages].reverse().find(m => m.role !== 'system');
  if (!last) return '';
  return last.content.length <= 100 ? last.content : last.content.substring(0, 100) + '...';
};

export const getAllChatSessions = async (filter?: string, search?: string): Promise<ChatSession[]> => {
  if (typeof window === 'undefined') return [];
  const userId = getCurrentUserId();
  let all: ChatSession[] = [];

  if (userId) {
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({ userId: String(userId) });
      if (filter) params.append('filter', filter);
      if (search) params.append('search', search);
      const res = await fetch(`/api/chat/sessions?${params}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.sessions) all = [...data.sessions];
    } catch { /* ignore */ }
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const local: ChatSession[] = JSON.parse(stored);
      all = [...all, ...local.filter(ls => !all.some(as => as.id === ls.id))];
    }
  } catch { /* ignore */ }

  return all.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
};

export const saveChatSession = async (session: ChatSession): Promise<void> => {
  if (typeof window === 'undefined') return;
  const userId = getCurrentUserId();
  if (userId) {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/chat/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ sessionId: session.id, userId, title: session.title, messages: session.messages }),
      });
      if (res.ok) return;
    } catch { /* fallthrough */ }
  }
  try {
    const sessions = await getAllChatSessions();
    const idx = sessions.findIndex(s => s.id === session.id);
    if (idx >= 0) sessions[idx] = session;
    else { sessions.unshift(session); if (sessions.length > MAX_SESSIONS) sessions.splice(MAX_SESSIONS); }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch { /* ignore */ }
};

export const getChatSession = async (id: string): Promise<ChatSession | null> => {
  const sessions = await getAllChatSessions();
  return sessions.find(s => s.id === id) || null;
};

export const deleteChatSession = async (id: string): Promise<void> => {
  if (typeof window === 'undefined') return;
  const userId = getCurrentUserId();
  if (userId) {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/chat/sessions?id=${id}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) { localStorage.removeItem(`session_${id}`); }
    } catch { /* ignore */ }
  }
  try {
    const sessions = await getAllChatSessions();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.filter(s => s.id !== id)));
  } catch { /* ignore */ }
};

export const deleteMultipleSessions = async (ids: string[]): Promise<void> => {
  for (const id of ids) await deleteChatSession(id);
};

export const updateSessionTitle = async (id: string, newTitle: string): Promise<void> => {
  try {
    const sessions = await getAllChatSessions();
    const s = sessions.find(s => s.id === id);
    if (s) { s.title = newTitle; s.updatedAt = new Date().toISOString(); localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions)); }
  } catch { /* ignore */ }
};

export const clearAllSessions = async (): Promise<void> => {
  const sessions = await getAllChatSessions();
  await deleteMultipleSessions(sessions.map(s => s.id));
  localStorage.removeItem(STORAGE_KEY);
};

export const addMessageToSession = async (sessionId: string, message: ChatMessage): Promise<void> => {
  if (typeof window === 'undefined') return;
  const userId = getCurrentUserId();
  if (userId) {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/chat/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ sessionId, userId, title: 'แชทใหม่', messages: [message] }),
      });
      if (res.ok) return;
    } catch { /* fallthrough */ }
  }
  try {
    const sessions = await getAllChatSessions();
    const s = sessions.find(s => s.id === sessionId);
    if (s) {
      s.messages.push({ ...message, timestamp: message.timestamp || new Date().toISOString() });
      s.messageCount = s.messages.filter(m => m.role !== 'system').length;
      s.updatedAt = new Date().toISOString();
      s.preview = generatePreview(s.messages);
      if (s.messages.length === 1 && message.role === 'user') s.title = generateSessionTitle(message.content);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    }
  } catch { /* ignore */ }
};

export const searchSessions = async (query: string): Promise<ChatSession[]> => getAllChatSessions(undefined, query);
export const filterSessionsByDate = async (filter: 'all' | 'today' | 'week' | 'month'): Promise<ChatSession[]> => getAllChatSessions(filter);
