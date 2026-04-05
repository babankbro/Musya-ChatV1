'use client';

import { useCallback } from 'react';

export function useGeminiStream() {
  const streamChat = useCallback(async (
    prompt: string,
    context: string,
    onChunk: (chunk: string) => void,
    signal?: AbortSignal,
  ): Promise<void> => {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, context, stream: true }),
      signal,
    });

    if (!res.ok) throw new Error(`AI error: ${res.status}`);
    if (!res.body) return;

    const reader = res.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      if (chunk) onChunk(chunk);
    }
  }, []);

  return { streamChat };
}
