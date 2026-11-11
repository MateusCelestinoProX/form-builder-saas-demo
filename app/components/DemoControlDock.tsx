"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Shield, User, RotateCcw, Sparkles, ChevronUp, ChevronDown, Check, KeyRound } from 'lucide-react';

interface DemoControlDockProps {
  userRole: 'admin' | 'visitor';
  onSwitchRole: (role: 'admin' | 'visitor') => void;
  onReplayIntro: () => void;
  onResetMockData: () => void;
  accentColor?: string;
}

export default function DemoControlDock({
  userRole,
  onSwitchRole,
  onReplayIntro,
  onResetMockData,
  accentColor = '#FF0033'
}: DemoControlDockProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-40 font-sans select-none">
      <motion.div 
        layout
        className="ultra-glass-card rounded-2xl border border-white/20 shadow-2xl overflow-hidden backdrop-blur-2xl"
        style={{ minWidth: isExpanded ? '280px' : 'auto' }}
      >
        {/* Dock Header Bar */}
        <div 
          onClick={() => setIsExpanded(!isExpanded)}
          className="px-4 py-2.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ backgroundColor: accentColor }} />
            <span className="text-[11px] font-extrabold tracking-wider uppercase text-white flex items-center gap-1.5">
              <Sparkles size={12} style={{ color: accentColor }} /> Demo Controls
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${userRole === 'admin' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-amber-500/20 text-amber-300 border-amber-500/40'}`}>
              {userRole === 'admin' ? 'ADMIN' : 'VISITANTE'}
            </span>
            {isExpanded ? <ChevronDown size={14} className="text-slate-400" /> : <ChevronUp size={14} className="text-slate-400" />}
          </div>
        </div>

        {/* Expanded Options */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="p-3 pt-1 border-t border-white/10 space-y-2 text-xs"
            >
              <div className="text-[10px] text-slate-400 px-1 pt-1">
                Portfólio interativo com dados mock corporativos e simulação de automações.
              </div>

              {/* 1-Click Role Switch */}
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <button
                  onClick={() => onSwitchRole('admin')}
                  className={`px-2.5 py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all text-[11px] ${userRole === 'admin' ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/50 shadow' : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'}`}
                >
                  <Shield size={12} /> Admin (demo)
                </button>

                <button
                  onClick={() => onSwitchRole('visitor')}
                  className={`px-2.5 py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all text-[11px] ${userRole === 'visitor' ? 'bg-amber-500/25 text-amber-300 border border-amber-500/50 shadow' : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'}`}
                >
                  <User size={12} /> Visitante
                </button>
              </div>

              {/* Replay Intro Animation */}
              <button
                onClick={onReplayIntro}
                className="w-full px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-semibold flex items-center justify-between transition-all"
              >
                <span className="flex items-center gap-1.5">
                  <Play size={12} style={{ color: accentColor }} /> Rever Animação Inicial
                </span>
                <span className="text-[10px] text-slate-400">Cinematic</span>
              </button>

              {/* Reset Mock Data */}
              <button
                onClick={onResetMockData}
                className="w-full px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 font-semibold flex items-center justify-between transition-all"
              >
                <span className="flex items-center gap-1.5">
                  <RotateCcw size={12} className="text-indigo-400" /> Recarregar 3 Forms Mock
                </span>
                <span className="text-[10px] text-slate-400">Padrão</span>
              </button>

              <div className="pt-1 border-t border-white/10 text-center text-[10px] text-slate-500">
                Instância Demo • Senha Admin: <span className="font-mono text-slate-300 font-bold">demo2026</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
