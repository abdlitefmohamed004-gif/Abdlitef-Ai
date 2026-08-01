import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Paperclip,
  Mic,
  MicOff,
  Globe,
  X,
  Sparkles,
  Image as ImageIcon,
} from "lucide-react";

interface ChatInputProps {
  onSendMessage: (text: string, imageAttachment?: string, enableSearch?: boolean) => void;
  isLoading: boolean;
  currentModel: string;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  isLoading,
  currentModel,
}) => {
  const [inputText, setInputText] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [enableSearch, setEnableSearch] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        180
      )}px`;
    }
  }, [inputText]);

  // Voice Speech Recognition Setup
  const toggleRecording = () => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      alert("متصفحك لا يدعم التعرف الصوتي المباشر.");
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    try {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      const recognition = new SpeechRecognition();
      recognition.lang = "ar-SA";
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsRecording(true);

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
        setIsRecording(false);
      };

      recognition.onerror = () => setIsRecording(false);
      recognition.onend = () => setIsRecording(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error("Speech recognition error:", err);
      setIsRecording(false);
    }
  };

  // Image File Upload Handler
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      alert("حجم الصورة كبير جداً. يرجى اختيار صورة أقل من 15 ميجابايت.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      setImagePreview(uploadEvent.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSend = () => {
    if ((!inputText.trim() && !imagePreview) || isLoading) return;

    onSendMessage(inputText.trim(), imagePreview || undefined, enableSearch);
    setInputText("");
    setImagePreview(null);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="sticky bottom-0 z-20 px-3 md:px-6 py-3 bg-slate-900/90 dark:bg-slate-950/90 backdrop-blur-md border-t border-slate-800/80">
      <div className="max-w-4xl mx-auto">
        {/* Image Attachment Preview */}
        {imagePreview && (
          <div className="mb-2.5 flex items-center gap-2">
            <div className="relative inline-block rounded-xl overflow-hidden border border-emerald-500/40 bg-slate-900 shadow-md">
              <img
                src={imagePreview}
                alt="معاينة المرفق"
                referrerPolicy="no-referrer"
                className="w-16 h-16 object-cover"
              />
              <button
                onClick={() => setImagePreview(null)}
                className="absolute top-1 right-1 p-0.5 bg-slate-950/80 hover:bg-slate-900 text-white rounded-full transition-colors"
                title="إزالة الصورة"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <span className="text-xs text-slate-400">
              سيتم تحليل الصورة بواسطة عبداللطيف AI 🖼️
            </span>
          </div>
        )}

        {/* Input Card Container */}
        <div className="relative rounded-2xl bg-slate-900 border border-slate-700/70 shadow-lg focus-within:border-emerald-500/60 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
          <textarea
            ref={textareaRef}
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="اسأل عبداللطيف AI عن أي شيء أو ارفع صورة..."
            disabled={isLoading}
            className="w-full py-3.5 pr-4 pl-32 bg-transparent text-slate-100 text-sm md:text-base placeholder-slate-500 focus:outline-none resize-none min-h-[52px] max-h-48 dir-rtl"
          />

          {/* Controls Bar inside Input */}
          <div className="absolute left-2.5 bottom-2 flex items-center gap-1.5">
            {/* Search Grounding Toggle Button */}
            <button
              type="button"
              onClick={() => setEnableSearch(!enableSearch)}
              className={`p-2 rounded-xl text-xs flex items-center gap-1 font-medium transition-all ${
                enableSearch
                  ? "bg-sky-500/15 text-sky-400 border border-sky-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
              }`}
              title={enableSearch ? "البحث في Google مفعّل" : "تفعيل البحث الفعلي عبر Google"}
            >
              <Globe className="w-4 h-4" />
              <span className="hidden md:inline">بحث</span>
            </button>

            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />

            {/* Image Attachment Button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
              title="إرفاق صورة"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            {/* Mic Voice Button */}
            <button
              type="button"
              onClick={toggleRecording}
              className={`p-2 rounded-xl transition-all ${
                isRecording
                  ? "bg-red-500/20 text-red-400 animate-pulse border border-red-500/30"
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
              }`}
              title={isRecording ? "إيقاف التسجيل الصوتي" : "تحدث صوتاً"}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            {/* Send Button */}
            <button
              type="button"
              onClick={handleSend}
              disabled={(!inputText.trim() && !imagePreview) || isLoading}
              className={`p-2 rounded-xl transition-all ${
                (!inputText.trim() && !imagePreview) || isLoading
                  ? "bg-slate-800 text-slate-600 cursor-not-allowed"
                  : "bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold hover:opacity-90 active:scale-95 shadow-md shadow-emerald-950/30"
              }`}
              title="إرسال"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Send className="w-4 h-4 transform rotate-180" />
              )}
            </button>
          </div>
        </div>

        {/* Disclaimer Footer */}
        <div className="mt-2 text-center text-[11px] text-slate-500">
          عبداللطيف AI قد يقدم معلومات ناتجة عن الذكاء الاصطناعي، يرجى مراجعة التفاصيل المهمة.
        </div>
      </div>
    </div>
  );
};
