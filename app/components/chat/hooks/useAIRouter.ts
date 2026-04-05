'use client';

import { useCallback } from 'react';
import { fetchWithAuth } from '@/app/utils/auth';

export function useAIRouter() {
  const detectTool = useCallback(async (text: string): Promise<string | null> => {
    try {
      const res = await fetch('/api/ai/detect-tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      return data.tool || null;
    } catch { return null; }
  }, []);

  const planAPICalls = useCallback(async (text: string) => {
    try {
      const res = await fetch('/api/ai/plan-apis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      return res.json();
    } catch { return {}; }
  }, []);

  const runPlannedAPIs = useCallback(async (plan: Record<string, unknown>): Promise<string> => {
    const results: string[] = [];
    const calls: Promise<void>[] = [];

    const callAPI = async (endpoint: string, message: string) => {
      try {
        const res = await fetchWithAuth(endpoint, {
          method: 'POST',
          body: JSON.stringify({ message }),
        });
        const data = await res.json();
        if (data.reply) results.push(`[${endpoint}] ${data.reply}`);
        if (data.rows?.length) results.push(`ข้อมูล: ${JSON.stringify(data.rows.slice(0, 5))}`);
      } catch { /* ignore */ }
    };

    if (plan.useAccident && plan.accidentMessage) calls.push(callAPI('/api/admin/accident', plan.accidentMessage as string));
    if (plan.useDiabetes && plan.diabetesMessage) calls.push(callAPI('/api/admin/diabetes', plan.diabetesMessage as string));
    if (plan.useMental && plan.mentalMessage) calls.push(callAPI('/api/admin/mental', plan.mentalMessage as string));
    if (plan.useWeather && plan.weatherMessage) {
      try {
        const res = await fetch('/api/weather');
        const data = await res.json();
        if (data.forecasts) results.push(`พยากรณ์อากาศ: ${JSON.stringify(data.forecasts.slice(0, 3))}`);
      } catch { /* ignore */ }
    }
    if (plan.useThaijo && plan.thaijoMessage) {
      try {
        const res = await fetch('/api/admin/thaijo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ term: plan.thaijoMessage }),
        });
        const data = await res.json();
        if (data) results.push(`ThaiJO: ${JSON.stringify(data).slice(0, 500)}`);
      } catch { /* ignore */ }
    }

    await Promise.all(calls);
    return results.join('\n');
  }, []);

  return { detectTool, planAPICalls, runPlannedAPIs };
}
