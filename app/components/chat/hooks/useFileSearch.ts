'use client';

import { useCallback } from 'react';

export function useFileSearch() {
  const searchRelevantFiles = useCallback(async (text: string): Promise<unknown[]> => {
    try {
      const metaRes = await fetch('/api/files/apa');
      const metaData = await metaRes.json();
      if (!metaData.references?.length) return [];

      const res = await fetch('/api/ai/select-files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, fileMetadata: metaData.references }),
      });
      const data = await res.json();
      const selectedNames: string[] = data.selectedFiles || [];

      return metaData.references.filter((r: { meta: { file_name: string } }) =>
        selectedNames.includes(r.meta.file_name)
      );
    } catch { return []; }
  }, []);

  return { searchRelevantFiles };
}
