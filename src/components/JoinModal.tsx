import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, User, Globe, Languages, Heart, ShieldCheck } from "lucide-react";
import { cn } from "../lib/utils";

interface JoinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJoin: (nickname: string, profile: any) => void;
}

export function JoinModal({ isOpen, onClose, onJoin }: JoinModalProps) {
  const [nickname, setNickname] = useState("");
  const [country, setCountry] = useState("");
  const [language, setLanguage] = useState("");
  const [gender, setGender] = useState("");
  const [interests, setInterests] = useState("");
  const [agreed, setAgreed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname || !agreed) return;
    onJoin(nickname, {
      country,
      language,
      gender,
      interests: interests.split(",").map((s) => s.trim()).filter(Boolean),
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg bg-[#0a0a0a] border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden"
          >
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold">Join the Room</h2>
                <button
                  onClick={onClose}
                  className="p-2 rounded-full hover:bg-white/10 text-white/40 hover:text-white transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/60 ml-1 flex items-center gap-2">
                    <User className="w-4 h-4" /> Nickname *
                  </label>
                  <input
                    required
                    autoFocus
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="Enter your nickname..."
                    className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all placeholder:text-white/20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white/60 ml-1 flex items-center gap-2">
                      <Globe className="w-4 h-4" /> Country
                    </label>
                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-white/80 appearance-none"
                    >
                      <option value="" className="bg-[#0a0a0a]">Select Country</option>
                      <option value="Uzbekistan" className="bg-[#0a0a0a]">Uzbekistan</option>
                      <option value="Russia" className="bg-[#0a0a0a]">Russia</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white/60 ml-1 flex items-center gap-2">
                      <Languages className="w-4 h-4" /> Language
                    </label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-white/80 appearance-none"
                    >
                      <option value="" className="bg-[#0a0a0a]">Select Language</option>
                      <option value="Uzbek" className="bg-[#0a0a0a]">Uzbek</option>
                      <option value="Russian" className="bg-[#0a0a0a]">Russian</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/60 ml-1 flex items-center gap-2">
                    <Heart className="w-4 h-4" /> Interests
                  </label>
                  <input
                    type="text"
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    placeholder="e.g. Music, Gaming, Tech (comma separated)"
                    className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-white/20"
                  />
                </div>

                <div className="flex items-start gap-3 p-4 rounded-2xl bg-blue-500/5 border border-blue-500/10">
                  <input
                    id="agreement"
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded border-white/10 bg-white/5 text-blue-500 focus:ring-blue-500/50"
                  />
                  <label htmlFor="agreement" className="text-sm text-white/60 leading-relaxed">
                    I agree to the <span className="text-blue-400 font-medium">Community Guidelines</span> and understand that inappropriate behavior will result in a ban.
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={!nickname || !agreed}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 text-white rounded-2xl font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2"
                >
                  <Zap className="w-5 h-5 fill-current" />
                  Enter Room
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function Zap({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}
