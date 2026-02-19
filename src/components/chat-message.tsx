"use client";

import ReactMarkdown from "react-markdown";
import { Bot, User } from "lucide-react";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
}

export function ChatMessage({ role, content }: ChatMessageProps) {
  const isAssistant = role === "assistant";

  return (
    <div className={`flex gap-3 py-4 sm:py-5 ${isAssistant ? "" : "justify-end"}`}>
      {isAssistant && (
        <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
          <Bot className="h-4 w-4" />
        </div>
      )}
      <div
        className={`min-w-0 max-w-[88%] sm:max-w-[75%] ${
          isAssistant ? "" : "order-first"
        }`}
      >
        {isAssistant ? (
          <div className="prose prose-sm prose-invert max-w-none prose-headings:text-foreground prose-p:text-foreground/85 prose-p:leading-relaxed prose-a:text-emerald-400 prose-strong:text-foreground prose-code:rounded prose-code:bg-zinc-800 prose-code:px-1.5 prose-code:py-0.5 prose-code:text-emerald-300 prose-code:before:content-none prose-code:after:content-none prose-pre:bg-zinc-900 prose-pre:border prose-pre:border-zinc-800 prose-pre:overflow-x-auto prose-li:text-foreground/85">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        ) : (
          <div className="rounded-2xl bg-zinc-800 px-3.5 py-2.5 text-sm leading-relaxed text-foreground/90">
            {content}
          </div>
        )}
      </div>
      {!isAssistant && (
        <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-700 text-zinc-300">
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}
