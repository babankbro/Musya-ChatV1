'use client';

import { useCallback } from 'react';

export function usePostProcess() {
  const sanitizeTail = useCallback((text: string): string => {
    return text.replace(/\n{3,}/g, '\n\n').trim();
  }, []);

  const extractFollowUps = useCallback((text: string): { cleanText: string; followUps: string[] } => {
    const followUpPattern = /\n*(?:คำถามที่เกี่ยวข้อง|คำถามต่อ|คุณอาจสนใจ|ลองถามว่า)[:\s]*\n((?:[-•*]\s*.+\n?)+)/gi;
    const followUps: string[] = [];
    let cleanText = text;

    let match;
    while ((match = followUpPattern.exec(text)) !== null) {
      const lines = match[1].split('\n').map(l => l.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
      followUps.push(...lines);
      cleanText = cleanText.replace(match[0], '');
    }

    return { cleanText: cleanText.trim(), followUps: followUps.slice(0, 3) };
  }, []);

  const extractCharts = useCallback((text: string): { cleanText: string; charts: unknown[] } => {
    const charts: unknown[] = [];
    const chartPattern = /```json:chart\n([\s\S]*?)```/g;
    let cleanText = text;
    let match;

    while ((match = chartPattern.exec(text)) !== null) {
      try {
        const chartData = JSON.parse(match[1]);
        charts.push(chartData);
        cleanText = cleanText.replace(match[0], '');
      } catch { /* ignore */ }
    }

    return { cleanText, charts };
  }, []);

  const extractTables = useCallback((text: string): { cleanText: string; tables: unknown[] } => {
    const tables: unknown[] = [];
    const tablePattern = /```json:table\n([\s\S]*?)```/g;
    let cleanText = text;
    let match;

    while ((match = tablePattern.exec(text)) !== null) {
      try {
        const tableData = JSON.parse(match[1]);
        tables.push(tableData);
        cleanText = cleanText.replace(match[0], '');
      } catch { /* ignore */ }
    }

    return { cleanText, tables };
  }, []);

  const extractPlanContent = useCallback((text: string): { cleanText: string; planContent: string | null } => {
    const planPattern = /```(?:plan|markdown:plan)\n([\s\S]*?)```/;
    const match = planPattern.exec(text);
    if (!match) return { cleanText: text, planContent: null };
    return {
      cleanText: text.replace(match[0], '').trim(),
      planContent: match[1].trim(),
    };
  }, []);

  return { sanitizeTail, extractFollowUps, extractCharts, extractTables, extractPlanContent };
}
