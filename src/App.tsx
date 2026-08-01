import React, { useState, useEffect, useRef } from "react";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { ChatMessage } from "./components/ChatMessage";
import { ChatInput } from "./components/ChatInput";
import { AboutModal } from "./components/AboutModal";
import { ABDLITEF_AVATAR, SUGGESTED_PROMPTS, AI_MODELS } from "./data/constants";
import { ChatConversation, Message, SuggestedPrompt } from "./types";
import {
  Sparkles,
  PenTool,
  Code2,
  Lightbulb,
  Languages,
  ArrowLeft,
  Bot,
  MessageSquarePlus,
} from "lucide-react";

const STORAGE_KEY = "abdlitef_ai_conversations_v1";

export default function App() {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [currentModel, setCurrentModel] = useState<string>("gemini-3.6-flash");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDark, setIsDark] = useState<boolean>(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load chats from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setConversations(parsed);
          setActiveChatId(parsed[0].id);
          return;
        }
      }
    } catch (e) {
      console.warn("Failed to parse saved chats:", e);
    }

    // Default initial chat
    const initialChat: ChatConversation = {
      id: "chat_" + Date.now(),
      title: "محادثة جديدة مع عبداللطيف AI",
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      model: "gemini-3.6-flash",
    };
    setConversations([initialChat]);
    setActiveChatId(initialChat.id);
  }, []);

  // Sync to localStorage
  useEffect(() => {
    if (conversations.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    }
  }, [conversations]);

  // Handle HTML dark mode class
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  // Scroll to bottom when messages update
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversations, isLoading]);

  const activeChat =
    conversations.find((c) => c.id === activeChatId) || conversations[0];

  // Create New Chat
  const handleNewChat = () => {
    const newChat: ChatConversation = {
      id: "chat_" + Date.now(),
      title: "محادثة جديدة مع عبداللطيف AI",
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      model: currentModel,
    };
    setConversations((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
  };

  // Select Chat
  const handleSelectChat = (id: string) => {
    setActiveChatId(id);
  };

  // Delete Chat
  const handleDeleteChat = (id: string) => {
    setConversations((prev) => {
      const filtered = prev.filter((c) => c.id !== id);
      if (filtered.length === 0) {
        const replacement: ChatConversation = {
          id: "chat_" + Date.now(),
          title: "محادثة جديدة مع عبداللطيف AI",
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
          model: currentModel,
        };
        setActiveChatId(replacement.id);
        return [replacement];
      }
      if (activeChatId === id) {
        setActiveChatId(filtered[0].id);
      }
      return filtered;
    });
  };

  // Pin Chat
  const handlePinChat = (id: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c))
    );
  };

  // Clear All
  const handleClearAll = () => {
    if (confirm("هل أنت تأكد من مسح جميع المحادثات المخزنة؟")) {
      localStorage.removeItem(STORAGE_KEY);
      handleNewChat();
    }
  };

  // Export Chat
  const handleExportChat = (id: string) => {
    const chat = conversations.find((c) => c.id === id);
    if (!chat) return;

    let textContent = `# ${chat.title}\nتاريخ الإنشاء: ${new Date(
      chat.createdAt
    ).toLocaleString("ar-SA")}\nالمساعد: عبداللطيف AI (${chat.model})\n\n`;

    chat.messages.forEach((msg) => {
      textContent += `### ${
        msg.sender === "user" ? "المستخدم" : "عبداللطيف AI"
      } (${msg.timestamp}):\n${msg.text}\n\n`;
    });

    const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `abdlitef_ai_chat_${chat.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Send Message Logic
  const handleSendMessage = async (
    text: string,
    imageAttachment?: string,
    enableSearch?: boolean
  ) => {
    if (!activeChat) return;

    const userMessage: Message = {
      id: "msg_" + Date.now(),
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString("ar-SA", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      imageAttachment,
    };

    const aiPlaceholder: Message = {
      id: "msg_ai_" + Date.now(),
      sender: "ai",
      text: "",
      timestamp: new Date().toLocaleTimeString("ar-SA", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      status: "sending",
      modelUsed: currentModel,
    };

    // Auto-update conversation title if first message
    let updatedTitle = activeChat.title;
    if (activeChat.messages.length === 0 && text.trim()) {
      updatedTitle = text.slice(0, 30) + (text.length > 30 ? "..." : "");
    }

    const updatedMessages = [...activeChat.messages, userMessage, aiPlaceholder];

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              title: updatedTitle,
              messages: updatedMessages,
              updatedAt: Date.now(),
            }
          : c
      )
    );

    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [...activeChat.messages, userMessage],
          model: currentModel,
          enableSearch,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.details || data.error || "فشل الاتصال بـ عبداللطيف AI");
      }

      const completedAiMsg: Message = {
        ...aiPlaceholder,
        text: data.text || "تم الاستجابة بنجاح.",
        status: "success",
        sources: data.sources,
        modelUsed: data.modelUsed || currentModel,
        generatedImage: data.generatedImage,
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeChat.id
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === aiPlaceholder.id ? completedAiMsg : m
                ),
                updatedAt: Date.now(),
              }
            : c
        )
      );

      // Auto Text-to-speech if audio enabled
      if (isAudioEnabled && completedAiMsg.text && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(completedAiMsg.text);
        utterance.lang = "ar-SA";
        window.speechSynthesis.speak(utterance);
      }
    } catch (err: any) {
      console.error("Chat error:", err);
      const errorAiMsg: Message = {
        ...aiPlaceholder,
        text: "عذراً، حدث خطأ أثناء الاتصال بالمساعد عبداللطيف AI.",
        status: "error",
        errorDetails: err?.message || String(err),
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeChat.id
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === aiPlaceholder.id ? errorAiMsg : m
                ),
                updatedAt: Date.now(),
              }
            : c
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Regenerate last AI response
  const handleRegenerate = () => {
    if (!activeChat || activeChat.messages.length === 0) return;
    const lastUserMsg = [...activeChat.messages]
      .reverse()
      .find((m) => m.sender === "user");
    if (lastUserMsg) {
      handleSendMessage(lastUserMsg.text, lastUserMsg.imageAttachment);
    }
  };

  // Helper for prompt suggestion icons
  const getPromptIcon = (category: string) => {
    switch (category) {
      case "code":
        return <Code2 className="w-5 h-5 text-sky-400" />;
      case "think":
        return <Lightbulb className="w-5 h-5 text-amber-400" />;
      case "image":
        return <Sparkles className="w-5 h-5 text-emerald-400" />;
      case "translate":
        return <Languages className="w-5 h-5 text-purple-400" />;
      default:
        return <PenTool className="w-5 h-5 text-teal-400" />;
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors ${
        isDark ? "bg-slate-950 text-slate-100" : "bg-slate-900 text-slate-100"
      }`}
      dir="rtl"
    >
      {/* Top Header */}
      <Header
        currentModel={currentModel}
        onSelectModel={(model) => setCurrentModel(model)}
        onNewChat={handleNewChat}
        isDark={isDark}
        onToggleTheme={() => setIsDark(!isDark)}
        isAudioEnabled={isAudioEnabled}
        onToggleAudio={() => setIsAudioEnabled(!isAudioEnabled)}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        onOpenAbout={() => setIsAboutOpen(true)}
      />

      {/* Main Layout Container */}
      <div className="flex-1 flex relative overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          conversations={conversations}
          activeChatId={activeChatId}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
          onDeleteChat={handleDeleteChat}
          onPinChat={handlePinChat}
          onClearAll={handleClearAll}
          onExportChat={handleExportChat}
          onOpenAbout={() => setIsAboutOpen(true)}
        />

        {/* Chat Main Window */}
        <main className="flex-1 flex flex-col min-w-0 h-[calc(100vh-61px)]">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto">
            {!activeChat || activeChat.messages.length === 0 ? (
              /* Welcome Screen (Gemini Style) */
              <div className="max-w-4xl mx-auto px-4 py-12 flex flex-col items-center justify-center min-h-full text-center">
                {/* Large Abdlitef AI Avatar */}
                <div className="relative mb-6 group cursor-pointer" onClick={() => setIsAboutOpen(true)}>
                  <div className="w-28 h-28 md:w-36 md:h-36 rounded-full p-1 bg-gradient-to-tr from-amber-500 via-emerald-400 to-sky-500 shadow-2xl shadow-emerald-950/60 group-hover:scale-105 transition-transform duration-300">
                    <img
                      src={ABDLITEF_AVATAR}
                      alt="عبداللطيف AI"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover rounded-full bg-slate-900"
                    />
                  </div>
                  <div className="absolute -bottom-1 -right-1 p-2 bg-emerald-500 border-4 border-slate-950 rounded-full shadow-lg">
                    <Sparkles className="w-5 h-5 text-slate-950" />
                  </div>
                </div>

                {/* Welcome Heading */}
                <h2 className="text-3xl md:text-5xl font-extrabold mb-3">
                  <span className="bg-gradient-to-r from-emerald-300 via-sky-300 to-amber-300 bg-clip-text text-transparent">
                    أهلاً بك، أنا عبداللطيف AI 👋
                  </span>
                </h2>
                <p className="text-sm md:text-base text-slate-400 max-w-xl mb-8 leading-relaxed">
                  مساعدك الذكي الشخصي الفائق. يمكنك توجيه أي سؤال، طلب كود برمجي، إرفاق صور للتحليل، أو ابتكار أفكار جديدة!
                </p>

                {/* Suggested Prompts Cards */}
                <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 max-w-3xl">
                  {SUGGESTED_PROMPTS.map((prompt: SuggestedPrompt) => (
                    <button
                      key={prompt.id}
                      onClick={() => handleSendMessage(prompt.promptText)}
                      className="p-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800/80 hover:border-emerald-500/40 text-right transition-all duration-200 group flex flex-col justify-between shadow-md hover:shadow-emerald-950/20 active:scale-98"
                    >
                      <div>
                        <div className="w-9 h-9 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                          {getPromptIcon(prompt.category)}
                        </div>
                        <h3 className="font-bold text-sm text-slate-200 group-hover:text-emerald-300 transition-colors">
                          {prompt.title}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                          {prompt.subtitle}
                        </p>
                      </div>
                      <div className="mt-3 flex items-center gap-1 text-[11px] text-emerald-400 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                        <span>جرب الآن</span>
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* Message List */
              <div className="pb-6">
                {activeChat.messages.map((msg, index) => (
                  <ChatMessage
                    key={msg.id}
                    message={msg}
                    onRegenerate={handleRegenerate}
                    isLastAiMessage={
                      msg.sender === "ai" &&
                      index === activeChat.messages.length - 1
                    }
                  />
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Sticky Bottom Chat Input */}
          <ChatInput
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            currentModel={currentModel}
          />
        </main>
      </div>

      {/* About Modal */}
      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />
    </div>
  );
}
