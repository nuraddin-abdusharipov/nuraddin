import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mic, MicOff, Video, VideoOff, MoreVertical, Shield, Ban, ShieldAlert } from "lucide-react";
import { User } from "../store/useRoomStore";
import { cn } from "../lib/utils";

interface VideoGridProps {
  localStream: MediaStream | null;
  remoteStreams: Map<string, MediaStream>;
  users: User[];
  currentUser: User | null;
  onReportUser: (targetId: string, reason: string) => void;
  onFocusUser: (userId: string) => void;
}

export function VideoGrid({ localStream, remoteStreams, users, currentUser, onReportUser, onFocusUser }: VideoGridProps) {
  const getGridClass = (count: number) => {
    if (count === 1) return "grid-cols-1 max-w-4xl mx-auto";
    if (count === 2) return "grid-cols-1 md:grid-cols-2 max-w-6xl mx-auto";
    if (count <= 4) return "grid-cols-1 sm:grid-cols-2 max-w-6xl mx-auto";
    if (count <= 6) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-7xl mx-auto";
    return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 max-w-full mx-auto";
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar">
      <div className={cn("grid gap-4 md:gap-6 transition-all duration-500", getGridClass(users.length))}>
        <AnimatePresence mode="popLayout">
          {users.map((user) => (
            <motion.div
              key={user.id}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={() => user.id !== currentUser?.id && onFocusUser(user.id)}
              className={cn(
                "relative aspect-video bg-white/5 rounded-3xl overflow-hidden border border-white/10 group shadow-2xl cursor-pointer transition-all",
                "hover:border-blue-500/50"
              )}
            >
              <VideoTile
                user={user}
                stream={user.id === currentUser?.id ? localStream : remoteStreams.get(user.id)}
                isLocal={user.id === currentUser?.id}
                onReport={() => {
                  const reason = window.prompt("Reason for reporting this user:");
                  if (reason) onReportUser(user.id, reason);
                }}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function VideoTile({ user, stream, isLocal, onReport }: { user: User; stream?: MediaStream | null; isLocal?: boolean; onReport: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <>
      {stream && user.camEnabled ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          className={cn("w-full h-full object-cover", isLocal && "scale-x-[-1]")}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-500/10 to-purple-500/10">
          <div className="w-24 h-24 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-4xl font-bold text-white/40 uppercase">
            {user.nickname.charAt(0)}
          </div>
        </div>
      )}

      {/* Overlay Info */}
      <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-1 rounded-lg bg-black/40 backdrop-blur-md border border-white/10 text-xs font-medium text-white/90">
              {user.nickname} {isLocal && "(You)"}
            </span>
            {user.country && (
              <span className="px-2 py-1 rounded-lg bg-black/40 backdrop-blur-md border border-white/10 text-[10px] font-medium text-white/40 uppercase tracking-wider">
                {user.country}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <div className={cn("p-1.5 rounded-lg backdrop-blur-md border border-white/10", user.micEnabled ? "bg-white/10 text-white/80" : "bg-red-500/20 text-red-400")}>
              {user.micEnabled ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
            </div>
            {!isLocal && (
              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onReport();
                  }}
                  title="Report User"
                  className="p-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/40 backdrop-blur-md border border-red-500/20 text-red-400 transition-all"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                </button>
                <button className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 text-white/80 transition-all">
                  <MoreVertical className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status Icons for Camera */}
      {!user.camEnabled && (
        <div className="absolute top-4 right-4 p-1.5 rounded-lg bg-red-500/20 backdrop-blur-md border border-red-500/20 text-red-400">
          <VideoOff className="w-3.5 h-3.5" />
        </div>
      )}
    </>
  );
}
