'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  ChatSession,
  ChatMessage,
  getAllChatSessions,
  saveChatSession,
  getChatSession,
  deleteChatSession,
  deleteMultipleSessions,
  updateSessionTitle,
  generateSessionId,
  generateSessionTitle,
  generatePreview,
} from '../utils/chatStorage';

export function useChatHistory() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  const loadSessions = useCallback(async (filter?: string, search?: string) => {
    setIsLoading(true);
    try {
      const data = await getAllChatSessions(filter, search);
      setSessions(data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadSessions(); }, [loadSessions]);

  const createNewSession = useCallback(async (firstMessage?: string): Promise<string> => {
    const id = generateSessionId();
    const title = firstMessage ? generateSessionTitle(firstMessage) : 'แชทใหม่';
    const now = new Date().toISOString();
    const newSession: ChatSession = {
      id, title, messages: [], createdAt: now, updatedAt: now, messageCount: 0, preview: '',
    };
    await saveChatSession(newSession);
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(id);
    return id;
  }, []);

  const addMessageToSession = useCallback(async (sessionId: string, message: ChatMessage) => {
    setSessions(prev => prev.map(s => {
      if (s.id !== sessionId) return s;
      const msgs = [...s.messages, { ...message, timestamp: message.timestamp || new Date().toISOString() }];
      return { ...s, messages: msgs, messageCount: msgs.filter(m => m.role !== 'system').length, updatedAt: new Date().toISOString(), preview: generatePreview(msgs) };
    }));
  }, []);

  const loadSession = useCallback(async (sessionId: string): Promise<ChatSession | null> => {
    setCurrentSessionId(sessionId);
    return getChatSession(sessionId);
  }, []);

  const deleteSession = useCallback(async (sessionId: string) => {
    await deleteChatSession(sessionId);
    setSessions(prev => prev.filter(s => s.id !== sessionId));
    if (currentSessionId === sessionId) setCurrentSessionId(null);
  }, [currentSessionId]);

  const deleteSessions = useCallback(async (ids: string[]) => {
    await deleteMultipleSessions(ids);
    setSessions(prev => prev.filter(s => !ids.includes(s.id)));
    if (currentSessionId && ids.includes(currentSessionId)) setCurrentSessionId(null);
  }, [currentSessionId]);

  const renameSession = useCallback(async (sessionId: string, newTitle: string) => {
    await updateSessionTitle(sessionId, newTitle);
    setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, title: newTitle } : s));
  }, []);

  const search = useCallback((query: string) => loadSessions(undefined, query), [loadSessions]);
  const filterByDate = useCallback((filter: string) => loadSessions(filter), [loadSessions]);
  const resetFilter = useCallback(() => loadSessions(), [loadSessions]);

  const resetCurrentSession = useCallback(() => setCurrentSessionId(null), []);

  return {
    sessions, isLoading, currentSessionId, createNewSession, addMessageToSession,
    loadSession, deleteSession, deleteSessions, renameSession, search, filterByDate,
    resetFilter, loadSessions, resetCurrentSession,
  };
}
