import React, { useState } from "react";
import {
  Menu,
  Plus,
  Zap,
  BrainCircuit,
  Palette,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Info,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import { ABDLITEF_AVATAR, AI_MODELS } from "../data/constants";
import { AIModel } from "../types";

interface HeaderProps {
  currentModel: string;
  onSelectModel: (modelId: string) => void;
  onNewChat: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isAudioEnabled: boolean;
  onToggleAudio: () => void;
  onToggleSidebar: () => void;
  onOpenAbout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentModel,
  onSelectModel,
  onNewChat,
  isDark,
  onToggleTheme,
  isAudioEnabled,
  onToggleAudio,
  onToggleSidebar,
  onOpenAbout,
}) => {
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);

  const activeModel =
    AI_MODELS.find((m) => m.id === currentModel) || AI_MODELS[0];

  const getModelIcon = (iconName: string) => {
    switch (iconName) {
      case "BrainCircuit":
        return <BrainCircuit className="w-4 h-4 text-purple-400" />;
      case "Palette":
        return <Palette className="w-4 h-4 text-emerald-400" />;
      default:
        return <Zap className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-3 md:px-6 py-2.5 bg-slate-900/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-800 text-slate-100 transition-colors">
      {/* Left / Right Side depending on RTL */}
      <div className="flex items-center gap-2 md:gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-all active:scale-95"
          title="القائمة الجانبية"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Brand & Abdlitef AI Avatar */}
        <div
          onClick={onOpenAbout}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="relative">
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-full p-0.5 bg-gradient-to-tr from-amber-500 via-emerald-400 to-sky-500 shadow-md shadow-emerald-950/30 group-hover:scale-105 transition-transform">
              <img
                src={ABDLITEF_AVATAR}
                alt="عبداللطيف AI"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-full bg-slate-800"
              />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-900 rounded-full flex items-center justify-center animate-pulse">
              <Sparkles className="w-2 h-2 text-slate-950" />
            </div>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <h1 className="font-bold text-base md:text-lg bg-gradient-to-r from-emerald-300 via-sky-300 to-amber-300 bg-clip-text text-transparent">
                عبداللطيف AI
              </h1>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
                PRO
              </span>
            </div>
            <span className="text-xs text-slate-400 hidden sm:inline-block">
              مساعد الذكاء الاصطناعي
            </span>
          </div>
        </div>

        {/* Model Selector Pill Dropdown */}
        <div className="relative mr-2">
          <button
            onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 text-xs md:text-sm font-medium transition-all shadow-sm"
          >
            {getModelIcon(activeModel.iconName)}
            <span className="hidden sm:inline">{activeModel.name}</span>
            <span className="sm:hidden">{activeModel.badge}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {isModelDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsModelDropdownOpen(false)}
              />
              <div className="absolute right-0 md:left-0 mt-2 w-72 p-2 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl z-50 text-slate-100 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 border-b border-slate-800 mb-1">
                  اختر نموذج عبداللطيف AI
                </div>
                {AI_MODELS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      onSelectModel(m.id);
                      setIsModelDropdownOpen(false);
                    }}
                    className={`w-full flex items-start gap-3 p-2.5 rounded-xl text-right transition-colors ${
                      currentModel === m.id
                        ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-300"
                        : "hover:bg-slate-800/80 text-slate-300"
                    }`}
                  >
                    <div className="mt-0.5">{getModelIcon(m.iconName)}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm">{m.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                          {m.badge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                        {m.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Right / Left Action Controls */}
      <div className="flex items-center gap-1.5 md:gap-2">
        <button
          onClick={onNewChat}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-medium text-xs md:text-sm shadow-md shadow-emerald-950/20 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">محادثة جديدة</span>
        </button>

        <button
          onClick={onToggleAudio}
          className={`p-2 rounded-xl transition-all ${
            isAudioEnabled
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
              : "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
          }`}
          title={isAudioEnabled ? "تعطيل القراءة الصوتية" : "تفعيل القراءة الصوتية"}
        >
          {isAudioEnabled ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
        </button>

        <button
          onClick={onToggleTheme}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-all"
          title={isDark ? "المظهر الفاتح" : "المظهر الداكن"}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          onClick={onOpenAbout}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-all"
          title="عن عبداللطيف AI"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
