'use client';

import React, { useRef, useEffect, memo } from 'react';
import { IoCopyOutline, IoRefreshOutline, IoDocumentTextOutline } from 'react-icons/io5';
import { MessageContent } from './MessageContent';
import { ChartRenderer } from './ChartRenderer';
import { TableRenderer } from './TableRenderer';
import { CodeBlock } from './CodeBlock';

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  charts?: unknown[];
  tables?: unknown[];
  maps?: unknown[];
  codeBlocks?: Array<{ code: string; language: string }>;
  planContent?: string;
  isNewMessage?: boolean;
}

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  loadingStatus: string;
  onRegenerate: (id: string) => void;
  onCopy: (content: string) => void;
  onEdit: (id: string) => void;
  onTypingComplete: (id: string) => void;
  onViewPlan: (content: string) => void;
}

const UserMessage = memo(({ message }: { message: Message }) => (
  <div className="flex justify-end mb-4">
    <div className="bg-orange-500 text-white rounded-2xl rounded-tr-sm px-4 py-3 max-w-[80%] text-sm shadow-sm">
      {message.content}
    </div>
  </div>
));

UserMessage.displayName = 'UserMessage';

const AssistantMessage = memo(({ message, onCopy, onRegenerate, onTypingComplete, onViewPlan }: {
  message: Message;
  onCopy: (c: string) => void;
  onRegenerate: (id: string) => void;
  onTypingComplete: (id: string) => void;
  onViewPlan: (c: string) => void;
}) => {
  const hasPlaceholders =
    message.content.includes('<ChartAI') ||
    message.content.includes('<TableAI') ||
    message.content.includes('<MapAI') ||
    message.content.includes('<CodeBlockAI');

  return (
    <div className="flex mb-4 group">
      <div className="flex-1 max-w-full">
        <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-gray-100">
          {message.content && (
            <MessageContent
              content={message.content}
              isUser={false}
              isNewMessage={message.isNewMessage}
              charts={message.charts}
              tables={message.tables}
              maps={message.maps}
              codeBlocks={message.codeBlocks}
              onComplete={() => onTypingComplete(message.id)}
            />
          )}

          {!hasPlaceholders && (
            <div className="space-y-3">
              {message.codeBlocks && message.codeBlocks.length > 0 && (
                <div className="mt-2 text-left">
                  {message.codeBlocks.map((block, i) => (
                    <CodeBlock key={i} code={block.code} language={block.language} />
                  ))}
                </div>
              )}
              {message.charts && message.charts.length > 0 && (
                <div className="mt-2">
                  {message.charts.map((chart, i) => (
                    <ChartRenderer key={i} chartData={chart} />
                  ))}
                </div>
              )}
              {message.tables && message.tables.length > 0 && (
                <div className="mt-2">
                  {message.tables.map((table, i) => (
                    <TableRenderer key={i} tableData={table} />
                  ))}
                </div>
              )}
            </div>
          )}

          {message.planContent && (
            <button
              onClick={() => onViewPlan(message.planContent!)}
              className="mt-2 flex items-center gap-1.5 text-xs text-orange-600 hover:text-orange-700 font-medium"
            >
              <IoDocumentTextOutline size={14} />
              ดูแผนงาน
            </button>
          )}
        </div>
        <div className="flex gap-2 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onCopy(message.content)} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100">
            <IoCopyOutline size={14} />
          </button>
          <button onClick={() => onRegenerate(message.id)} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100">
            <IoRefreshOutline size={14} />
          </button>
        </div>
      </div>
    </div>
  );
});

AssistantMessage.displayName = 'AssistantMessage';

export function MessageList({ messages, isLoading, loadingStatus, onRegenerate, onCopy, onTypingComplete, onViewPlan }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 px-4 py-4 space-y-2">
      {messages.map((msg) => (
        msg.role === 'user'
          ? <UserMessage key={msg.id} message={msg} />
          : <AssistantMessage key={msg.id} message={msg} onCopy={onCopy} onRegenerate={onRegenerate} onTypingComplete={onTypingComplete} onViewPlan={onViewPlan} />
      ))}
      {isLoading && (
        <div className="flex mb-4">
          <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
              {loadingStatus && <span>{loadingStatus}</span>}
            </div>
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
