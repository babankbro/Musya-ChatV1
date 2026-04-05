import { IJournalService, JournalSearchParams } from '@/domain/interfaces/IJournalService';

export class ThaiJOAdapter implements IJournalService {
  async search(params: JournalSearchParams): Promise<unknown> {
    const apiUrl = process.env.NEXT_PUBLIC_THAIJO_API_URL || '';
    if (!apiUrl) throw new Error('THAIJO_API_URL not configured');

    const timeoutMs = 30000 + (params.size || 10) * 10000;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`ThaiJO API error: ${res.status}`);
      return res.json();
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
