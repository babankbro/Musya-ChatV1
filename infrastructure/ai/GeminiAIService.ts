import { GoogleGenerativeAI } from '@google/generative-ai';
import { IAIService, AIAPIPlan } from '@/domain/interfaces/IAIService';

function getGenAI(): GoogleGenerativeAI {
  const apiKey = process.env.GOOGLE_API_KEY || '';
  return new GoogleGenerativeAI(apiKey);
}

function getModel(flash = false) {
  const genAI = getGenAI();
  const modelName = flash
    ? (process.env.GEMINI_FLASH_MODEL || 'gemini-2.0-flash-exp')
    : (process.env.GEMINI_MODEL || 'gemini-2.0-flash-exp');
  return genAI.getGenerativeModel({ model: modelName });
}

async function generateText(prompt: string, flash = false): Promise<string> {
  const model = getModel(flash);
  const result = await model.generateContent(prompt);
  return result.response.text();
}

export class GeminiAIService implements IAIService {
  async detectTool(text: string): Promise<string | null> {
    const prompt = `You are a tool classifier. Given a Thai or English user message, detect which tool the user wants to use.
Tools: "เขียนแผนงาน", "สร้างกราฟ", "สรุปเอกสาร", "ปรึกษาผู้เชี่ยวชาญ", "เปรียบเทียบข้อมูล", "ค้นหาข้อมูล", "วิจัยเชิงลึก"
If none match, return "null".
Return ONLY the tool name or "null", no other text.
User message: "${text}"`;
    const result = await generateText(prompt, true);
    const clean = result.trim().replace(/^"|"$/g, '');
    if (clean === 'null' || !clean) return null;
    return clean;
  }

  async planAPICalls(text: string): Promise<AIAPIPlan> {
    const prompt = `You are an API planner for a Thai health platform. Given a user message, decide which backend APIs to call.
Available APIs: accident (road accident data), diabetes (diabetes care data), mental (mental health data), weather (weather forecast), thaijo (Thai academic journals).
Return a JSON object with boolean flags: useAccident, useDiabetes, useMental, useWeather, useThaijo and corresponding message fields.
User message: "${text}"
Return ONLY valid JSON, no explanation.`;
    try {
      const result = await generateText(prompt, true);
      const jsonMatch = result.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]) as AIAPIPlan;
    } catch { /* empty */ }
    return {};
  }

  async selectRelevantFiles(text: string, fileMetadata: unknown[]): Promise<string[]> {
    if (!fileMetadata.length) return [];
    const prompt = `Given this user question and list of file metadata (APA format), select the most relevant file names.
Question: "${text}"
Files: ${JSON.stringify(fileMetadata).slice(0, 3000)}
Return ONLY a JSON array of file names, e.g. ["file1.pdf", "file2.docx"]. Return [] if none are relevant.`;
    try {
      const result = await generateText(prompt, true);
      const jsonMatch = result.match(/\[[\s\S]*\]/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]) as string[];
    } catch { /* empty */ }
    return [];
  }

  async generateSQL(schema: string, question: string, tableName?: string): Promise<string> {
    const prompt = `You are a PostgreSQL expert. Generate a SELECT query for the following table schema and question.
Table: ${tableName || 'unknown'}
Schema: ${schema}
Question: ${question}
Rules:
- Return ONLY the SQL query, no explanation.
- Use only SELECT statements. Never use DROP, DELETE, UPDATE, INSERT, ALTER.
- Handle Thai column names with double quotes.
- Limit results to 1000 rows maximum.`;
    const result = await generateText(prompt);
    const sqlMatch = result.match(/SELECT[\s\S]+?(?:;|$)/i);
    return (sqlMatch ? sqlMatch[0] : result).trim().replace(/;$/, '');
  }

  async extractAPA(textContent: string, fileName: string): Promise<unknown> {
    const prompt = `Extract APA metadata from this Thai/English research document text.
File: ${fileName}
Content (first 8000 chars): ${textContent.slice(0, 8000)}

Return a JSON object with fields: abstract, keywords (thai: [], english: []), references (array), projectInfo (titleThai, titleEnglish, proposalCode, budgetYear, university, projectCode, totalBudget, otherInfo), researchers (array of {name, role, affiliation}), documentType, additionalInfo.
Return ONLY valid JSON.`;
    try {
      const result = await generateText(prompt);
      const jsonMatch = result.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch { /* empty */ }
    return {};
  }

  async summarize(prompt: string, context: string): Promise<string> {
    const fullPrompt = `${prompt}\n\nContext:\n${context}`;
    return generateText(fullPrompt);
  }
}
