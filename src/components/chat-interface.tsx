"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useUser } from "@clerk/nextjs";
import { ChatMessage } from "@/components/chat-message";
import { ModelSelector } from "@/components/model-selector";
import { AuthModal } from "@/components/auth-modal";
import { Sidebar } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DEFAULT_MODEL, type AIModel } from "@/lib/models";
import { ArrowUp, Sparkles, AlertCircle, Menu } from "lucide-react";

const GUEST_LIMIT = 2;
const GUEST_KEY = "tyup_guest_count";

function getGuestCount(): number {
  if (typeof window === "undefined") return 0;
  return parseInt(localStorage.getItem(GUEST_KEY) || "0", 10);
}

function incrementGuestCount(): number {
  const count = getGuestCount() + 1;
  localStorage.setItem(GUEST_KEY, String(count));
  return count;
}

interface ChatHistoryItem {
  id: string;
  title: string;
  updatedAt: string;
}

// Helper to extract text content from a UIMessage
function getMessageText(message: {
  parts?: Array<{ type: string; text?: string }>;
}): string {
  if (!message.parts) return "";
  const textPart = message.parts.find((p) => p.type === "text");
  if (textPart && "text" in textPart) return textPart.text || "";
  return "";
}

export function ChatInterface() {
  const { isSignedIn, isLoaded } = useUser();
  const [selectedModel, setSelectedModel] = useState<AIModel>(DEFAULT_MODEL);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatHistoryItem[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Refs so prepareSendMessagesRequest always reads latest values
  const activeChatIdRef = useRef(activeChatId);
  activeChatIdRef.current = activeChatId;
  const selectedModelRef = useRef(selectedModel);
  selectedModelRef.current = selectedModel;
  const isSignedInRef = useRef(isSignedIn);
  isSignedInRef.current = isSignedIn;

  // Stable transport — prepareSendMessagesRequest reads from refs at call-time
  const [transport] = useState(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        prepareSendMessagesRequest: ({ messages, body }) => {
          return {
            body: {
              ...body,
              messages,
              chatId: activeChatIdRef.current,
              modelId: selectedModelRef.current.id,
              isGuest: !isSignedInRef.current,
            },
          };
        },
      })
  );

  const { messages, sendMessage, status, setMessages } = useChat({
    transport,
    onError: (error) => {
      console.error("[Chat] Error:", error);
      setErrorMessage(
        error.message || "Terjadi kesalahan. Silakan coba lagi."
      );
    },
    onFinish: () => {
      setErrorMessage(null);
      if (isSignedInRef.current) {
        loadChatHistory();
      }
    },
  });

  const isLoading = status === "streaming" || status === "submitted";

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Load chat history for authenticated users
  const loadChatHistory = useCallback(async () => {
    if (!isSignedIn) return;
    try {
      const res = await fetch("/api/chat/history");
      const data = await res.json();
      setChatHistory(data);
    } catch {
      // silently fail
    }
  }, [isSignedIn]);

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      loadChatHistory();
    }
  }, [isLoaded, isSignedIn, loadChatHistory]);

  // Handle guest limit
  const onSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim()) return;

    if (!isSignedIn) {
      const count = incrementGuestCount();
      if (count > GUEST_LIMIT) {
        setAuthModalOpen(true);
        return;
      }
    }

    setErrorMessage(null);
    const text = inputText;
    setInputText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    try {
      await sendMessage({ text });
    } catch (error: any) {
      console.error("[Chat] Send message error:", error);
      // If error is 429 (Rate Limit), show specific message
      if (error.message && error.message.includes("429")) {
        setErrorMessage("Anda telah mencapai batas penggunaan model AI gratis. Silakan coba lagi nanti.");
      } else {
        setErrorMessage(error.message || "Terjadi kesalahan. Silakan coba lagi.");
      }
    }
  };

  // Handle new chat
  const handleNewChat = () => {
    setActiveChatId(null);
    setMessages([]);
    setInputText("");
    setErrorMessage(null);
  };

  // Handle select existing chat
  const handleSelectChat = async (chatId: string) => {
    setActiveChatId(chatId);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/chat/${chatId}`);
      const data = await res.json();
      setMessages(
        data.map((m: { id: string; role: string; content: string }) => ({
          id: m.id,
          role: m.role,
          parts: [{ type: "text" as const, text: m.content }],
        }))
      );
    } catch {
      // silently fail
    }
  };

  // Handle delete chat
  const handleDeleteChat = async (chatId: string) => {
    await fetch("/api/chat/history", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chatId }),
    });
    if (activeChatId === chatId) {
      handleNewChat();
    }
    loadChatHistory();
  };

  // Auto-resize textarea
  const handleTextareaChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setInputText(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  };

  // Handle keyboard shortcut
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  const hasMessages = messages.length > 0;

  return (
    <div className="flex h-dvh bg-zinc-900">
      <Sidebar
        chats={chatHistory}
        activeChatId={activeChatId}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        mobileOpen={mobileMenuOpen}
        onMobileOpenChange={setMobileMenuOpen}
      />

      <main className="relative flex flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-800 px-3 sm:px-6">
          <div className="flex items-center gap-1">
            {/* Mobile hamburger menu */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden h-9 w-9 shrink-0"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <ModelSelector
              selectedModel={selectedModel}
              onSelect={setSelectedModel}
            />
          </div>
          <div className="flex items-center gap-2">
            {!isSignedIn && isLoaded && (
              <Button
                variant="ghost"
                size="sm"
                className="text-sm text-emerald-400 hover:text-emerald-300"
                onClick={() => setAuthModalOpen(true)}
              >
                Masuk
              </Button>
            )}
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-hidden">
          {!hasMessages ? (
            /* Welcome Screen */
            <div className="flex h-full flex-col items-center justify-center px-4 sm:px-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 mb-6">
                <Sparkles className="h-7 w-7 text-emerald-500" />
              </div>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground mb-2 text-center">
                Halo, ada yang bisa dibantu?
              </h1>
              <p className="max-w-sm sm:max-w-md text-center text-sm text-muted-foreground leading-relaxed">
                {isSignedIn
                  ? "Mulai percakapan baru dengan mengetik pesan di bawah."
                  : `Anda bisa mencoba ${GUEST_LIMIT} pesan tanpa login. Masuk untuk akses penuh.`}
              </p>
            </div>
          ) : (
            /* Messages */
            <ScrollArea className="h-full" ref={scrollRef}>
              <div className="mx-auto max-w-3xl px-3 sm:px-6">
                {messages.map((message) => (
                  <ChatMessage
                    key={message.id}
                    role={message.role as "user" | "assistant"}
                    content={getMessageText(message)}
                  />
                ))}
                {isLoading &&
                  messages[messages.length - 1]?.role !== "assistant" && (
                    <div className="flex gap-3 py-5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
                        <div className="flex gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse [animation-delay:0.2s]" />
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse [animation-delay:0.4s]" />
                        </div>
                      </div>
                    </div>
                  )}
                {/* Error Message */}
                {errorMessage && (
                  <div className="flex items-start gap-3 rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 mb-4">
                    <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-sm text-red-300">{errorMessage}</p>
                      <button
                        onClick={() => setErrorMessage(null)}
                        className="text-xs text-red-400/70 hover:text-red-300 mt-1 transition-colors"
                      >
                        Tutup
                      </button>
                    </div>
                  </div>
                )}
                <div className="h-4" />
              </div>
            </ScrollArea>
          )}
        </div>

        {/* Input Area */}
        <div className="shrink-0 border-t border-zinc-800 bg-zinc-900 px-3 py-3 sm:px-6 pb-safe">
          <form
            onSubmit={onSubmit}
            className="mx-auto flex max-w-3xl items-end gap-2 sm:gap-3"
          >
            <Textarea
              ref={textareaRef}
              value={inputText}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              placeholder="Tulis pesan..."
              className="min-h-[44px] max-h-[200px] flex-1 resize-none rounded-xl border-zinc-700 bg-zinc-800 px-3 sm:px-4 py-3 text-sm placeholder:text-muted-foreground focus-visible:ring-emerald-500/30 focus-visible:border-zinc-600"
              rows={1}
              disabled={isLoading}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!inputText.trim() || isLoading}
              className="h-11 w-11 shrink-0 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-30"
            >
              <ArrowUp className="h-5 w-5" />
            </Button>
          </form>
          <p className="mx-auto mt-2 max-w-3xl text-center text-[11px] text-muted-foreground/60">
            Tyup.AI menggunakan model AI gratis. Jawaban mungkin tidak selalu
            akurat.
          </p>
        </div>
      </main>

      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
    </div>
  );
}
