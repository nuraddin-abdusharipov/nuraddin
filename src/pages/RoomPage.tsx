import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  MessageSquare,
  Users,
  Settings,
  Shield,
  MoreVertical,
  Maximize2,
  LayoutGrid,
  Menu,
} from "lucide-react";
import { VideoGrid } from "../components/VideoGrid";
import { ChatPanel } from "../components/ChatPanel";
import { useRoomStore } from "../store/useRoomStore";
import { cn } from "../lib/utils";

interface RoomPageProps {
  localStream: MediaStream | null;
  remoteStreams: Map<string, MediaStream>;
  notifications: string[];
  onSendMessage: (text: string) => void;
  onReportUser: (targetId: string, reason: string) => void;
  onToggleMic: () => void;
  onToggleCam: () => void;
  onLeave: () => void;
}

export function RoomPage({
  localStream,
  remoteStreams,
  notifications,
  onSendMessage,
  onReportUser,
  onToggleMic,
  onToggleCam,
  onLeave,
}: RoomPageProps) {
  const [isChatOpen, setIsChatOpen] = useState(true);
  const { users, currentUser } = useRoomStore();
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCamOn, setIsCamOn] = useState(true);
  const [focusedUserId, setFocusedUserId] = useState<string | null>(null);

  const handleToggleMic = () => {
    setIsMicOn(!isMicOn);
    onToggleMic();
  };

  const handleToggleCam = () => {
    setIsCamOn(!isCamOn);
    onToggleCam();
  };

  return (
    <div className="h-screen bg-[#050505] text-white flex flex-col overflow-hidden selection:bg-blue-500/30">
      {/* Notifications */}
      <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {notifications.map((note, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="px-4 py-2 rounded-full bg-blue-600/90 backdrop-blur-md border border-blue-400/30 text-white text-sm font-semibold shadow-xl flex items-center gap-2"
            >
              <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
              {note}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Top Bar */}
      <header className="h-16 md:h-20 px-6 border-b border-white/5 flex items-center justify-between bg-black/40 backdrop-blur-xl z-50">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Video className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-white/90 hidden md:block">Live Public Room</h1>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-medium text-white/40 uppercase tracking-widest">
                {users.length} Participants Online
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {focusedUserId && (
            <button
              onClick={() => setFocusedUserId(null)}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white/60 transition-all"
            >
              Reset View
            </button>
          )}
          <button className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 hover:text-white transition-all">
            <LayoutGrid className="w-5 h-5" />
          </button>
          <button className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 hover:text-white transition-all hidden md:block">
            <Maximize2 className="w-5 h-5" />
          </button>
          <div className="w-px h-8 bg-white/10 mx-2 hidden md:block" />
          <button
            onClick={onLeave}
            className="px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 font-semibold text-sm transition-all flex items-center gap-2"
          >
            <PhoneOff className="w-4 h-4" />
            <span className="hidden sm:inline">Leave Room</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex relative overflow-hidden">
        <VideoGrid
          localStream={localStream}
          remoteStreams={remoteStreams}
          users={focusedUserId ? users.filter(u => u.id === focusedUserId || u.id === currentUser?.id) : users}
          currentUser={currentUser}
          onReportUser={onReportUser}
          onFocusUser={(id) => setFocusedUserId(id)}
        />
        <ChatPanel
          onSendMessage={onSendMessage}
          isOpen={isChatOpen}
          onToggle={() => setIsChatOpen(!isChatOpen)}
        />
      </main>

      {/* Bottom Controls */}
      <footer className="h-20 md:h-24 px-6 border-t border-white/5 bg-black/40 backdrop-blur-xl flex items-center justify-center z-50">
        <div className="flex items-center gap-3 md:gap-6">
          <ControlBtn
            active={isMicOn}
            onClick={handleToggleMic}
            icon={isMicOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
            label={isMicOn ? "Mute" : "Unmute"}
          />
          <ControlBtn
            active={isCamOn}
            onClick={handleToggleCam}
            icon={isCamOn ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
            label={isCamOn ? "Stop Cam" : "Start Cam"}
          />
          <div className="w-px h-10 bg-white/10 mx-2" />
          <ControlBtn
            active={isChatOpen}
            onClick={() => setIsChatOpen(!isChatOpen)}
            icon={<MessageSquare className="w-6 h-6" />}
            label="Chat"
            badge={useRoomStore.getState().messages.length > 0}
          />
          <ControlBtn
            onClick={() => {}}
            icon={<Shield className="w-6 h-6" />}
            label="Safety"
          />
          <ControlBtn
            onClick={() => {}}
            icon={<Settings className="w-6 h-6" />}
            label="Settings"
            className="hidden md:flex"
          />
        </div>
      </footer>
    </div>
  );
}

function ControlBtn({
  active = true,
  onClick,
  icon,
  label,
  badge,
  className,
}: {
  active?: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  badge?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-1.5", className)}>
      <button
        onClick={onClick}
        className={cn(
          "relative w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 border",
          active
            ? "bg-white/5 border-white/10 text-white/80 hover:bg-white/10"
            : "bg-red-500/10 border-red-500/20 text-red-500 hover:bg-red-500/20"
        )}
      >
        {icon}
        {badge && (
          <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-blue-500 rounded-full border-2 border-black animate-pulse" />
        )}
      </button>
      <span className="text-[10px] font-bold uppercase tracking-widest text-white/30">
        {label}
      </span>
    </div>
  );
}
