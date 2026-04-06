import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Shield, Users, AlertTriangle, Ban, X, Trash2, RefreshCw } from "lucide-react";
import { io, Socket } from "socket.io-client";
import { User } from "../store/useRoomStore";
import { format } from "date-fns";
import { cn } from "../lib/utils";

interface Report {
  id: string;
  reporterId: string;
  reporterNickname: string;
  targetId: string;
  targetNickname: string;
  reason: string;
  timestamp: string;
}

export function AdminPanel({ onClose }: { onClose: () => void }) {
  const [password, setPassword] = useState("");
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [adminState, setAdminState] = useState<{
    users: User[];
    reports: Report[];
    bannedIPs: string[];
  } | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const newSocket = io();
    newSocket.emit("admin-join", password);
    
    newSocket.on("admin-state", (state) => {
      setIsAuthorized(true);
      setAdminState(state);
    });

    newSocket.on("new-report", (report) => {
      setAdminState((prev) => prev ? { ...prev, reports: [...prev.reports, report] } : null);
    });

    newSocket.on("error-message", (msg) => {
      alert(msg);
      newSocket.disconnect();
    });

    setSocket(newSocket);
  };

  const handleKick = (userId: string) => {
    socket?.emit("admin-kick", userId);
  };

  const handleBan = (userId: string) => {
    if (window.confirm("Are you sure you want to permanently ban this user's IP?")) {
      socket?.emit("admin-ban", userId);
    }
  };

  if (!isAuthorized) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 shadow-2xl"
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Shield className="w-6 h-6 text-blue-500" />
              <h2 className="text-xl font-bold">Admin Login</h2>
            </div>
            <button onClick={onClose} className="text-white/40 hover:text-white transition-all">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm text-white/40 ml-1">Admin Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
              />
            </div>
            <button
              type="submit"
              className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-semibold transition-all"
            >
              Access Dashboard
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-[#050505] text-white flex flex-col overflow-hidden">
      <header className="h-20 px-8 border-b border-white/10 flex items-center justify-between bg-black/40 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <Shield className="w-6 h-6 text-blue-500" />
          <h1 className="text-xl font-bold">Moderation Dashboard</h1>
          <div className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium">
            Live Monitoring
          </div>
        </div>
        <button
          onClick={() => {
            socket?.disconnect();
            onClose();
          }}
          className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-sm font-medium"
        >
          Exit Dashboard
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Active Users */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Users className="w-5 h-5 text-white/40" /> Active Users ({adminState?.users.length})
              </h3>
            </div>
            <div className="grid gap-4">
              {adminState?.users.map((user) => (
                <div key={user.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-xl font-bold text-white/20">
                      {user.nickname.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold">{user.nickname}</div>
                      <div className="text-xs text-white/40 flex items-center gap-2">
                        <span>ID: {user.id.slice(0, 8)}...</span>
                        <span>•</span>
                        <span>Joined: {format(new Date(user.joinedAt), "HH:mm:ss")}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleKick(user.id)}
                      className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-500 text-xs font-bold transition-all"
                    >
                      Kick
                    </button>
                    <button
                      onClick={() => handleBan(user.id)}
                      className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 text-xs font-bold transition-all"
                    >
                      Ban IP
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Reports */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" /> Recent Reports
            </h3>
            <div className="space-y-4">
              {adminState?.reports.slice().reverse().map((report) => (
                <div key={report.id} className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest">
                      Report #{report.id.slice(0, 4)}
                    </span>
                    <span className="text-[10px] text-white/20">
                      {format(new Date(report.timestamp), "HH:mm:ss")}
                    </span>
                  </div>
                  <div className="text-sm">
                    <span className="text-white/40">Target:</span>{" "}
                    <span className="font-bold text-white/90">{report.targetNickname}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-white/40">Reason:</span>{" "}
                    <span className="text-white/80">{report.reason}</span>
                  </div>
                  <div className="pt-2 flex items-center gap-2">
                    <button
                      onClick={() => handleKick(report.targetId)}
                      className="flex-1 py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 text-xs font-bold transition-all"
                    >
                      Kick
                    </button>
                    <button
                      onClick={() => handleBan(report.targetId)}
                      className="flex-1 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-bold transition-all"
                    >
                      Ban
                    </button>
                  </div>
                </div>
              ))}
              {adminState?.reports.length === 0 && (
                <div className="p-8 rounded-2xl border border-dashed border-white/10 text-center text-white/20 text-sm">
                  No reports yet
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
