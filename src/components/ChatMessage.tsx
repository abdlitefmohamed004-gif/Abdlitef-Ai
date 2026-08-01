import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Copy,
  Check,
  Volume2,
  VolumeX,
  RotateCw,
  ExternalLink,
  User,
  Sparkles,
  AlertCircle,
  Image as ImageIcon,
} from "lucide-react";
import { Message } from "../types";
import { ABDLITEF_AVATAR } from "../data/constants";

interface ChatMessageProps {
  message: Message;
  onRegenerate?: () => void;
  isLastAiMessage?: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  onRegenerate,
  isLastAiMessage,
}) => {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [expandedImage, setExpandedImage] = useState<string | null>(null);

  const isAi = message.sender === "ai";

  const handleCopy = () => {
    navigator.clipboard.writeText(message.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeak = () => {
    if (!("speechSynthesis" in window)) {
      alert("متصفحك لا يدعم خاصية نطق النصوص صوتاً.");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(message.text);
    utterance.lang = "ar-SA"; // Arabic
    utterance.rate = 1.0;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.cancel(); // cancel any active
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div
      className={`py-5 px-3 md:px-6 transition-colors border-b border-slate-800/40 ${
        isAi
          ? "bg-slate-900/40 dark:bg-slate-950/40"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-4xl mx-auto flex items-start gap-3 md:gap-4">
        {/* Avatar */}
        <div className="shrink-0 mt-0.5">
          {isAi ? (
            <div className="relative group">
              <div className="w-9 h-9 md:w-10 md:h-10 rounded-full p-0.5 bg-gradient-to-tr from-amber-500 via-emerald-400 to-sky-500 shadow-md shadow-emerald-950/30">
                <img
                  src={ABDLITEF_AVATAR}
                  alt="عبداللطيف AI"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-full bg-slate-900"
                />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-900 rounded-full flex items-center justify-center">
                <Sparkles className="w-2 h-2 text-slate-950" />
              </div>
            </div>
          ) : (
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 font-semibold shadow-sm">
              <User className="w-5 h-5 text-emerald-400" />
            </div>
          )}
        </div>

        {/* Message Content Container */}
        <div className="flex-1 min-w-0 space-y-2">
          {/* Header Line */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-slate-200">
                {isAi ? "عبداللطيف AI" : "أنت"}
              </span>
              <span className="text-[10px] text-slate-500">{message.timestamp}</span>
              {isAi && message.modelUsed && (
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700/60 font-mono">
                  {message.modelUsed.replace("gemini-", "")}
                </span>
              )}
            </div>

            {/* AI Response Tools */}
            {isAi && message.status !== "sending" && (
              <div className="flex items-center gap-1">
                <button
                  onClick={handleCopy}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
                  title="نسخ النص"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>

                <button
                  onClick={handleSpeak}
                  className={`p-1.5 rounded-lg transition-colors ${
                    isSpeaking
                      ? "text-emerald-400 bg-emerald-500/10"
                      : "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                  }`}
                  title={isSpeaking ? "إيقاف الصوتي" : "قراءة بصوت عبداللطيف AI"}
                >
                  {isSpeaking ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>

                {isLastAiMessage && onRegenerate && (
                  <button
                    onClick={onRegenerate}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
                    title="إعادة المحاولة"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* User Image Attachment */}
          {message.imageAttachment && (
            <div className="mt-2">
              <div
                onClick={() => setExpandedImage(message.imageAttachment || null)}
                className="inline-block relative max-w-xs md:max-w-md rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-900 cursor-pointer group shadow-lg"
              >
                <img
                  src={message.imageAttachment}
                  alt="مرفق صورة"
                  referrerPolicy="no-referrer"
                  className="max-h-64 object-cover group-hover:scale-105 transition-transform duration-200"
                />
                <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-xs font-medium text-white gap-1.5">
                  <ImageIcon className="w-4 h-4" />
                  انقر للتكبير
                </div>
              </div>
            </div>
          )}

          {/* AI Generated Image */}
          {message.generatedImage && (
            <div className="mt-3">
              <div
                onClick={() => setExpandedImage(message.generatedImage || null)}
                className="inline-block relative max-w-sm md:max-w-lg rounded-2xl overflow-hidden border border-emerald-500/30 bg-slate-900 cursor-pointer group shadow-xl shadow-emerald-950/30"
              >
                <img
                  src={message.generatedImage}
                  alt="صورة مولدة بواسطة عبداللطيف AI"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-cover group-hover:scale-102 transition-transform duration-200"
                />
                <div className="absolute top-2 left-2 px-2 py-1 bg-slate-950/80 backdrop-blur-md rounded-lg text-[10px] text-emerald-300 border border-emerald-500/20 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-400" />
                  مولدة بواسطة عبداللطيف AI
                </div>
              </div>
            </div>
          )}

          {/* Message Text / Thinking State */}
          {message.status === "sending" ? (
            <div className="flex items-center gap-3 py-3 text-slate-400 text-sm">
              <div className="relative">
                <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              </div>
              <span className="animate-pulse">
                عبداللطيف AI يفكر ويجهز الإجابة لك...
              </span>
            </div>
          ) : message.status === "error" ? (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm flex items-start gap-2">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-400 mt-0.5" />
              <div>
                <p className="font-semibold">فشل استلام الإجابة من عبداللطيف AI</p>
                <p className="text-xs opacity-80 mt-0.5">
                  {message.errorDetails || "يرجى التحقق من المفتاح أو محاولة السؤال مرة أخرى."}
                </p>
              </div>
            </div>
          ) : (
            <div className="prose prose-invert prose-emerald max-w-none text-slate-100 text-sm md:text-base leading-relaxed break-words dir-rtl">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || "");
                    const codeString = String(children).replace(/\n$/, "");

                    if (!inline && match) {
                      return (
                        <div className="relative my-3 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 shadow-inner dir-ltr">
                          <div className="flex items-center justify-between px-4 py-1.5 bg-slate-900 border-b border-slate-800 text-xs text-slate-400 font-mono">
                            <span>{match[1]}</span>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(codeString);
                              }}
                              className="hover:text-emerald-400 transition-colors"
                            >
                              نسخ الكود
                            </button>
                          </div>
                          <pre className="p-4 overflow-x-auto text-xs md:text-sm font-mono text-emerald-300">
                            <code {...props}>{codeString}</code>
                          </pre>
                        </div>
                      );
                    }
                    return (
                      <code
                        className="px-1.5 py-0.5 rounded bg-slate-800 text-emerald-300 font-mono text-xs border border-slate-700/60"
                        {...props}
                      >
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {message.text}
              </ReactMarkdown>
            </div>
          )}

          {/* Grounding Sources */}
          {message.sources && message.sources.length > 0 && (
            <div className="mt-3 pt-2 border-t border-slate-800/60">
              <div className="text-xs font-semibold text-slate-400 mb-1.5 flex items-center gap-1">
                <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                المصادر المستند إليها من Google Search:
              </div>
              <div className="flex flex-wrap gap-2">
                {message.sources.map((source, idx) => (
                  <a
                    key={idx}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-xs text-emerald-400 hover:underline transition-all"
                  >
                    <span className="truncate max-w-[200px]">{source.title}</span>
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal for Images */}
      {expandedImage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setExpandedImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] rounded-2xl overflow-hidden border border-slate-700">
            <img
              src={expandedImage}
              alt="صورة مكبرة"
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[85vh] object-contain"
            />
            <button
              onClick={() => setExpandedImage(null)}
              className="absolute top-3 right-3 p-2 bg-slate-900/80 hover:bg-slate-800 text-white rounded-full transition-colors"
            >
              إغلاق ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
