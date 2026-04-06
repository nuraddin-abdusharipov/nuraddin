import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Smile, Info, MoreHorizontal, ShieldAlert, UserPlus, UserMinus } from "lucide-react";
import { useRoomStore, Message } from "../store/useRoomStore";
import { format } from "date-fns";
import { cn } from "../lib/utils";

interface ChatPanelProps {
  onSendMessage: (text: string) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function ChatPanel({ onSendMessage, isOpen, onToggle }: ChatPanelProps) {
  const [inputText, setInputText] = useState("");
  const { messages, currentUser, users } = useRoomStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText("");
  };

  return (
    <div
      className={cn(
        "fixed inset-y-0 right-0 w-full md:w-96 bg-[#0a0a0a] border-l border-white/10 flex flex-col transition-transform duration-500 z-40",
        !isOpen && "translate-x-full"
      )}
    >
      {/* Header */}
      <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Send className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-white/90">Public Chat</h2>
            <p className="text-[10px] uppercase tracking-widest text-white/40 font-medium">
              {users.length} Online Now
            </p>
          </div>
        </div>
        <button
          onClick={onToggle}
          className="p-2 rounded-xl hover:bg-white/5 text-white/40 hover:text-white transition-all md:hidden"
        >
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar"
      >
        <AnimatePresence mode="popLayout">
          {messages.map((msg, idx) => {
            const isMe = msg.senderId === currentUser?.id;
            const showHeader = idx === 0 || messages[idx - 1].senderId !== msg.senderId;

            return (
              <motion.div
                layout
                initial={{ opacity: 0, x: isMe ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                key={msg.id}
                className={cn("flex flex-col", isMe ? "items-end" : "items-start")}
              >
                {showHeader && (
                  <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest mb-2 px-1">
                    {msg.nickname} • {format(new Date(msg.timestamp), "HH:mm")}
                  </span>
                )}
                <div
                  className={cn(
                    "max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-lg",
                    isMe
                      ? "bg-blue-600 text-white rounded-tr-none shadow-blue-500/10"
                      : "bg-white/5 border border-white/10 text-white/80 rounded-tl-none"
                  )}
                >
                  {msg.text}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Input Area */}
      <div className="p-6 bg-white/[0.02] border-t border-white/10">
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a message..."
            className="w-full pl-5 pr-14 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-white/20 text-sm"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="absolute right-2 top-2 p-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 text-white rounded-xl transition-all shadow-lg shadow-blue-500/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <div className="mt-4 flex items-center justify-between px-1">
          <div className="flex items-center gap-4">
            <button className="text-white/40 hover:text-white transition-all">
              <Smile className="w-4 h-4" />
            </button>
            <button className="text-white/40 hover:text-white transition-all">
              <Info className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[10px] text-white/20 font-medium uppercase tracking-tighter">
            Press Enter to send
          </p>
        </div>
      </div>
    </div>
  );
}
