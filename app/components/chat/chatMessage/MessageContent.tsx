'use client';

import React, { useRef } from 'react';
import { MarkdownRenderer } from '../../ui/Markdown';
import { Typewriter } from '../../ui/Typewriter';

interface MessageContentProps {
  content: string;
  isUser: boolean;
  isNewMessage?: boolean;
  onComplete?: () => void;
  charts?: unknown[];
  tables?: unknown[];
  maps?: unknown[];
  codeBlocks?: Array<{ code: string; language: string }>;
}

export const MessageContent: React.FC<MessageContentProps> = ({
  content,
  isUser,
  isNewMessage,
  charts,
  tables,
  maps,
  codeBlocks,
  onComplete,
}) => {
  // Once typing is done, stay static — never re-animate on re-render
  const typingDoneRef = useRef(false);

  const handleComplete = () => {
    typingDoneRef.current = true;
    onComplete?.();
  };

  const calledCompleteRef = useRef(false);
  React.useEffect(() => {
    if (!isUser && !isNewMessage && onComplete && !calledCompleteRef.current) {
      calledCompleteRef.current = true;
      onComplete();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isUser) {
    return (
      <div className="text-white text-left mr-2 ml-2">
        {content}
      </div>
    );
  }

  // Use Typewriter only for new messages that haven't finished animating yet
  if (isNewMessage && !typingDoneRef.current) {
    return (
      <div className="text-gray-800">
        <Typewriter
          text={content}
          speed={5}
          onComplete={handleComplete}
          renderContent={(displayed) => (
            <MarkdownRenderer charts={charts} tables={tables} maps={maps} codeBlocks={codeBlocks}>
              {displayed}
            </MarkdownRenderer>
          )}
        />
      </div>
    );
  }

  // Static render: old messages, or new messages after animation completes
  return (
    <div className="text-gray-800">
      <MarkdownRenderer charts={charts} tables={tables} maps={maps} codeBlocks={codeBlocks}>
        {content}
      </MarkdownRenderer>
    </div>
  );
};
