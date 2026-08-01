import React, { useState } from "react";
import {
  Plus,
  MessageSquare,
  Search,
  Trash2,
  Pin,
  PinOff,
  Download,
  X,
  Sparkles,
  Bot,
  Settings,
  HelpCircle,
  FileText,
} from "lucide-react";
import { ChatConversation } from "../types";
import { ABDLITEF_AVATAR } from "../data/constants";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: ChatConversation[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  onPinChat: (id: string) => void;
  onClearAll: () => void;
  onExportChat: (id: string) => void;
  onOpenAbout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  conversations,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onPinChat,
  onClearAll,
  onExportChat,
  onOpenAbout,
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pinnedConversations = filteredConversations.filter((c) => c.pinned);
  const unpinnedConversations = filteredConversations.filter((c) => !c.pinned);

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`fixed top-0 right-0 bottom-0 z-50 w-72 md:w-80 bg-slate-900 border-l border-slate-800 text-slate-100 flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
        } ${isOpen ? "shadow-2xl shadow-emerald-950/50" : ""}`}
      >
        {/* Top Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full overflow-hidden border border-emerald-500/40 p-0.5">
              <img
                src={ABDLITEF_AVATAR}
                alt="عبداللطيف AI"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <div>
              <h2 className="font-bold text-sm text-slate-100">سجل المحادثات</h2>
              <span className="text-[11px] text-slate-400">عبداللطيف AI</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="p-3">
          <button
            onClick={() => {
              onNewChat();
              if (window.innerWidth < 1024) onClose();
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700/60 text-slate-100 font-medium text-sm shadow-sm transition-all group"
          >
            <Plus className="w-4 h-4 text-emerald-400 group-hover:rotate-90 transition-transform duration-200" />
            <span>بدء محادثة جديدة</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="px-3 mb-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
            <input
              type="text"
              placeholder="ابحث في المحادثات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full py-2 pl-3 pr-9 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 transition-colors"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute left-2.5 top-2.5 text-slate-500 hover:text-slate-300"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto px-2 space-y-4 py-2">
          {/* Pinned Chats */}
          {pinnedConversations.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-semibold text-amber-400/90 flex items-center gap-1.5 uppercase tracking-wider">
                <Pin className="w-3 h-3" />
                المثبتة ({pinnedConversations.length})
              </div>
              <div className="mt-1 space-y-1">
                {pinnedConversations.map((chat) => (
                  <ChatItem
                    key={chat.id}
                    chat={chat}
                    isActive={activeChatId === chat.id}
                    onSelect={() => {
                      onSelectChat(chat.id);
                      if (window.innerWidth < 1024) onClose();
                    }}
                    onDelete={() => onDeleteChat(chat.id)}
                    onPin={() => onPinChat(chat.id)}
                    onExport={() => onExportChat(chat.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Regular Chats */}
          <div>
            <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 flex items-center gap-1.5 uppercase tracking-wider">
              <MessageSquare className="w-3 h-3" />
              المحادثات ({unpinnedConversations.length})
            </div>
            {unpinnedConversations.length === 0 && pinnedConversations.length === 0 ? (
              <div className="text-center py-8 px-4 text-slate-500 text-xs">
                لا توجد محادثات سابقة. ابدأ سؤال عبداللطيف AI الآن!
              </div>
            ) : (
              <div className="mt-1 space-y-1">
                {unpinnedConversations.map((chat) => (
                  <ChatItem
                    key={chat.id}
                    chat={chat}
                    isActive={activeChatId === chat.id}
                    onSelect={() => {
                      onSelectChat(chat.id);
                      if (window.innerWidth < 1024) onClose();
                    }}
                    onDelete={() => onDeleteChat(chat.id)}
                    onPin={() => onPinChat(chat.id)}
                    onExport={() => onExportChat(chat.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-3 border-t border-slate-800 space-y-1 bg-slate-950/40">
          <button
            onClick={onOpenAbout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-slate-100 hover:bg-slate-800/80 transition-colors"
          >
            <HelpCircle className="w-4 h-4 text-emerald-400" />
            <span>عن عبداللطيف AI المساعد الذكي</span>
          </button>

          {conversations.length > 0 && (
            <button
              onClick={onClearAll}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <Trash2 className="w-4 h-4 text-red-400" />
              <span>مسح كل سجل المحادثات</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

interface ChatItemProps {
  chat: ChatConversation;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onPin: () => void;
  onExport: () => void;
}

const ChatItem: React.FC<ChatItemProps> = ({
  chat,
  isActive,
  onSelect,
  onDelete,
  onPin,
  onExport,
}) => {
  const [showOptions, setShowOptions] = useState(false);

  return (
    <div
      onClick={onSelect}
      onMouseEnter={() => setShowOptions(true)}
      onMouseLeave={() => setShowOptions(false)}
      className={`group relative flex items-center gap-2.5 p-2.5 rounded-xl cursor-pointer text-xs transition-all ${
        isActive
          ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 font-medium"
          : "text-slate-300 hover:bg-slate-800/80 hover:text-slate-100"
      }`}
    >
      <MessageSquare
        className={`w-4 h-4 shrink-0 ${
          isActive ? "text-emerald-400" : "text-slate-500"
        }`}
      />

      <div className="flex-1 truncate">
        <div className="truncate font-medium">{chat.title || "محادثة جديدة"}</div>
        <div className="text-[10px] text-slate-500 truncate mt-0.5">
          {chat.messages.length} رسالة • {chat.model.replace("gemini-", "")}
        </div>
      </div>

      {/* Action Hover Buttons */}
      <div
        className={`flex items-center gap-1 ${
          showOptions || isActive ? "opacity-100" : "opacity-0"
        } transition-opacity`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onPin}
          className="p-1 text-slate-400 hover:text-amber-400 transition-colors"
          title={chat.pinned ? "إلغاء التثبيت" : "تثبيت"}
        >
          {chat.pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
        </button>

        <button
          onClick={onExport}
          className="p-1 text-slate-400 hover:text-sky-400 transition-colors"
          title="تصدير المحادثة"
        >
          <Download className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onDelete}
          className="p-1 text-slate-400 hover:text-red-400 transition-colors"
          title="حذف"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
