import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(req: NextRequest) {
  try {
    let body;
    try {
      body = await req.json();
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      return NextResponse.json({ message: 'Invalid JSON in request body' }, { status: 400 });
    }
    
    const { prompt, context, stream: doStream } = body;
    if (!prompt) return NextResponse.json({ message: 'กรุณาระบุ prompt' }, { status: 400 });

    const apiKey = process.env.GOOGLE_API_KEY || '';
    const modelName = process.env.GEMINI_MODEL || 'gemini-2.0-flash-exp';
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: modelName });

    const fullPrompt = context ? `${prompt}\n\nContext:\n${context}` : prompt;

    if (doStream) {
      const result = await model.generateContentStream(fullPrompt);
      const encoder = new TextEncoder();
      const readable = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of result.stream) {
              const text = chunk.text();
              if (text) controller.enqueue(encoder.encode(text));
            }
          } finally {
            controller.close();
          }
        },
      });
      return new NextResponse(readable, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Transfer-Encoding': 'chunked' },
      });
    } else {
      const result = await model.generateContent(fullPrompt);
      const text = result.response.text();
      return NextResponse.json({ text });
    }
  } catch (error) {
    console.error('AI chat error:', error);
    return NextResponse.json({ message: 'AI service error' }, { status: 500 });
  }
}
