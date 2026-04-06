import React from "react";
import { motion } from "motion/react";
import { Video, MessageSquare, Users, Shield, Globe, Zap } from "lucide-react";
import { cn } from "../lib/utils";

interface LandingPageProps {
  onJoin: () => void;
}

export function LandingPage({ onJoin }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-blue-500/30">
      {/* Hero Section */}
      <header className="relative overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.1),transparent_50%)]" />
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto text-center"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-6">
              <Zap className="w-4 h-4 fill-current" />
              <span>Live & Anonymous</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
              Meet Strangers. <br />
              <span className="text-blue-500">Live & Instant.</span>
            </h1>
            <p className="text-lg md:text-xl text-white/60 mb-10 max-w-2xl mx-auto leading-relaxed">
              Join a shared live room instantly. No registration, no tracking. 
              Just you, a nickname, and a world of new people to meet in group video and text chat.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={onJoin}
                className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-semibold transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(37,99,235,0.3)]"
              >
                Join Live Room
              </button>
              <button
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full sm:w-auto px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-2xl font-semibold transition-all"
              >
                Learn More
              </button>
            </div>
          </motion.div>
        </div>
      </header>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-white/[0.02]">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Users className="w-6 h-6 text-blue-400" />}
              title="Group Experience"
              description="Not just 1-on-1. Join a shared room where everyone can see and talk to each other simultaneously."
            />
            <FeatureCard
              icon={<Video className="w-6 h-6 text-purple-400" />}
              title="HD Video Chat"
              description="Crystal clear video and audio with a dynamic grid that adapts to the number of participants."
            />
            <FeatureCard
              icon={<MessageSquare className="w-6 h-6 text-emerald-400" />}
              title="Real-time Chat"
              description="Integrated text chat with emojis, typing indicators, and instant message delivery."
            />
            <FeatureCard
              icon={<Shield className="w-6 h-6 text-red-400" />}
              title="Safe & Anonymous"
              description="No registration required. Enter as a guest. Built-in moderation and reporting tools."
            />
            <FeatureCard
              icon={<Globe className="w-6 h-6 text-amber-400" />}
              title="Global Community"
              description="Meet people from all over the world. Filter by language, country, or shared interests."
            />
            <FeatureCard
              icon={<Zap className="w-6 h-6 text-cyan-400" />}
              title="Instant Access"
              description="No downloads, no waiting. Click join and you're in the room in seconds."
            />
          </div>
        </div>
      </section>

      {/* Safety Section */}
      <section className="py-24 border-t border-white/5">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-12">Community Guidelines</h2>
            <div className="grid gap-6 text-left">
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                <h3 className="font-semibold mb-2 text-blue-400">Be Respectful</h3>
                <p className="text-white/60">Treat others with kindness. Harassment, hate speech, and bullying are strictly prohibited.</p>
              </div>
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                <h3 className="font-semibold mb-2 text-purple-400">No Explicit Content</h3>
                <p className="text-white/60">Keep it clean. Sharing explicit or inappropriate content will result in an immediate ban.</p>
              </div>
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                <h3 className="font-semibold mb-2 text-emerald-400">Stay Anonymous</h3>
                <p className="text-white/60">Do not share personal information. Protect your privacy and the privacy of others.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-12 border-t border-white/5 text-center text-white/40 text-sm">
        <p>&copy; 2026 StrangerLive. All rights reserved.</p>
        <button
          onClick={() => (window as any).openAdmin()}
          className="mt-4 text-white/10 hover:text-white/40 transition-all text-[10px] uppercase tracking-widest font-bold"
        >
          Moderator Access
        </button>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="p-8 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/[0.08] hover:border-white/20 transition-all group"
    >
      <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-3">{title}</h3>
      <p className="text-white/60 leading-relaxed">{description}</p>
    </motion.div>
  );
}
