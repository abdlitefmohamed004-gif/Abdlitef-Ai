import React from "react";
import { X, Sparkles, Zap, BrainCircuit, Palette, CheckCircle2, ShieldCheck } from "lucide-react";
import { ABDLITEF_AVATAR } from "../data/constants";

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 text-slate-100 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header & Avatar */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="relative">
            <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-amber-500 via-emerald-400 to-sky-500 shadow-xl shadow-emerald-950/50">
              <img
                src={ABDLITEF_AVATAR}
                alt="عبداللطيف AI"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-full bg-slate-950"
              />
            </div>
            <div className="absolute bottom-0 right-0 p-1.5 bg-emerald-500 rounded-full border-2 border-slate-900 shadow-md">
              <Sparkles className="w-4 h-4 text-slate-950" />
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-extrabold bg-gradient-to-r from-emerald-300 via-sky-300 to-amber-300 bg-clip-text text-transparent">
              عبداللطيف AI
            </h2>
            <p className="text-xs text-emerald-400 font-medium mt-1">
              مساعد الذكاء الاصطناعي العربي الفاخر
            </p>
          </div>
        </div>

        {/* Bio Description */}
        <div className="mt-5 p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-xs md:text-sm text-slate-300 leading-relaxed text-right space-y-2">
          <p>
            تطبيق <strong className="text-emerald-300">عبداللطيف AI</strong> هو منصة محادثة ذكية فائقة القوة مستوحاة من واجهة Google Gemini مع تخصيص المساعد الذكي عبداللطيف AI.
          </p>
          <p>
            يقدم التطبيق إمكانيات فريدة للإجابة عن الأسئلة، كتابة النصوص، برمجة التطبيقات، تحليل الصور، والبحث المباشر عبر محرك Google.
          </p>
        </div>

        {/* Features List */}
        <div className="mt-4 space-y-2 text-xs">
          <div className="font-semibold text-slate-400 text-right">القدرات الرئيسية:</div>

          <div className="grid grid-cols-1 gap-2">
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/50">
              <Zap className="w-4 h-4 text-amber-400 shrink-0" />
              <div className="text-right">
                <span className="font-semibold text-slate-200">عبداللطيف السريع (Gemini 3.6 Flash)</span>
                <p className="text-[11px] text-slate-400">إجابات فائقة السرعة ودقيقة للمهام اليومية</p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/50">
              <BrainCircuit className="w-4 h-4 text-purple-400 shrink-0" />
              <div className="text-right">
                <span className="font-semibold text-slate-200">عبداللطيف المفكر (Gemini 3.1 Pro)</span>
                <p className="text-[11px] text-slate-400">تفكير منطقي وحل المشكلات والبرمجة المعقدة</p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/50">
              <Palette className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="text-right">
                <span className="font-semibold text-slate-200">عبداللطيف الرسام (Flash Lite Image)</span>
                <p className="text-[11px] text-slate-400">توليد وفن الصور بالذكاء الاصطناعي</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-1 text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>خوادم آمنة ومشفرة بالكامل</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-colors"
          >
            حسناً
          </button>
        </div>
      </div>
    </div>
  );
};
