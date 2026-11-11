"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, Shield, Layers, Cpu, CheckCircle2, Play } from 'lucide-react';

interface DemoShowcaseIntroProps {
  onComplete: () => void;
  accentColor?: string;
}

export default function DemoShowcaseIntro({ onComplete, accentColor = '#FF0033' }: DemoShowcaseIntroProps) {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Inicializando ambiente de demonstração...');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setIsReady(true);
          return 100;
        }
        const next = prev + 4;
        if (next >= 85) setStatusText('Interface Liquid Glass pronta para interação.');
        else if (next >= 55) setStatusText('Injetando formulários mock corporativos...');
        else if (next >= 25) setStatusText('Compilando WebGL shaders & canvas reativo...');
        return next;
      });
    }, 45);

    return () => clearInterval(timer);
  }, []);

  // Auto transition after loading finishes
  useEffect(() => {
    if (isReady) {
      const autoTimer = setTimeout(() => {
        onComplete();
      }, 1600);
      return () => clearTimeout(autoTimer);
    }
  }, [isReady, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ 
        opacity: 0, 
        scale: 1.04, 
        filter: 'blur(20px)',
        transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] } 
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030305]/95 backdrop-blur-3xl overflow-hidden font-sans"
    >
      {/* Ambient Background Lights */}
      <div 
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[160px] opacity-25 pointer-events-none transition-colors duration-700"
        style={{ backgroundColor: accentColor }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#030305_90%)] pointer-events-none" />

      {/* Main Base Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-xl w-full p-8 md:p-12 rounded-3xl ultra-glass-frame relative shadow-2xl text-center space-y-6 border-white/20"
      >
        {/* Top Badge */}
        <div className="flex items-center justify-center">
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="accent-badge px-4 py-1.5 rounded-full text-xs font-extrabold tracking-wider uppercase inline-flex items-center gap-2"
          >
            <Sparkles size={13} />
            <span>PORTFOLIO DEMO SHOWCASE • MATEUS CELESTINO PRO</span>
          </motion.div>
        </div>

        {/* Title & Headline */}
        <div className="space-y-3">
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight"
          >
            Form Builder SaaS <span style={{ color: accentColor }}>Engine</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xs md:text-sm text-slate-300 max-w-md mx-auto leading-relaxed"
          >
            Instância interativa de software profissional para portfólio. Design Apple Liquid Glassmorphism Dark Mode com Shaders WebGL em tempo real e automações simuladas.
          </motion.p>
        </div>

        {/* System Features Checklist */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-2 gap-3 py-2 text-left"
        >
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-2.5">
            <Cpu size={16} style={{ color: accentColor }} />
            <div className="text-[11px] leading-tight">
              <span className="font-bold text-white block">WebGL Shaders</span>
              <span className="text-slate-400">Canvas 60 FPS Reativo</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-2.5">
            <Shield size={16} className="text-emerald-400" />
            <div className="text-[11px] leading-tight">
              <span className="font-bold text-white block">Dados Sanitizados</span>
              <span className="text-slate-400">Mock Data Corporativo</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-2.5">
            <Layers size={16} className="text-indigo-400" />
            <div className="text-[11px] leading-tight">
              <span className="font-bold text-white block">Multi-Etapas Dinâmico</span>
              <span className="text-slate-400">Lógica e Cores Reativas</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-2.5">
            <CheckCircle2 size={16} className="text-amber-400" />
            <div className="text-[11px] leading-tight">
              <span className="font-bold text-white block">Admin & Visitante</span>
              <span className="text-slate-400">Acesso 1-Clique na Demo</span>
            </div>
          </div>
        </motion.div>

        {/* Progress Loading Bar */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: accentColor }} />
              {statusText}
            </span>
            <span className="font-bold text-white">{progress}%</span>
          </div>

          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden relative border border-white/10">
            <motion.div 
              className="h-full rounded-full transition-all duration-150 relative"
              style={{ 
                width: `${progress}%`,
                backgroundColor: accentColor,
                boxShadow: `0 0 15px ${accentColor}`
              }}
            />
          </div>
        </div>

        {/* Direct Action Button */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="pt-2"
        >
          <button
            onClick={onComplete}
            className="accent-btn w-full py-3.5 px-6 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-lg group hover:scale-[1.02] transition-all"
          >
            <span>Explorar Demonstração Interativa</span>
            <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
          </button>
          <span className="text-[10px] text-slate-400 block mt-2">
            Transição suave automática em andamento... Ou clique para entrar agora.
          </span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
